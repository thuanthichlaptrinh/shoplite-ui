import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  route('login', 'routes/auth/login.tsx'),
  route('register', 'routes/auth/register.tsx'),
  layout('components/layouts/layout-main.tsx', [
    index('routes/home.tsx'),
    route('search', 'routes/product/search.tsx'),
    route('products/:id', 'routes/product/product-detail.tsx'),
    route('cart', 'routes/cart/cart.tsx'),
    route('*', 'routes/error/not-found.tsx'),
  ]),
] satisfies RouteConfig;
