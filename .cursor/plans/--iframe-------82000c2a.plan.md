<!-- 82000c2a-9122-4593-8392-88315f4abda7 695177d5-7249-4025-b64e-00562f39c2c8 -->
# 同域iframe多次跳转测试场景

## 目标

创建一个测试环境，用于验证iframe历史管理系统在同域名、不同地址、多次跳转场景下的功能

## 实现方案

### 1. 创建测试页面 (pages目录)

在 `pages/` 目录下创建4个测试页面，模拟同域名下的不同页面：

- `pages/test-page-1.tsx` - 测试页面1（首页）
- `pages/test-page-2.tsx` - 测试页面2（产品列表）
- `pages/test-page-3.tsx` - 测试页面3（产品详情）
- `pages/test-page-4.tsx` - 测试页面4（关于我们）

每个页面包含：

- 页面标题和说明
- 跳转到其他测试页面的链接按钮
- 当前页面的URL显示
- 简单的页面内容区分

### 2. 创建同域测试演示页面

创建 `pages/same-domain-test.tsx` 作为主测试页面：

- 使用 `IframeContainer` 组件加载测试页面
- 提供按钮控制面板，可以通过按钮跳转到不同的测试页面
- 显示历史记录导航组件
- 显示当前iframe的导航状态
- 测试后退/前进功能

### 3. 配置路由

在 UmiJS 配置中添加新页面的路由（如果需要）

### 4. 测试验证

验证以下场景：

- iframe内通过链接多次跳转
- 通过按钮控制iframe跳转
- 主页面后退/前进按钮正确工作
- 历史记录正确记录所有跳转
- 一次点击返回正确的上一页

## 关键文件

- `pages/test-page-1.tsx` ~ `pages/test-page-4.tsx` - 测试页面
- `pages/same-domain-test.tsx` - 主测试页面
- `src/components/IframeContainer/index.tsx` - 复用现有组件
- `src/hooks/useHistoryManager.ts` - 复用现有hook

### To-dos

- [ ] 创建4个测试页面 (test-page-1 到 test-page-4)
- [ ] 创建主测试页面 same-domain-test.tsx
- [ ] 在主测试页面添加按钮控制面板和历史记录显示
- [ ] 测试验证所有跳转和历史管理功能