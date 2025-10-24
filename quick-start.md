# 快速启动指南

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
# 或者使用 yarn
yarn install
```

### 2. 启动开发服务器
```bash
npm run dev
# 或者
yarn dev
```

### 3. 访问应用
打开浏览器访问: http://localhost:8000

## 🎯 功能演示

1. **首页** - 查看项目介绍和基本功能说明
2. **演示页面** - 体验 iframe 历史管理的实际效果

### 测试步骤
1. 进入演示页面
2. 在 iframe 中点击链接导航到不同页面
3. 观察左侧历史记录的实时更新
4. 使用顶部的后退/前进按钮体验统一导航效果
5. 验证一次点击即可正确返回的功能

## 🔧 开发调试

### 运行测试
```bash
npm run test
```

### 构建生产版本
```bash
npm run build
```

### 代码检查
```bash
npm run lint
```

## 📁 项目结构

```
├── src/
│   ├── components/           # React 组件
│   │   ├── IframeContainer/ # iframe 容器
│   │   ├── HistoryNavigation/ # 历史导航
│   │   └── IframeNavigation/ # iframe 内部导航
│   ├── hooks/               # React Hooks
│   ├── utils/               # 工具类
│   ├── types/               # 类型定义
│   └── pages/               # 页面组件
├── test/                    # 测试文件
├── README.md               # 项目文档
└── package.json           # 项目配置
```

## 🎉 核心特性

✅ **解决 iframe 历史记录混乱问题**
✅ **统一的导航控制体验**
✅ **TypeScript 类型安全**
✅ **React Hooks 集成**
✅ **跨域通信支持**
✅ **完整的测试覆盖**

项目已经准备就绪，请按照上述步骤开始体验！