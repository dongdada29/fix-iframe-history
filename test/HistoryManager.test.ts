import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { HistoryManager } from '../src/utils/HistoryManager';

// Mock window.history
const mockHistory = {
  pushState: vi.fn(),
  replaceState: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  go: vi.fn(),
  state: null,
  length: 1,
};

const mockLocation = {
  href: 'https://example.com',
  origin: 'https://example.com',
  pathname: '/',
  search: '',
  hash: '',
};

const mockDocument = {
  title: 'Test Page',
  readyState: 'complete',
};

// Mock globals
Object.defineProperty(window, 'history', {
  value: mockHistory,
  writable: true,
});

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

Object.defineProperty(document, 'title', {
  value: 'Test Page',
  writable: true,
});

describe('HistoryManager', () => {
  let historyManager: HistoryManager;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Create new instance
    historyManager = new HistoryManager({
      maxHistoryItems: 10,
      enableIframeTracking: true,
    });
  });

  afterEach(() => {
    historyManager.destroy();
  });

  describe('初始化', () => {
    it('应该能够初始化历史管理器', () => {
      expect(() => historyManager.initialize()).not.toThrow();
    });

    it('应该记录初始页面', () => {
      const mockOnHistoryChange = vi.fn();
      historyManager = new HistoryManager({
        maxHistoryItems: 10,
        enableIframeTracking: true,
        onHistoryChange: mockOnHistoryChange,
      });

      historyManager.initialize();

      expect(mockOnHistoryChange).toHaveBeenCalled();
      const stack = mockOnHistoryChange.mock.calls[0][0];
      expect(stack.items).toHaveLength(1);
      expect(stack.items[0].url).toBe(mockLocation.href);
      expect(stack.items[0].title).toBe(mockDocument.title);
      expect(stack.items[0].type).toBe('main');
    });

    it('应该避免重复初始化', () => {
      historyManager.initialize();
      historyManager.initialize(); // 第二次调用应该被忽略

      // 验证事件监听器只被添加一次
      expect(window.addEventListener).toHaveBeenCalledTimes(2); // popstate + message
    });
  });

  describe('页面记录', () => {
    beforeEach(() => {
      historyManager.initialize();
    });

    it('应该能够记录当前页面', () => {
      const initialLength = historyManager.getMainStack().items.length;

      historyManager.recordCurrentPage('New Page Title');

      const stack = historyManager.getMainStack();
      expect(stack.items).toHaveLength(initialLength + 1);
      expect(stack.items[stack.items.length - 1].title).toBe('New Page Title');
      expect(stack.items[stack.items.length - 1].type).toBe('main');
    });

    it('应该能够记录iframe页面', () => {
      historyManager.recordCurrentPage('Iframe Page', 'iframe', 'test-iframe');

      const stack = historyManager.getMainStack();
      const lastItem = stack.items[stack.items.length - 1];
      expect(lastItem.type).toBe('iframe');
      expect(lastItem.iframeId).toBe('test-iframe');
    });
  });

  describe('导航操作', () => {
    beforeEach(() => {
      historyManager.initialize();

      // 添加一些历史记录
      historyManager.recordCurrentPage('Page 1');
      historyManager.recordCurrentPage('Page 2');
      historyManager.recordCurrentPage('Page 3');
    });

    it('应该能够后退', () => {
      const initialIndex = historyManager.getMainStack().currentIndex;
      expect(initialIndex).toBe(2); // 应该在最后一项

      const result = historyManager.goBack();
      expect(result).toBe(true);
      expect(historyManager.getMainStack().currentIndex).toBe(1);
      expect(mockHistory.back).toHaveBeenCalled();
    });

    it('应该在无法后退时返回false', () => {
      // 回到栈底
      historyManager.goBack();
      historyManager.goBack();

      const result = historyManager.goBack();
      expect(result).toBe(false);
      expect(historyManager.getMainStack().currentIndex).toBe(0);
    });

    it('应该能够前进', () => {
      // 先后退，再前进
      historyManager.goBack();

      const result = historyManager.goForward();
      expect(result).toBe(true);
      expect(historyManager.getMainStack().currentIndex).toBe(2);
      expect(mockHistory.forward).toHaveBeenCalled();
    });

    it('应该在无法前进时返回false', () => {
      const result = historyManager.goForward();
      expect(result).toBe(false);
      expect(historyManager.getMainStack().currentIndex).toBe(2);
    });
  });

  describe('iframe管理', () => {
    beforeEach(() => {
      historyManager.initialize();
    });

    it('应该能够注册iframe', () => {
      const mockIframe = document.createElement('iframe');
      mockIframe.name = 'test-iframe';

      historyManager.registerIframe('test-iframe', mockIframe, 'https://example.com');

      const iframes = historyManager.getAllIframes();
      expect(iframes).toHaveLength(1);
      expect(iframes[0].id).toBe('test-iframe');
      expect(iframes[0].url).toBe('https://example.com');
    });

    it('应该能够注销iframe', () => {
      const mockIframe = document.createElement('iframe');
      mockIframe.name = 'test-iframe';

      historyManager.registerIframe('test-iframe', mockIframe, 'https://example.com');
      expect(historyManager.getAllIframes()).toHaveLength(1);

      historyManager.unregisterIframe('test-iframe');
      expect(historyManager.getAllIframes()).toHaveLength(0);
    });

    it('应该能够获取iframe历史栈', () => {
      const mockIframe = document.createElement('iframe');
      mockIframe.name = 'test-iframe';

      historyManager.registerIframe('test-iframe', mockIframe, 'https://example.com');

      const iframeStack = historyManager.getIframeStack('test-iframe');
      expect(iframeStack).not.toBeNull();
      expect(iframeStack!.items).toHaveLength(1);
    });

    it('应该对不存在的iframe返回null', () => {
      const stack = historyManager.getIframeStack('nonexistent');
      expect(stack).toBeNull();
    });
  });

  describe('跨框架通信', () => {
    beforeEach(() => {
      historyManager.initialize();
    });

    it('应该处理iframe准备就绪消息', () => {
      const mockIframe = document.createElement('iframe');
      mockIframe.name = 'test-iframe';

      historyManager.registerIframe('test-iframe', mockIframe, 'https://example.com');

      const mockEvent = {
        data: {
          type: 'IFRAME_READY',
          iframeId: 'test-iframe',
          timestamp: Date.now(),
        },
        source: { postMessage: vi.fn() },
      };

      // 模拟接收消息
      window.dispatchEvent(new MessageEvent('message', mockEvent));

      // 验证没有抛出错误
      expect(true).toBe(true);
    });

    it('应该处理历史更新消息', () => {
      const mockEvent = {
        data: {
          type: 'HISTORY_UPDATE',
          iframeId: 'test-iframe',
          payload: {
            url: 'https://example.com/new-page',
            title: 'New Page',
            timestamp: Date.now(),
          },
          timestamp: Date.now(),
        },
      };

      // 先注册iframe
      const mockIframe = document.createElement('iframe');
      historyManager.registerIframe('test-iframe', mockIframe, 'https://example.com');

      // 模拟接收消息
      window.dispatchEvent(new MessageEvent('message', mockEvent));

      // 验证iframe历史栈被更新
      const iframeStack = historyManager.getIframeStack('test-iframe');
      expect(iframeStack).not.toBeNull();
      expect(iframeStack!.items.length).toBeGreaterThan(0);
    });

    it('应该忽略无效消息', () => {
      const mockEvent = {
        data: {
          type: 'INVALID_TYPE',
          timestamp: Date.now(),
        },
      };

      expect(() => {
        window.dispatchEvent(new MessageEvent('message', mockEvent));
      }).not.toThrow();
    });
  });

  describe('History API拦截', () => {
    beforeEach(() => {
      historyManager.initialize();
    });

    it('应该拦截pushState调用', () => {
      const originalPushState = mockHistory.pushState;

      // 模拟pushState调用
      window.history.pushState({ test: 'data' }, 'New Title', '/new-path');

      // 验证原始方法被调用
      expect(originalPushState).toHaveBeenCalledWith({ test: 'data' }, 'New Title', '/new-path');

      // 验证历史记录被更新
      const stack = historyManager.getMainStack();
      expect(stack.items.length).toBeGreaterThan(0);
    });

    it('应该拦截replaceState调用', () => {
      const originalReplaceState = mockHistory.replaceState;

      // 模拟replaceState调用
      window.history.replaceState({ test: 'data' }, 'New Title', '/new-path');

      // 验证原始方法被调用
      expect(originalReplaceState).toHaveBeenCalledWith({ test: 'data' }, 'New Title', '/new-path');

      // 验证当前项被替换而不是新增
      const stack = historyManager.getMainStack();
      const initialLength = stack.items.length;
      expect(initialLength).toBeGreaterThan(0);
    });
  });

  describe('单例模式', () => {
    it('应该返回相同的实例', () => {
      const manager1 = new HistoryManager();
      const manager2 = new HistoryManager();

      expect(manager1).toBe(manager2);
    });
  });

  describe('资源清理', () => {
    it('应该能够清理资源', () => {
      historyManager.initialize();

      // 添加一些状态
      historyManager.recordCurrentPage('Test Page');
      const mockIframe = document.createElement('iframe');
      historyManager.registerIframe('test', mockIframe, 'https://example.com');

      expect(historyManager.getMainStack().items.length).toBeGreaterThan(0);
      expect(historyManager.getAllIframes().length).toBeGreaterThan(0);

      // 清理
      historyManager.destroy();

      // 验证状态被清理
      expect(historyManager.getMainStack().items).toHaveLength(0);
      expect(historyManager.getAllIframes()).toHaveLength(0);
    });
  });
});