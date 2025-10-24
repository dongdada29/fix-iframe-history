import { HistoryManager } from './HistoryManager';
import { IframeInfo } from '@/types/history';

export interface IframeControllerOptions {
  id: string;
  url: string;
  title?: string;
  width?: string | number;
  height?: string | number;
  allowFullscreen?: boolean;
  sandbox?: string;
  onLoad?: (iframe: HTMLIFrameElement) => void;
  onError?: (error: Event) => void;
}

export class IframeController {
  private historyManager: HistoryManager;
  private options: Required<IframeControllerOptions>;
  private iframeElement: HTMLIFrameElement | null = null;
  private container: HTMLElement | null = null;
  private isLoaded: boolean = false;
  private isLoading: boolean = false;
  private error: Event | null = null;

  constructor(options: IframeControllerOptions) {
    this.historyManager = new HistoryManager();
    this.options = {
      id: options.id,
      url: options.url,
      title: options.title || `Iframe ${options.id}`,
      width: options.width || '100%',
      height: options.height || '100%',
      allowFullscreen: options.allowFullscreen ?? true,
      sandbox: options.sandbox || '',
      onLoad: options.onLoad || (() => {}),
      onError: options.onError || (() => {}),
    };
  }

  /**
   * 渲染 iframe 到指定容器
   */
  render(container: HTMLElement): void {
    this.container = container;
    this.iframeElement = this.createIframe();
    container.innerHTML = '';
    container.appendChild(this.iframeElement);
  }

  /**
   * 创建 iframe 元素
   */
  private createIframe(): HTMLIFrameElement {
    const iframe = document.createElement('iframe');

    // 设置基本属性
    iframe.name = this.options.id;
    iframe.src = this.options.url;
    iframe.width = typeof this.options.width === 'number' ? `${this.options.width}px` : this.options.width;
    iframe.height = typeof this.options.height === 'number' ? `${this.options.height}px` : this.options.height;
    iframe.style.border = 'none';
    iframe.style.borderRadius = '6px';

    // 设置属性
    if (this.options.allowFullscreen) {
      iframe.allowFullscreen = true;
    }

    if (this.options.sandbox) {
      iframe.sandbox = this.options.sandbox;
    }

    // 设置加载状态
    iframe.onload = this.handleLoad.bind(this);
    iframe.onerror = this.handleError.bind(this);

    return iframe;
  }

  /**
   * 处理 iframe 加载完成
   */
  private handleLoad(): void {
    this.isLoaded = true;
    this.isLoading = false;
    this.error = null;

    // 注册到历史管理器
    if (this.iframeElement) {
      this.historyManager.registerIframe(this.options.id, this.iframeElement, this.options.url);

      // 注入历史管理脚本
      this.injectHistoryScript(this.iframeElement);
    }

    // 触发回调
    this.options.onLoad(this.iframeElement!);
  }

  /**
   * 处理 iframe 加载错误
   */
  private handleError(error: Event): void {
    this.isLoaded = false;
    this.isLoading = false;
    this.error = error;

    // 触发回调
    this.options.onError(error);
  }

  /**
   * 导航到新 URL
   */
  navigate(url: string): void {
    if (!this.iframeElement) {
      throw new Error('Iframe not rendered');
    }

    this.isLoading = true;
    this.options.url = url;
    this.iframeElement.src = url;
  }

  /**
   * 重新加载 iframe
   */
  reload(): void {
    if (!this.iframeElement) {
      throw new Error('Iframe not rendered');
    }

    this.isLoading = true;
    this.iframeElement.src = this.options.url;
  }

  /**
   * 在 iframe 中后退
   */
  back(): boolean {
    if (!this.iframeElement || !this.isLoaded) {
      return false;
    }

    const iframeStack = this.historyManager.getIframeStack(this.options.id);
    if (iframeStack && iframeStack.currentIndex > 0) {
      this.iframeElement.contentWindow?.history.back();
      return true;
    }

    return false;
  }

