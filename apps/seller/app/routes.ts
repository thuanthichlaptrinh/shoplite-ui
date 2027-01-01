import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  route('login', 'routes/auth/login.tsx'),
  route('open-shop', 'routes/auth/open-shop.tsx'),
  // Everything in this layout is guarded by its clientLoader.
  layout('components/layouts/layout-main.tsx', [
    index('routes/dashboard/home.tsx'),
    route('orders', 'routes/order/order-list.tsx'),
    route('orders/:id', 'routes/order/order-detail.tsx'),
    route('products', 'routes/product/product-list.tsx'),
    route('products/new', 'routes/product/product-create.tsx'),
    route('products/:id', 'routes/product/product-update.tsx'),
    route('shop', 'routes/shop/shop-profile.tsx'),
    route('*', 'routes/error/not-found.tsx'),
  ]),
] satisfies RouteConfig;
