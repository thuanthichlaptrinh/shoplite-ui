import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  layout('components/layouts/layout-main.tsx', [
    index('routes/home.tsx'),
    route('categories', 'routes/category/category-list.tsx'),
  ]),
  route('*', 'routes/error/not-found.tsx'),
] satisfies RouteConfig;