  /**
   * 在 iframe 中前进
   */
  forward(): boolean {
    if (!this.iframeElement || !this.isLoaded) {
      return false;
    }

    const iframeStack = this.historyManager.getIframeStack(this.options.id);
    if (iframeStack && iframeStack.currentIndex < iframeStack.items.length - 1) {
      this.iframeElement.contentWindow?.history.forward();
      return true;
    }

    return false;
  }

  /**
   * 检查是否可以后退
   */
  canGoBack(): boolean {
    const iframeStack = this.historyManager.getIframeStack(this.options.id);
    return iframeStack ? iframeStack.currentIndex > 0 : false;
  }

  /**
   * 检查是否可以前进
   */
  canGoForward(): boolean {
    const iframeStack = this.historyManager.getIframeStack(this.options.id);
    return iframeStack ? iframeStack.currentIndex < iframeStack.items.length - 1 : false;
  }

  /**
   * 获取当前 URL
   */
  getCurrentUrl(): string {
    try {
      return this.iframeElement?.contentWindow?.location.href || this.options.url;
    } catch (error) {
      // 跨域情况下无法获取
      return this.options.url;
    }
  }

  /**
   * 获取 iframe 历史栈
   */
  getHistoryStack() {
    return this.historyManager.getIframeStack(this.options.id);
  }

  /**
   * 获取 iframe 信息
   */
  getIframeInfo(): IframeInfo | null {
    const iframes = this.historyManager.getAllIframes();
    return iframes.find(iframe => iframe.id === this.options.id) || null;
  }

  /**
   * 更新 iframe 尺寸
   */
  updateSize(width?: string | number, height?: string | number): void {
    if (!this.iframeElement) return;

    if (width !== undefined) {
      this.options.width = width;
      this.iframeElement.width = typeof width === 'number' ? `${width}px` : width;
    }

    if (height !== undefined) {
      this.options.height = height;
      this.iframeElement.height = typeof height === 'number' ? `${height}px` : height;
    }
  }

  /**
   * 更新 iframe 标题
   */
  updateTitle(title: string): void {
    this.options.title = title;
  }

  /**
   * 销毁 iframe
   */
  destroy(): void {
    if (this.iframeElement) {
      this.historyManager.unregisterIframe(this.options.id);
      this.iframeElement.remove();
      this.iframeElement = null;
    }

    if (this.container) {
      this.container.innerHTML = '';
      this.container = null;
    }

    this.isLoaded = false;
    this.isLoading = false;
    this.error = null;
  }

  /**
   * 获取 iframe 元素
   */
  getIframeElement(): HTMLIFrameElement | null {
    return this.iframeElement;
  }

  /**
   * 检查是否已加载
   */
  isIframeLoaded(): boolean {
    return this.isLoaded;
  }

  /**
   * 检查是否正在加载
   */
  isIframeLoading(): boolean {
    return this.isLoading;
  }

  /**
   * 获取错误信息
   */
  getError(): Event | null {
    return this.error;
  }

  /**
   * 获取选项
   */
  getOptions(): Readonly<Required<IframeControllerOptions>> {
    return { ...this.options };
  }

  /**
   * 向 iframe 注入历史管理脚本
   */
  private injectHistoryScript(iframe: HTMLIFrameElement): void {
    try {
      // 导入并注入脚本
      import('./iframeHistoryScript').then(({ IFRAME_HISTORY_SCRIPT }) => {
        try {
          // 创建脚本元素
          const script = iframe.contentDocument?.createElement('script');
          if (script) {
            script.textContent = IFRAME_HISTORY_SCRIPT;
            iframe.contentDocument?.head?.appendChild(script);
          }
        } catch (error) {
          console.warn('Failed to inject history script into iframe:', error);

          // 降级方案：使用 eval
          try {
            iframe.contentWindow?.eval(IFRAME_HISTORY_SCRIPT);
          } catch (evalError) {
            console.error('Failed to inject script using eval:', evalError);
          }
        }
      }).catch(error => {
        console.error('Failed to load iframe history script:', error);
      });
    } catch (error) {
      console.error('Error in injectHistoryScript:', error);
    }
  }
}