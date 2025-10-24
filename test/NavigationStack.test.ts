import { describe, it, expect, beforeEach } from 'vitest';
import { NavigationStackManager } from '../src/utils/NavigationStack';
import { HistoryItem } from '../src/types/history';

describe('NavigationStackManager', () => {
  let stack: NavigationStackManager;
  let mockOnChange: vi.MockedFunction<(stack: any) => void>;

  beforeEach(() => {
    mockOnChange = vi.fn();
    stack = new NavigationStackManager(10, mockOnChange);
  });

  describe('基本操作', () => {
    it('应该能够创建空的导航栈', () => {
      const current = stack.getCurrent();
      expect(current).toBeNull();
      expect(stack.canGoBack()).toBe(false);
      expect(stack.canGoForward()).toBe(false);
    });

    it('应该能够添加历史记录项', () => {
      const item: HistoryItem = {
        id: '1',
        url: 'https://example.com',
        title: 'Test Page',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item);

      expect(stack.getCurrent()).toEqual(item);
      expect(mockOnChange).toHaveBeenCalledTimes(1);
    });

    it('应该能够后退', () => {
      const item1: HistoryItem = {
        id: '1',
        url: 'https://example.com/1',
        title: 'Page 1',
        timestamp: Date.now(),
        type: 'main'
      };

      const item2: HistoryItem = {
        id: '2',
        url: 'https://example.com/2',
        title: 'Page 2',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item1);
      stack.push(item2);

      expect(stack.getCurrent()).toEqual(item2);
      expect(stack.canGoBack()).toBe(true);

      const result = stack.back();
      expect(result).toBe(true);
      expect(stack.getCurrent()).toEqual(item1);
      expect(stack.canGoBack()).toBe(false);
    });

    it('应该能够前进', () => {
      const item1: HistoryItem = {
        id: '1',
        url: 'https://example.com/1',
        title: 'Page 1',
        timestamp: Date.now(),
        type: 'main'
      };

      const item2: HistoryItem = {
        id: '2',
        url: 'https://example.com/2',
        title: 'Page 2',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item1);
      stack.push(item2);
      stack.back();

      expect(stack.getCurrent()).toEqual(item1);
      expect(stack.canGoForward()).toBe(true);

      const result = stack.forward();
      expect(result).toBe(true);
      expect(stack.getCurrent()).toEqual(item2);
      expect(stack.canGoForward()).toBe(false);
    });
  });

  describe('边界情况', () => {
    it('应该在空栈时不能后退', () => {
      const result = stack.back();
      expect(result).toBe(false);
    });

    it('应该在空栈时不能前进', () => {
      const result = stack.forward();
      expect(result).toBe(false);
    });

    it('应该在栈顶时不能前进', () => {
      const item: HistoryItem = {
        id: '1',
        url: 'https://example.com',
        title: 'Test Page',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item);
      const result = stack.forward();
      expect(result).toBe(false);
    });

    it('应该在栈底时不能后退', () => {
      const item: HistoryItem = {
        id: '1',
        url: 'https://example.com',
        title: 'Test Page',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item);
      const result = stack.back();
      expect(result).toBe(false);
    });
  });

  describe('栈管理', () => {
    it('应该在添加新项时删除当前位置之后的所有项', () => {
      const item1: HistoryItem = {
        id: '1',
        url: 'https://example.com/1',
        title: 'Page 1',
        timestamp: Date.now(),
        type: 'main'
      };

      const item2: HistoryItem = {
        id: '2',
        url: 'https://example.com/2',
        title: 'Page 2',
        timestamp: Date.now(),
        type: 'main'
      };

      const item3: HistoryItem = {
        id: '3',
        url: 'https://example.com/3',
        title: 'Page 3',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item1);
      stack.push(item2);
      stack.back(); // 现在在 item1
      stack.push(item3); // 应该删除 item2

      expect(stack.getItems()).toHaveLength(2);
      expect(stack.getItems()[0]).toEqual(item1);
      expect(stack.getItems()[1]).toEqual(item3);
      expect(stack.getCurrent()).toEqual(item3);
    });

    it('应该限制栈的最大大小', () => {
      const smallStack = new NavigationStackManager(3, mockOnChange);

      for (let i = 1; i <= 5; i++) {
        smallStack.push({
          id: `${i}`,
          url: `https://example.com/${i}`,
          title: `Page ${i}`,
          timestamp: Date.now(),
          type: 'main'
        });
      }

      expect(smallStack.getItems()).toHaveLength(3);
      expect(smallStack.getItems()[0].id).toBe('3');
      expect(smallStack.getItems()[1].id).toBe('4');
      expect(smallStack.getItems()[2].id).toBe('5');
    });
  });

  describe('查找功能', () => {
    beforeEach(() => {
      // 添加一些测试数据
      stack.push({
        id: '1',
        url: 'https://example.com/page1',
        title: 'Main Page 1',
        timestamp: Date.now(),
        type: 'main'
      });

      stack.push({
        id: '2',
        url: 'https://example.com/iframe1',
        title: 'Iframe Page 1',
        timestamp: Date.now(),
        type: 'iframe',
        iframeId: 'iframe1'
      });

      stack.push({
        id: '3',
        url: 'https://example.com/page1',
        title: 'Main Page 1 Duplicate',
        timestamp: Date.now(),
        type: 'main'
      });
    });

    it('应该能够按URL查找历史记录', () => {
      const results = stack.findByUrl('https://example.com/page1');
      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('1');
      expect(results[1].id).toBe('3');
    });

    it('应该能够按类型查找历史记录', () => {
      const mainResults = stack.findByType('main');
      expect(mainResults).toHaveLength(2);

      const iframeResults = stack.findByType('iframe');
      expect(iframeResults).toHaveLength(1);
      expect(iframeResults[0].iframeId).toBe('iframe1');
    });

    it('应该能够获取最近访问的页面', () => {
      const recentItems = stack.getRecentItems(2);
      expect(recentItems).toHaveLength(2);
      expect(recentItems[0].id).toBe('2'); // 倒数第二个
      expect(recentItems[1].id).toBe('3'); // 最后一个
    });
  });

  describe('替换功能', () => {
    it('应该能够替换当前项', () => {
      const item1: HistoryItem = {
        id: '1',
        url: 'https://example.com/1',
        title: 'Page 1',
        timestamp: Date.now(),
        type: 'main'
      };

      const item2: HistoryItem = {
        id: '2',
        url: 'https://example.com/1-updated',
        title: 'Page 1 Updated',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.push(item1);
      stack.replaceCurrent(item2);

      expect(stack.getItems()).toHaveLength(1);
      expect(stack.getCurrent()).toEqual(item2);
    });

    it('应该在空栈时不执行替换', () => {
      const item: HistoryItem = {
        id: '1',
        url: 'https://example.com/1',
        title: 'Page 1',
        timestamp: Date.now(),
        type: 'main'
      };

      stack.replaceCurrent(item);
      expect(stack.getCurrent()).toBeNull();
    });
  });

  describe('清空功能', () => {
    it('应该能够清空栈', () => {
      stack.push({
        id: '1',
        url: 'https://example.com',
        title: 'Test Page',
        timestamp: Date.now(),
        type: 'main'
      });

      expect(stack.getCurrent()).not.toBeNull();

      stack.clear();

      expect(stack.getCurrent()).toBeNull();
      expect(stack.getItems()).toHaveLength(0);
      expect(mockOnChange).toHaveBeenCalledTimes(2); // push + clear
    });
  });
});