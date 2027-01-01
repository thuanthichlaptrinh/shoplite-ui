import { respondData, type TypeDataResponse } from '@repo/shared';
import { ApiError, type AuthApi, type AuthTokens } from '@repo/api';
import dayjs from 'dayjs';
import type { TypeRoleApi } from '@/api/api-role';
import type { TypeUserApi } from '@/api/api-user';
import { SAMPLE_ACCOUNTS, SAMPLE_PASSWORD } from '@/config/sample-accounts';
import { PERMISSIONS, type TypePermission, type TypePermissionGroup, type TypeRole } from '@/types/type-role';
import { isStaffRole, type TypeUser, type TypeUserDetail } from '@/types/type-user';

// Follows the rules of shoplite-api (AUTH-*, USER-*, ROLE-*). Reloading the page puts everything back, except who is
// signed in.

const SESSION_KEY = 'shoplite-admin-sample-user';
const now = () => new Date().toISOString();
const daysAgo = (days: number) => dayjs().subtract(days, 'day').toISOString();

const fail = (status: number, code: string, field?: string, rule?: string, params = {}) => {
  const kind = code === 'VALIDATION_FAILED' ? 'validation' : 'business';
  return new ApiError(status, code, field && rule ? [{ field, rule, message_key: `${kind}.${rule}`, params }] : []);
};
const invalid = (field: string, rule: string) => fail(422, 'VALIDATION_FAILED', field, rule);
const conflict = (field: string, rule: string, params = {}) => fail(422, 'BUSINESS_RULE_CONFLICT', field, rule, params);
const stale = () =>
  new ApiError(409, 'DB_OPTIMISTIC_LOCK_FAILED', [
    { field: 'lock_version', rule: 'optimistic_lock', message_key: 'optimistic_lock', params: {} },
  ]);

// --- data -------------------------------------------------------------------

type StoredRole = Omit<TypeRole, 'user_count'>;
type StoredUser = Omit<TypeUser, 'roles'> & {
  role_ids: number[];
  password: string;
  changes: TypeUserDetail['recent_changes'];
};

const [SUPER_ADMIN, BUYER, SELLER, ADMIN, SUPPORT, FINANCE] = [1, 2, 3, 4, 5, 6] as const;

const role = (
  id: number,
  code: string,
  name: string,
  description: string,
  permissions: TypePermission[] = [],
): StoredRole => ({
  id,
  code,
  name,
  description,
  permissions,
  is_system: id <= SELLER,
  lock_version: 0,
  updated_at: daysAgo(30 - id),
});

let roles: StoredRole[] = [
  role(SUPER_ADMIN, 'SUPER_ADMIN', 'Quản trị cấp cao', 'Có mọi quyền', [...PERMISSIONS]),
  role(BUYER, 'BUYER', 'Người mua', 'Có khi tạo tài khoản'),
  role(SELLER, 'SELLER', 'Người bán', 'Có khi mở shop'),
  role(ADMIN, 'ADMIN', 'Quản trị viên', 'Vận hành hằng ngày', [
    'dashboard.view',
    'category.view',
    'category.manage',
    'product.view',
    'product.manage',
    'product.moderate',
    'shop.view',
    'shop.moderate',
    'user.view',
    'order.view',
    'flash_sale.manage',
  ]),
  role(SUPPORT, 'SUPPORT', 'Chăm sóc khách hàng', 'Tra cứu shop, sản phẩm, người dùng', [
    'shop.view',
    'product.view',
    'user.view',
  ]),
  role(FINANCE, 'FINANCE', 'Kế toán', 'Đối soát thanh toán, hoàn tiền', ['payment.view', 'payment.manage']),
];

const user = (
  id: number,
  email: string,
  full_name: string,
  role_ids: number[],
  changes: Partial<StoredUser> = {},
): StoredUser => ({
  id,
  email,
  full_name,
  role_ids,
  status: 'ACTIVE',
  must_change_password: false,
  last_login_at: daysAgo(id % 5),
  lock_version: 0,
  created_at: daysAgo(150 - id * 5),
  password: SAMPLE_PASSWORD,
  changes: [],
  ...changes,
});

