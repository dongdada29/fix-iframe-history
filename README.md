# Iframe 历史管理系统

一个专门解决 **React + Ant Design + UmiJS** 项目中 iframe 历史记录管理问题的完整解决方案。

## 🎯 解决的问题

- ✅ iframe 内页面跳转后，主页面返回按钮需要点击多次才能生效
- ✅ 主页面和 iframe 历史记录混合导致导航混乱
- ✅ 缺乏统一的历史记录管理机制
- ✅ iframe 内部导航状态难以追踪
- ✅ 跨域情况下的通信问题

## ✨ 核心特性

### 🚀 主要功能
- **统一历史管理**: 管理主页面和所有 iframe 的历史记录
- **智能导航**: 智能判断后退/前进应该在主页面还是 iframe 中执行
- **跨框架通信**: 安全的主页面与 iframe 之间通信机制
- **历史可视化**: 直观显示历史记录和导航状态

### 🔧 技术特性
- **TypeScript 全面支持**: 类型安全，开发体验优秀
- **单例模式设计**: 全局状态管理，避免冲突
- **PostMessage 跨域通信**: 解决跨域iframe通信问题
- **History API 拦截和增强**: 无侵入式集成
- **React Hooks 集成**: 现代化的React开发方式

## 📦 安装和设置

### 环境要求
- React 18+
- TypeScript 4.5+
- Ant Design 5+
- UmiJS 4+

### 安装依赖
```bash
npm install
# 或
yarn install
```

### 启动开发服务器
```bash
npm run dev
# 或
yarn dev
```

### 构建生产版本
```bash
npm run build
# 或
yarn build
```

## 🚀 快速开始

### 1. 基本使用

```tsx
import { IframeContainer } from '@/components';

export default function MyPage() {
  return (
    <IframeContainer
      id="demo-iframe"
      url="https://example.com"
      title="演示页面"
      showNavigation={true}
      showBreadcrumb={true}
      onUrlChange={(url) => console.log('URL changed:', url)}
      onNavigationChange={(stack) => console.log('History changed:', stack)}
    />
  );
}
```

### 2. 历史管理 Hook

```tsx
import { useHistoryManager } from '@/hooks/useHistoryManager';

export default function NavigationControls() {
  const { goBack, goForward, mainStack, canGoBack, canGoForward } = useHistoryManager({
    maxHistoryItems: 50,
    enableIframeTracking: true,
  });

  return (
    <div>
      <Button disabled={!canGoBack} onClick={goBack}>
        后退
      </Button>
      <Button disabled={!canGoForward} onClick={goForward}>
        前进
      </Button>
      <span>历史记录: {mainStack?.items.length || 0} 项</span>
    </div>
  );
}
```

### 3. 历史记录组件

```tsx
import { HistoryNavigation } from '@/components';

export default function HistoryPanel() {
  return (
    <HistoryNavigation
      maxItems={20}
      showType={true}
      showTime={true}
      onItemClick={(item) => {
        // 跳转到指定历史记录
        console.log('Navigate to:', item);
      }}
      onClear={() => {
        // 清空历史记录
        console.log('Clear history');
      }}
    />
  );
}
```

### 4. iframe 内部导航

```tsx
import { IframeNavigation } from '@/components';

export default function IframeControls() {
  return (
    <IframeNavigation
      iframeId="my-iframe"
      showHomeButton={true}
      showReloadButton={true}
      showHistoryDropdown={true}
      onNavigate={(direction) => {
        console.log('Navigate:', direction);
      }}
      onHistoryItemClick={(item) => {
        console.log('History item clicked:', item);
      }}
    />
  );
}
```

## 🏗️ 项目结构

```
src/
├── components/           # React 组件
│   ├── IframeContainer/ # iframe 容器组件
│   ├── HistoryNavigation/ # 历史记录导航组件
│   └── IframeNavigation/ # iframe 内部导航组件
├── hooks/               # React Hooks
│   └── useHistoryManager.ts # 历史管理 Hook
├── utils/               # 工具类
│   ├── HistoryManager.ts # 历史管理器
│   ├── NavigationStack.ts # 导航栈管理
│   ├── IframeController.ts # iframe 控制器
│   ├── CrossFrameCommunication.ts # 跨框架通信
│   └── iframeHistoryScript.ts # iframe 脚本
├── types/               # TypeScript 类型定义
│   └── history.ts
└── pages/               # 页面组件
    ├── index.tsx        # 首页
    └── demo.tsx         # 演示页面
```

