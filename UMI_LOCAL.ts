// UmiJS Max 本地开发配置
export default {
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
  ],

  // npm 客户端配置
  npmClient: 'pnpm',

  // 代理配置
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
      pathRewrite: { '^/api': '' },
    },
  },

  // 开发环境特定配置
  define: {
    __DEV__: true,
  },

  // 快速刷新
  fastRefresh: true,

  // 开发服务器配置
  devServer: {
    port: 8000,
    host: '0.0.0.0',
  },
};