let users: StoredUser[] = [
  user(1, SAMPLE_ACCOUNTS[0].email, 'Quản trị cấp cao', [BUYER, SUPER_ADMIN]),
  user(2, SAMPLE_ACCOUNTS[1].email, 'Nhân viên hỗ trợ', [BUYER, SUPPORT]),
  user(3, 'vanhanh@shoplite.test', 'Nhân viên vận hành', [BUYER, ADMIN]),
  user(4, 'ketoan@shoplite.test', 'Nhân viên kế toán', [BUYER, FINANCE]),
  user(5, 'nhanvienmoi@shoplite.test', 'Nhân viên mới', [BUYER, SUPPORT], {
    must_change_password: true,
    last_login_at: null,
  }),
  ...Array.from({ length: 8 }, (_, index) =>
    user(6 + index, `nguoiban${index + 1}@example.test`, `Người bán mẫu ${index + 1}`, [BUYER, SELLER]),
  ),
  user(14, 'nguoimua1@example.test', 'Người mua mẫu 1', [BUYER], {
    status: 'LOCKED',
    changes: [
      {
        action: 'user.locked',
        actor_name: 'Nhân viên vận hành',
        reason: 'Đặt nhiều đơn rồi không nhận',
        created_at: daysAgo(2),
      },
    ],
  }),
  ...Array.from({ length: 9 }, (_, index) =>
    user(15 + index, `nguoimua${index + 2}@example.test`, `Người mua mẫu ${index + 2}`, [BUYER]),
  ),
];
let nextId = 100;

// --- access -----------------------------------------------------------------

const permissionsOf = ({ role_ids }: StoredUser): Set<TypePermission> =>
  new Set(roles.filter(({ id }) => role_ids.includes(id)).flatMap(({ permissions }) => permissions));
const isSuperAdmin = ({ role_ids }: StoredUser) => role_ids.includes(SUPER_ADMIN);

function currentUser(): StoredUser {
  const id = Number(sessionStorage.getItem(SESSION_KEY));
  const found = users.find((item) => item.id === id && item.status === 'ACTIVE');
  if (!found) {
    throw fail(401, 'REFRESH_TOKEN_INVALID');
  }
  return found;
}

const covers = (actor: StoredUser, { id, permissions }: StoredRole): boolean => {
  const granted = permissionsOf(actor);
  return id === SUPER_ADMIN ? isSuperAdmin(actor) : permissions.every((permission) => granted.has(permission));
};

/** The signed-in person, if they hold `permission`. */
function requireActor(...needed: TypePermission[]): StoredUser {
  const actor = currentUser();
  const granted = permissionsOf(actor);
  if (!needed.every((permission) => granted.has(permission))) {
    throw fail(403, 'FORBIDDEN');
  }
  return actor;
}

function findUser(id: number): StoredUser {
  const found = users.find((item) => item.id === id);
  if (!found) {
    throw fail(404, 'NOT_FOUND');
  }
  return found;
}

function requireTarget(actor: StoredUser, id: number, { allowSelf = false } = {}): StoredUser {
  const target = findUser(id);
  if (!allowSelf && target.id === actor.id) {
    throw conflict('id', 'cannot_change_self');
  }
  if (!roles.filter((item) => target.role_ids.includes(item.id)).every((item) => covers(actor, item))) {
    throw fail(403, 'FORBIDDEN');
  }
  return target;
}

// --- views ------------------------------------------------------------------

const toUser = ({ role_ids, ...stored }: StoredUser): TypeUser => ({
  id: stored.id,
  email: stored.email,
  full_name: stored.full_name,
  status: stored.status,
  must_change_password: stored.must_change_password,
  last_login_at: stored.last_login_at,
  lock_version: stored.lock_version,
  created_at: stored.created_at,
  roles: roles.filter(({ id }) => role_ids.includes(id)).map(({ id, code, name }) => ({ id, code, name })),
});

const toRole = (stored: StoredRole): TypeRole => ({
  ...stored,
  user_count: users.filter(({ role_ids }) => role_ids.includes(stored.id)).length,
});

const sortRoles = (list: StoredRole[]) =>
  [...list].sort((a, b) => Number(b.is_system) - Number(a.is_system) || a.name.localeCompare(b.name, 'vi'));

function saveUser(
  target: StoredUser,
  changes: Partial<StoredUser>,
  actor: StoredUser,
  action: TypeUserDetail['recent_changes'][number]['action'],
  reason: string | null = null,
): TypeUser {
  const next = {
    ...target,
    ...changes,
    lock_version: target.lock_version + 1,
    changes: [{ action, actor_name: actor.full_name, reason, created_at: now() }, ...target.changes],
  };
  users = users.map((item) => (item.id === target.id ? next : item));
  return toUser(next);
}

const newPassword = () => crypto.randomUUID().replaceAll('-', '').slice(0, 16);

// --- APIs -------------------------------------------------------------------

