import { defineConfig } from '@umijs/max';

export default defineConfig({
  // 路由配置
  routes: [
    {
      path: '/',
      component: '@/pages/index',
      name: '首页',
    },
    {
      path: '/demo',
      component: '@/pages/demo',
      name: 'Iframe演示',
    },
    {
      path: '/same-domain-test',
      component: '@/pages/same-domain-test',
      name: '同域测试',
    },
    {
      path: '/test-page-1',
      component: '@/pages/test-page-1',
      name: '测试页面1',
    },
    {
      path: '/test-page-2',
      component: '@/pages/test-page-2',
      name: '测试页面2',
    },
    {
      path: '/test-page-3',
      component: '@/pages/test-page-3',
      name: '测试页面3',
    },
    {
      path: '/test-page-4',
      component: '@/pages/test-page-4',
      name: '测试页面4',
    },
  ],

  // npm 客户端配置
  npmClient: 'pnpm',

  // 开发环境特定配置
  define: {
    __DEV__: true,
  },

  // 快速刷新
  fastRefresh: true,
});
