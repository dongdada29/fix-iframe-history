import { HistoryItem, HistoryManagerOptions, IframeInfo, PostMessageData } from '@/types/history';
import { NavigationStackManager } from './NavigationStack';

export class HistoryManager {
  private static instance: HistoryManager;
  private mainStack: NavigationStackManager;
  private iframes: Map<string, IframeInfo> = new Map();
  private options: Required<HistoryManagerOptions>;
  private isInitialized: boolean = false;

  constructor(options: HistoryManagerOptions = {}) {
    this.options = {
      maxHistoryItems: options.maxHistoryItems || 50,
      enableIframeTracking: options.enableIframeTracking ?? true,
      onHistoryChange: options.onHistoryChange || (() => {}),
    };

    this.mainStack = new NavigationStackManager(
      this.options.maxHistoryItems,
      this.options.onHistoryChange
    );

    // 确保单例模式
    if (HistoryManager.instance) {
      return HistoryManager.instance;
    }
    HistoryManager.instance = this;
  }

  /**
   * 初始化历史管理器
   */
  initialize(): void {
    if (this.isInitialized) return;

    // 监听浏览器历史变化
    window.addEventListener('popstate', this.handlePopState.bind(this));

    // 监听 postMessage 消息
    window.addEventListener('message', this.handlePostMessage.bind(this));

    // 拦截原生 pushState 和 replaceState
    this.interceptHistoryAPI();

    // 记录初始页面
    this.recordCurrentPage('初始化');

    this.isInitialized = true;
  }

  /**
   * 记录当前页面
   */
  recordCurrentPage(title?: string, type: 'main' | 'iframe' = 'main', iframeId?: string): void {
    const item: HistoryItem = {
      id: this.generateId(),
      url: window.location.href,
      title: title || document.title,
      timestamp: Date.now(),
      type,
      iframeId,
      state: history.state,
    };

    if (type === 'main') {
      this.mainStack.push(item);
    } else if (iframeId && this.iframes.has(iframeId)) {
      const iframeInfo = this.iframes.get(iframeId)!;
      iframeInfo.stack.push(item);
    }
  }

  /**
   * 注册 iframe
   */
  registerIframe(id: string, iframe: HTMLIFrameElement, url: string): void {
    const iframeInfo: IframeInfo = {
      id,
      url,
      title: `Iframe: ${id}`,
      iframe,
      stack: new NavigationStackManager(this.options.maxHistoryItems),
    };

    this.iframes.set(id, iframeInfo);

    // 向 iframe 注入历史管理脚本
    this.injectHistoryScript(iframe);
  }

  /**
   * 注销 iframe
   */
  unregisterIframe(id: string): void {
    this.iframes.delete(id);
  }

  /**
   * 主页面后退
   */
  goBack(): boolean {
    // 检查是否有 iframe 活跃
    const activeIframe = this.getActiveIframe();
    if (activeIframe && activeIframe.stack.canGoBack()) {
      // 先尝试 iframe 内后退
      this.navigateIframe(activeIframe.id, 'back');
      return true;
    }

    // 主页面后退
    if (this.mainStack.canGoBack()) {
      const previous = this.mainStack.getPrevious();
      if (previous) {
        // 使用原生 history API
        window.history.back();
        return true;
      }
    }

    return false;
  }

  /**
   * 主页面前进
   */
  goForward(): boolean {
    // 检查是否有 iframe 活跃
    const activeIframe = this.getActiveIframe();
    if (activeIframe && activeIframe.stack.canGoForward()) {
      // 先尝试 iframe 内前进
      this.navigateIframe(activeIframe.id, 'forward');
      return true;
    }

    // 主页面前进
    if (this.mainStack.canGoForward()) {
      window.history.forward();
      return true;
    }

    return false;
  }

  /**
   * 获取主页面历史栈
   */
  getMainStack() {
    return this.mainStack.getStack();
  }

  /**
   * 获取指定 iframe 的历史栈
   */
  getIframeStack(id: string) {
    const iframe = this.iframes.get(id);
    return iframe?.stack.getStack() || null;
  }

  /**
   * 获取所有 iframe 信息
   */
  getAllIframes(): IframeInfo[] {
    return Array.from(this.iframes.values());
  }

  /**
   * 导航 iframe
   */
  private navigateIframe(id: string, direction: 'back' | 'forward'): void {
    const iframeInfo = this.iframes.get(id);
    if (!iframeInfo) return;

    const message: PostMessageData = {
      type: 'NAVIGATION',
      payload: { direction },
      iframeId: id,
      timestamp: Date.now(),
    };

    iframeInfo.iframe.contentWindow?.postMessage(message, '*');
  }

  /**
   * 获取当前活跃的 iframe
   */
  private getActiveIframe(): IframeInfo | null {
    // 这里可以根据实际业务逻辑判断哪个 iframe 是活跃的
    // 简单实现：返回第一个注册的 iframe
    return this.iframes.values().next().value || null;
  }

  /**
   * 处理浏览器 popstate 事件
   */
  private handlePopState(event: PopStateEvent): void {
    this.recordCurrentPage(document.title, 'main');
  }