function tokensFor(stored: StoredUser): TypeDataResponse<AuthTokens> {
  sessionStorage.setItem(SESSION_KEY, String(stored.id));
  const { id, email, full_name, must_change_password, roles: held } = toUser(stored);
  return {
    data: {
      access_token: 'sample',
      expires_in: 900,
      user: { id, email, full_name, must_change_password, roles: held.map(({ code }) => code) },
    },
  };
}

export const mockAuthApi: AuthApi = {
  async login({ email, password }) {
    const found = users.find((item) => item.email === email.trim().toLowerCase());
    if (!found || found.password !== password) {
      throw fail(401, 'INVALID_CREDENTIALS');
    }
    if (found.status === 'LOCKED') {
      throw fail(403, 'ACCOUNT_LOCKED');
    }
    users = users.map((item) => (item.id === found.id ? { ...item, last_login_at: now() } : item));
    return tokensFor(found);
  },
  async register() {
    throw fail(404, 'NOT_FOUND');
  },
  async refresh() {
    return tokensFor(currentUser());
  },
  async logout() {
    sessionStorage.removeItem(SESSION_KEY);
  },
  async me() {
    const stored = currentUser();
    return respondData({ ...tokensFor(stored).data.user, permissions: [...permissionsOf(stored)] });
  },
  async changePassword(_token, { current_password, new_password }) {
    const stored = currentUser();
    if (stored.password !== current_password) {
      throw invalid('current_password', 'password_wrong');
    }
    if (new_password === current_password) {
      throw invalid('new_password', 'password_same');
    }
    const next = { ...stored, password: new_password, must_change_password: false };
    users = users.map((item) => (item.id === stored.id ? next : item));
    return tokensFor(next);
  },
};