## 🔧 API 参考

### IframeContainer Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| id | string | - | iframe 唯一标识 |
| url | string | - | iframe 初始 URL |
| title | string | - | iframe 标题 |
| showNavigation | boolean | true | 是否显示导航栏 |
| showBreadcrumb | boolean | true | 是否显示面包屑 |
| showReload | boolean | true | 是否显示刷新按钮 |
| height | string \| number | '600px' | iframe 高度 |
| onUrlChange | (url: string) => void | - | URL 变化回调 |
| onNavigationChange | (stack: NavigationStack) => void | - | 导航变化回调 |

### useHistoryManager 返回值

| 属性 | 类型 | 描述 |
|------|------|------|
| goBack | () => boolean | 后退 |
| goForward | () => boolean | 前进 |
| mainStack | NavigationStack \| null | 主页面历史栈 |
| current | HistoryItem \| null | 当前历史项 |
| canGoBack | boolean | 是否可以后退 |
| canGoForward | boolean | 是否可以前进 |
| recordCurrentPage | (title?: string, type?: 'main' \| 'iframe', iframeId?: string) => void | 记录当前页面 |

### HistoryNavigation Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| maxItems | number | 20 | 最大显示项数 |
| showType | boolean | true | 是否显示类型标签 |
| showTime | boolean | true | 是否显示时间 |
| onItemClick | (item: HistoryItem) => void | - | 点击项目回调 |
| onClear | () => void | - | 清空历史回调 |

## 🧪 测试

### 运行测试
```bash
npm run test
# 或
yarn test
```

### 运行测试 UI
```bash
npm run test:ui
# 或
yarn test:ui
```

### 运行测试覆盖率
```bash
npm run test:run
# 或
yarn test:run
```

## 🎯 解决方案原理

### 问题根因
iframe 内的页面跳转会在浏览器历史记录中创建条目，这些条目与主页面自己的历史记录混合在一起，导致：
1. 浏览器历史记录顺序混乱
2. `history.go(-1)` 需要多次点击才能回到主页面的真正上一页
3. 用户无法直观地了解导航状态

### 解决方案
1. **统一管理**: 通过 `HistoryManager` 统一管理所有导航事件
2. **API 拦截**: 拦截原生 `pushState`/`replaceState`，监控所有历史记录变更
3. **跨框架通信**: 使用 `postMessage` 实现主页面与 iframe 之间的安全通信
4. **智能导航**: 根据当前状态智能判断后退/前进应该在主页面还是 iframe 中执行
5. **可视化界面**: 提供直观的历史记录显示和导航控制

### 核心类图
```
HistoryManager (单例)
├── NavigationStackManager (主页面栈)
├── Map<string, IframeInfo> (iframe 信息映射)
└── CrossFrameCommunication (跨框架通信)

IframeController
├── HTMLIFrameElement (iframe 元素)
├── NavigationStackManager (iframe 栈)
└── HistoryManager (历史管理器)

NavigationStackManager
├── HistoryItem[] (历史记录数组)
├── currentIndex (当前索引)
└── maxItems (最大数量)
```

## 🔧 高级配置

### 自定义历史管理器
```typescript
import { HistoryManager } from '@/utils/HistoryManager';

const historyManager = new HistoryManager({
  maxHistoryItems: 100,           // 最大历史记录数量
  enableIframeTracking: true,     // 启用 iframe 追踪
  onHistoryChange: (stack) => {   // 历史变化回调
    console.log('History changed:', stack);
  },
});
```

### 自定义跨框架通信
```typescript
import { CrossFrameCommunication } from '@/utils/CrossFrameCommunication';

const communication = new CrossFrameCommunication({
  targetOrigin: 'https://your-domain.com', // 目标域名
  timeout: 10000,                          // 超时时间
  retryCount: 3,                          // 重试次数
});
```

## 🚀 部署说明

### 环境变量
```bash
# 开发环境
NODE_ENV=development

# 生产环境
NODE_ENV=production
```

### 构建优化
- 使用 TypeScript 进行类型检查
- 使用 UmiJS 内置的代码分割
- 支持按需加载
- 生产环境自动压缩

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [React](https://reactjs.org/) - UI 框架
- [Ant Design](https://ant.design/) - UI 组件库
- [UmiJS](https://umijs.org/) - 企业级前端框架
- [TypeScript](https://www.typescriptlang.org/) - 类型安全的 JavaScript

---

**如果这个项目对你有帮助，请给个 ⭐️ 支持一下！**