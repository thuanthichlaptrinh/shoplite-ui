import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  route('login', 'routes/auth/login.tsx'),
  // Everything in this layout is guarded by its clientLoader.
  layout('components/layouts/layout-main.tsx', [
    index('routes/dashboard/home.tsx'),
    route('shops', 'routes/shop/shop-list.tsx'),
    route('products', 'routes/product/product-list.tsx'),
    route('categories', 'routes/category/category-list.tsx'),
    route('users', 'routes/user/user-list.tsx'),
    route('users/:id', 'routes/user/user-detail.tsx'),
    route('roles', 'routes/role/role-list.tsx'),
    route('roles/new', 'routes/role/role-create.tsx'),
    route('roles/:id', 'routes/role/role-update.tsx'),
  ]),
  route('*', 'routes/error/not-found.tsx'),
] satisfies RouteConfig;