export const mockUserApi: TypeUserApi = {
  async list({ page, per_page, keyword, role_id, status }) {
    requireActor('user.view');
    const needle = keyword?.toLowerCase() ?? '';
    const found = users
      .filter(
        (item) =>
          (!status || item.status === status) &&
          (!role_id || item.role_ids.includes(role_id)) &&
          (item.full_name.toLowerCase().includes(needle) || item.email.includes(needle)),
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    return {
      data: found.slice((page - 1) * per_page, page * per_page).map(toUser),
      meta: { total: found.length, page, per_page, total_pages: Math.ceil(found.length / per_page) },
    };
  },
  async detail(id) {
    requireActor('user.view');
    const stored = findUser(id);
    return {
      data: {
        ...toUser(stored),
        active_sessions: stored.status === 'ACTIVE' && stored.last_login_at ? 1 : 0,
        recent_changes: stored.changes,
      },
    };
  },
  async create({ email, full_name, role_ids }) {
    const actor = requireActor('user.manage', 'user.assign_role');
    if (users.some((item) => item.email === email.trim().toLowerCase())) {
      throw invalid('email', 'unique');
    }
    assertAssignable(actor, role_ids);
    const password = newPassword();
    const created = user(nextId++, email.trim().toLowerCase(), full_name.trim(), [BUYER, ...role_ids], {
      password,
      must_change_password: true,
      last_login_at: null,
      created_at: now(),
      changes: [{ action: 'user.created', actor_name: actor.full_name, reason: null, created_at: now() }],
    });
    users = [created, ...users];
    return respondData({ ...toUser(created), temporary_password: password });
  },
  async update(id, { email, full_name, lock_version }) {
    const actor = requireActor('user.manage');
    const target = requireTarget(actor, id, { allowSelf: true });
    if (target.lock_version !== lock_version) {
      throw stale();
    }
    if (users.some((item) => item.id !== id && item.email === email.trim().toLowerCase())) {
      throw invalid('email', 'unique');
    }
    const profile = { email: email.trim().toLowerCase(), full_name: full_name.trim() };
    return respondData(saveUser(target, profile, actor, 'user.updated'));
  },
  async remove(id, lockVersion) {
    const target = requireTarget(requireActor('user.manage'), id);
    if (target.lock_version !== lockVersion) {
      throw stale();
    }
    users = users.filter((item) => item.id !== id);
  },
  async lock(id, reason) {
    const actor = requireActor('user.manage');
    return respondData(saveUser(requireTarget(actor, id), { status: 'LOCKED' }, actor, 'user.locked', reason));
  },
  async unlock(id) {
    const actor = requireActor('user.manage');
    return respondData(saveUser(requireTarget(actor, id), { status: 'ACTIVE' }, actor, 'user.unlocked'));
  },
  async setRoles(id, { role_ids, lock_version }) {
    const actor = requireActor('user.assign_role');
    const target = requireTarget(actor, id);
    assertAssignable(actor, role_ids);
    if (target.lock_version !== lock_version) {
      throw stale();
    }
    const earned = target.role_ids.filter((roleId) => roleId === BUYER || roleId === SELLER);
    return respondData(saveUser(target, { role_ids: [...earned, ...role_ids] }, actor, 'user.roles_changed'));
  },
  async resetPassword(id) {
    const actor = requireActor('user.manage');
    const target = requireTarget(actor, id);
    if (!toUser(target).roles.some(isStaffRole)) {
      throw conflict('id', 'not_staff');
    }
    const password = newPassword();
    saveUser(target, { password, must_change_password: true }, actor, 'user.password_reset');
    return respondData({ temporary_password: password });
  },
  async revokeSessions(id) {
    const actor = requireActor('user.manage');
    saveUser(requireTarget(actor, id, { allowSelf: true }), {}, actor, 'user.sessions_revoked');
  },
};

function assertAssignable(actor: StoredUser, roleIds: number[]): void {
  const wanted = roles.filter(({ id }) => roleIds.includes(id));
  if (wanted.length !== roleIds.length) {
    throw conflict('role_ids', 'role_not_found');
  }
  if (!wanted.every((item) => isStaffRole(item))) {
    throw conflict('role_ids', 'role_not_assignable');
  }
  if (!wanted.every((item) => covers(actor, item))) {
    throw conflict('role_ids', 'permission_escalation');
  }
}

const GROUPS: TypePermissionGroup[] = [
  ...new Set(PERMISSIONS.map((code) => code.split('.')[0] as TypePermissionGroup['group'])),
].map((group) => ({
  group,
  permissions: PERMISSIONS.filter((code) => code.startsWith(`${group}.`)).map((code) => ({
    code,
    requires: PERMISSIONS.filter((other) => other === `${group}.view` && other !== code),
  })),
}));

function findRole(id: number): StoredRole {
  const found = roles.find((item) => item.id === id);
  if (!found) {
    throw fail(404, 'NOT_FOUND');
  }
  return found;
}

function requireEditable(id: number, lockVersion: number): StoredRole {
  const found = findRole(id);
  if (found.is_system) {
    throw conflict('id', 'system_role');
  }
  if (found.lock_version !== lockVersion) {
    throw stale();
  }
  return found;
}

function assertGrantable(actor: StoredUser, permissions: TypePermission[]): void {
  const granted = permissionsOf(actor);
  if (!permissions.every((permission) => granted.has(permission))) {
    throw conflict('permissions', 'permission_escalation');
  }
}

export const mockRoleApi: TypeRoleApi = {
  async list() {
    requireActor('role.view');
    return respondData(sortRoles(roles).map(toRole));
  },
  async assignable() {
    const actor = requireActor('user.assign_role');
    return respondData(sortRoles(roles.filter((item) => isStaffRole(item) && covers(actor, item))).map(toRole));
  },
  async detail(id) {
    requireActor('role.view');
    return respondData(toRole(findRole(id)));
  },
  async create(payload) {
    const actor = requireActor('role.manage');
    assertGrantable(actor, payload.permissions);
    if (roles.some(({ code }) => code === payload.code)) {
      throw invalid('code', 'unique');
    }
    if (roles.some(({ name }) => name === payload.name)) {
      throw invalid('name', 'unique');
    }
    const created = { ...payload, id: nextId++, is_system: false, lock_version: 0, updated_at: now() };
    roles = [...roles, created];
    return respondData(toRole(created));
  },
  async update(id, { lock_version, ...payload }) {
    const actor = requireActor('role.manage');
    const found = requireEditable(id, lock_version);
    if (!isSuperAdmin(actor) && actor.role_ids.includes(id)) {
      throw conflict('id', 'cannot_change_own_role');
    }
    const changed = PERMISSIONS.filter(
      (permission) => payload.permissions.includes(permission) !== found.permissions.includes(permission),
    );
    assertGrantable(actor, changed);
    if (roles.some((item) => item.id !== id && item.name === payload.name)) {
      throw invalid('name', 'unique');
    }
    const next = { ...found, ...payload, lock_version: lock_version + 1, updated_at: now() };
    roles = roles.map((item) => (item.id === id ? next : item));
    return respondData(toRole(next));
  },
  async remove(id, lockVersion) {
    requireActor('role.manage');
    const { user_count: count } = toRole(requireEditable(id, lockVersion));
    if (count > 0) {
      throw conflict('id', 'role_in_use', { count });
    }
    roles = roles.filter((item) => item.id !== id);
  },
  async permissions() {
    requireActor('role.view');
    return respondData(GROUPS);
  },
};
