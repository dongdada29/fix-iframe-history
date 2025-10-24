import { useEffect, useState, useCallback, useRef } from 'react';
import { HistoryManager } from '@/utils/HistoryManager';
import { NavigationStack, HistoryItem } from '@/types/history';
import { getGlobalHistoryManager, getInitGlobalHistoryManager } from '@/app';

export interface UseHistoryManagerOptions {
  maxHistoryItems?: number;
  enableIframeTracking?: boolean;
  autoInitialize?: boolean;
}

export interface UseHistoryManagerOptions {
  maxHistoryItems?: number;
  enableIframeTracking?: boolean;
  autoInitialize?: boolean;
}

export interface UseHistoryManagerReturn {
  historyManager: HistoryManager | null;
  mainStack: NavigationStack | null;
  current: HistoryItem | null;
  canGoBack: boolean;
  canGoForward: boolean;
  isLoading: boolean;
  error: Error | null;

  // 操作方法
  initialize: () => void;
  goBack: () => boolean;
  goForward: () => boolean;
  recordCurrentPage: (
    title?: string,
    type?: 'main' | 'iframe',
    iframeId?: string
  ) => void;
  clearHistory: () => void;

  // iframe 相关方法
  registerIframe: (id: string, iframe: HTMLIFrameElement, url: string) => void;
  unregisterIframe: (id: string) => void;
  getIframeStack: (id: string) => NavigationStack | null;
  getAllIframes: () => any[];
}

export const useHistoryManager = (
  options: UseHistoryManagerOptions = {}
): UseHistoryManagerReturn => {
  const {
    maxHistoryItems = 50,
    enableIframeTracking = true,
    autoInitialize = true,
  } = options;

  const historyManagerRef = useRef<HistoryManager | null>(null);
  const [mainStack, setMainStack] = useState<NavigationStack | null>(null);
  const [current, setCurrent] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // 计算导航状态
  const canGoBack = mainStack ? mainStack.currentIndex > 0 : false;
  const canGoForward = mainStack
    ? mainStack.currentIndex < mainStack.items.length - 1
    : false;

  // 初始化历史管理器 - 使用全局实例
  const initialize = useCallback(() => {
    if (historyManagerRef.current) return;

    try {
      setIsLoading(true);
      setError(null);

      // 获取或初始化全局历史管理器
      let manager = getGlobalHistoryManager();
      if (!manager) {
        const initFn = getInitGlobalHistoryManager();
        manager = initFn();
      }

      // 设置历史变化监听
      const originalOnHistoryChange = manager['options'].onHistoryChange;
      manager['options'].onHistoryChange = stack => {
        setMainStack(stack);
        const currentItem = stack.items[stack.currentIndex] || null;
        setCurrent(currentItem);
        // 调用原有的监听器
        if (originalOnHistoryChange) {
          originalOnHistoryChange(stack);
        }
      };

      historyManagerRef.current = manager;

      // 获取初始状态
      setMainStack(manager.getMainStack());
      const initialCurrent =
        manager.getMainStack().items[manager.getMainStack().currentIndex] ||
        null;
      setCurrent(initialCurrent);

      setIsLoading(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err
          : new Error('Failed to initialize history manager')
      );
      setIsLoading(false);
    }
  }, [maxHistoryItems, enableIframeTracking]);

  // 后退
  const goBack = useCallback((): boolean => {
    if (!historyManagerRef.current) return false;
    return historyManagerRef.current.goBack();
  }, []);

  // 前进
  const goForward = useCallback((): boolean => {
    if (!historyManagerRef.current) return false;
    return historyManagerRef.current.goForward();
  }, []);

  // 记录当前页面
  const recordCurrentPage = useCallback(
    (title?: string, type: 'main' | 'iframe' = 'main', iframeId?: string) => {
      if (!historyManagerRef.current) return;
      historyManagerRef.current.recordCurrentPage(title, type, iframeId);
    },
    []
  );

  // 清空历史记录
  const clearHistory = useCallback(() => {
    if (!historyManagerRef.current) return;
    historyManagerRef.current.destroy();
    historyManagerRef.current = null;
    setMainStack(null);
    setCurrent(null);
  }, []);

  // 注册 iframe
  const registerIframe = useCallback(
    (id: string, iframe: HTMLIFrameElement, url: string) => {
      if (!historyManagerRef.current) return;
      historyManagerRef.current.registerIframe(id, iframe, url);
    },
    []
  );

  // 注销 iframe
  const unregisterIframe = useCallback((id: string) => {
    if (!historyManagerRef.current) return;
    historyManagerRef.current.unregisterIframe(id);
  }, []);

  // 获取 iframe 历史栈
  const getIframeStack = useCallback((id: string): NavigationStack | null => {
    if (!historyManagerRef.current) return null;
    return historyManagerRef.current.getIframeStack(id);
  }, []);

  // 获取所有 iframe
  const getAllIframes = useCallback(() => {
    if (!historyManagerRef.current) return [];
    return historyManagerRef.current.getAllIframes();
  }, []);

  // 自动初始化
  useEffect(() => {
    if (autoInitialize) {
      initialize();
    }

    return () => {
      if (historyManagerRef.current) {
        historyManagerRef.current.destroy();
      }
    };
  }, [autoInitialize, initialize]);

  return {
    historyManager: historyManagerRef.current,
    mainStack,
    current,
    canGoBack,
    canGoForward,
    isLoading,
    error,

    // 操作方法
    initialize,
    goBack,
    goForward,
    recordCurrentPage,
    clearHistory,

    // iframe 相关方法
    registerIframe,
    unregisterIframe,
    getIframeStack,
    getAllIframes,
  };
};
