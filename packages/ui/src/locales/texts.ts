import { createTranslate } from '@repo/shared';

// Texts of the shared components. What only one app says stays in the locales of that app.
const vi = {
  common: {
    cancel: 'Hủy',
    total: 'Tổng {{count}}',
    retry: 'Thử lại',
    load_failed: 'Không tải được dữ liệu',
    not_found: 'Không tìm thấy trang',
    back_home: 'Về trang chủ',
    offline: 'Không kết nối được máy chủ',
    offline_hint: 'Kiểm tra mạng, hoặc đợi một lát rồi thử lại.',
    crashed: 'Có lỗi xảy ra, vui lòng thử lại',
  },
  leave: {
    title: 'Bỏ các thay đổi chưa lưu?',
    text: 'Nội dung bạn vừa nhập sẽ mất.',
    ok: 'Bỏ thay đổi',
    stay: 'Ở lại',
  },
};

const en: typeof vi = {
  common: {
    cancel: 'Cancel',
    total: '{{count}} in total',
    retry: 'Try again',
    load_failed: 'Could not load the data',
    not_found: 'Page not found',
    back_home: 'Back to home',
    offline: 'Cannot reach the server',
    offline_hint: 'Check your connection, or wait a moment and try again.',
    crashed: 'Something went wrong, please try again',
  },
  leave: {
    title: 'Discard unsaved changes?',
    text: 'What you have entered will be lost.',
    ok: 'Discard',
    stay: 'Stay',
  },
};

export const translateUi = createTranslate({ vi, en });
