import { HistoryManager } from '@/utils/HistoryManager';

// 全局历史管理器实例
let globalHistoryManager: HistoryManager | null = null;

// 初始化全局历史管理器
function initGlobalHistoryManager() {
  if (!globalHistoryManager) {
    globalHistoryManager = new HistoryManager({
      maxHistoryItems: 50,
      enableIframeTracking: true,
      onHistoryChange: stack => {
        console.log('Global history changed:', stack);
      },
    });
    globalHistoryManager.initialize();
  }
  return globalHistoryManager;
}

// 路由变化处理
export function onRouteChange({
  location,
  action,
}: {
  location: any;
  action: string;
}) {
  console.log('Route changed:', { location, action });

  // 确保历史管理器已初始化
  if (!globalHistoryManager) {
    initGlobalHistoryManager();
  }

  if (globalHistoryManager) {
    // 自动记录路由变化
    const title = document.title || location.pathname;
    globalHistoryManager.recordCurrentPage(title, 'main');
  }
}

// 应用初始化
export function render(oldRender: () => void) {
  // 初始化全局历史管理器
  initGlobalHistoryManager();

  // 执行原有渲染
  oldRender();
}

// 导出给其他模块使用的函数
export function getGlobalHistoryManager(): HistoryManager | null {
  return globalHistoryManager;
}

export function getInitGlobalHistoryManager() {
  return initGlobalHistoryManager;
}