  /**
   * 处理 postMessage 消息
   */
  private handlePostMessage(event: MessageEvent): void {
    const data = event.data as PostMessageData;

    if (!data.type || !data.timestamp) return;

    switch (data.type) {
      case 'IFRAME_READY':
        // iframe 准备就绪，发送初始化信息
        if (data.iframeId) {
          this.sendIframeInit(data.iframeId);
        }
        break;

      case 'HISTORY_UPDATE':
        // iframe 历史记录更新
        if (data.iframeId && data.payload) {
          this.updateIframeHistory(data.iframeId, data.payload);
        }
        break;

      case 'IFRAME_NAVIGATE':
        // iframe 内部导航
        if (data.iframeId && data.payload?.url) {
          this.handleIframeNavigation(data.iframeId, data.payload.url);
        }
        break;
    }
  }

  /**
   * 更新 iframe 历史记录
   */
  private updateIframeHistory(iframeId: string, payload: any): void {
    const iframeInfo = this.iframes.get(iframeId);
    if (!iframeInfo) return;

    const item: HistoryItem = {
      id: payload.id || this.generateId(),
      url: payload.url,
      title: payload.title,
      timestamp: payload.timestamp || Date.now(),
      type: 'iframe',
      iframeId,
      state: payload.state,
    };

    iframeInfo.stack.push(item);
  }

  /**
   * 处理 iframe 内部导航
   */
  private handleIframeNavigation(iframeId: string, url: string): void {
    const iframeInfo = this.iframes.get(iframeId);
    if (!iframeInfo) return;

    // 更新 iframe URL
    iframeInfo.url = url;
  }

  /**
   * 向 iframe 发送初始化信息
   */
  private sendIframeInit(iframeId: string): void {
    const iframeInfo = this.iframes.get(iframeId);
    if (!iframeInfo) return;

    const message: PostMessageData = {
      type: 'HISTORY_UPDATE',
      payload: {
        action: 'init',
        historyManagerId: 'main',
      },
      iframeId,
      timestamp: Date.now(),
    };

    iframeInfo.iframe.contentWindow?.postMessage(message, '*');
  }

  /**
   * 拦截原生 History API
   */
  private interceptHistoryAPI(): void {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = (...args) => {
      const result = originalPushState.apply(history, args);
      this.recordCurrentPage(document.title, 'main');
      return result;
    };

    history.replaceState = (...args) => {
      const result = originalReplaceState.apply(history, args);
      const current = this.mainStack.getCurrent();
      if (current) {
        current.state = args[0];
        this.mainStack.replaceCurrent(current);
      }
      return result;
    };
  }

  /**
   * 向 iframe 注入历史管理脚本
   */
  private injectHistoryScript(iframe: HTMLIFrameElement): void {
    const script = `
      (function() {
        // 监听 postMessage
        window.addEventListener('message', function(event) {
          const data = event.data;
          if (data.type === 'NAVIGATION' && data.payload?.direction) {
            if (data.payload.direction === 'back') {
              window.history.back();
            } else if (data.payload.direction === 'forward') {
              window.history.forward();
            }
          }
        });

        // 监听页面加载
        window.addEventListener('load', function() {
          window.parent.postMessage({
            type: 'IFRAME_READY',
            iframeId: window.name,
            timestamp: Date.now()
          }, '*');
        });

        // 拦截 history API
        const originalPushState = history.pushState;
        const originalReplaceState = history.replaceState;

        history.pushState = function(...args) {
          const result = originalPushState.apply(history, args);
          window.parent.postMessage({
            type: 'HISTORY_UPDATE',
            payload: {
              url: window.location.href,
              title: document.title,
              state: args[0],
              timestamp: Date.now()
            },
            iframeId: window.name,
            timestamp: Date.now()
          }, '*');
          return result;
        };

        history.replaceState = function(...args) {
          const result = originalReplaceState.apply(history, args);
          window.parent.postMessage({
            type: 'HISTORY_UPDATE',
            payload: {
              url: window.location.href,
              title: document.title,
              state: args[0],
              timestamp: Date.now()
            },
            iframeId: window.name,
            timestamp: Date.now()
          }, '*');
          return result;
        };

        // 监听 popstate
        window.addEventListener('popstate', function() {
          window.parent.postMessage({
            type: 'HISTORY_UPDATE',
            payload: {
              url: window.location.href,
              title: document.title,
              timestamp: Date.now()
            },
            iframeId: window.name,
            timestamp: Date.now()
          }, '*');
        });
      })();
    `;

    // 等待 iframe 加载完成后注入脚本
    iframe.onload = () => {
      try {
        iframe.contentWindow?.eval(script);
      } catch (error) {
        console.warn('Failed to inject history script into iframe:', error);
      }
    };
  }

  /**
   * 生成唯一 ID
   */
  private generateId(): string {
    return `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 清理资源
   */
  destroy(): void {
    window.removeEventListener('popstate', this.handlePopState.bind(this));
    window.removeEventListener('message', this.handlePostMessage.bind(this));
    this.iframes.clear();
    this.mainStack.clear();
    this.isInitialized = false;
  }
}