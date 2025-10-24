import { HistoryItem, NavigationStack } from '@/types/history';

export class NavigationStackManager {
  private stack: NavigationStack;
  private maxItems: number;
  private onChange?: (stack: NavigationStack) => void;

  constructor(maxItems: number = 50, onChange?: (stack: NavigationStack) => void) {
    this.stack = {
      items: [],
      currentIndex: -1,
      maxItems,
    };
    this.maxItems = maxItems;
    this.onChange = onChange;
  }

  /**
   * 添加新的历史记录项
   */
  push(item: HistoryItem): void {
    // 如果当前不在最新位置，删除当前位置之后的所有项
    if (this.stack.currentIndex < this.stack.items.length - 1) {
      this.stack.items = this.stack.items.slice(0, this.stack.currentIndex + 1);
    }

    // 添加新项
    this.stack.items.push(item);
    this.stack.currentIndex = this.stack.items.length - 1;

    // 如果超过最大数量，删除最旧的项
    if (this.stack.items.length > this.maxItems) {
      this.stack.items.shift();
      this.stack.currentIndex--;
    }

    this.notifyChange();
  }

  /**
   * 获取当前项
   */
  getCurrent(): HistoryItem | null {
    if (this.stack.currentIndex >= 0 && this.stack.currentIndex < this.stack.items.length) {
      return this.stack.items[this.stack.currentIndex];
    }
    return null;
  }

  /**
   * 获取前一项
   */
  getPrevious(): HistoryItem | null {
    const prevIndex = this.stack.currentIndex - 1;
    if (prevIndex >= 0) {
      return this.stack.items[prevIndex];
    }
    return null;
  }

  /**
   * 获取下一项
   */
  getNext(): HistoryItem | null {
    const nextIndex = this.stack.currentIndex + 1;
    if (nextIndex < this.stack.items.length) {
      return this.stack.items[nextIndex];
    }
    return null;
  }

  /**
   * 向后导航
   */
  back(): boolean {
    if (this.canGoBack()) {
      this.stack.currentIndex--;
      this.notifyChange();
      return true;
    }
    return false;
  }

  /**
   * 向前导航
   */
  forward(): boolean {
    if (this.canGoForward()) {
      this.stack.currentIndex++;
      this.notifyChange();
      return true;
    }
    return false;
  }

  /**
   * 检查是否可以后退
   */
  canGoBack(): boolean {
    return this.stack.currentIndex > 0;
  }

  /**
   * 检查是否可以前进
   */
  canGoForward(): boolean {
    return this.stack.currentIndex < this.stack.items.length - 1;
  }

  /**
   * 获取完整的栈
   */
  getStack(): NavigationStack {
    return { ...this.stack };
  }

  /**
   * 清空栈
   */
  clear(): void {
    this.stack.items = [];
    this.stack.currentIndex = -1;
    this.notifyChange();
  }

  /**
   * 替换当前项
   */
  replaceCurrent(item: HistoryItem): void {
    if (this.stack.currentIndex >= 0 && this.stack.currentIndex < this.stack.items.length) {
      this.stack.items[this.stack.currentIndex] = item;
      this.notifyChange();
    }
  }

  /**
   * 获取指定范围内的历史记录
   */
  getItems(start: number = 0, end?: number): HistoryItem[] {
    return this.stack.items.slice(start, end);
  }

  /**
   * 查找指定URL的历史记录
   */
  findByUrl(url: string): HistoryItem[] {
    return this.stack.items.filter(item => item.url === url);
  }

  /**
   * 查找指定类型的历史记录
   */
  findByType(type: 'main' | 'iframe'): HistoryItem[] {
    return this.stack.items.filter(item => item.type === type);
  }

  /**
   * 获取最近访问的N个页面
   */
  getRecentItems(count: number = 10): HistoryItem[] {
    return this.stack.items.slice(-count);
  }

  private notifyChange(): void {
    this.onChange?.(this.getStack());
  }
}