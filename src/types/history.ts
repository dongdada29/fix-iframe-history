export interface HistoryItem {
  id: string;
  url: string;
  title: string;
  timestamp: number;
  type: 'main' | 'iframe';
  iframeId?: string;
  state?: any;
}

export interface NavigationStack {
  items: HistoryItem[];
  currentIndex: number;
  maxItems: number;
}

export interface IframeInfo {
  id: string;
  url: string;
  title: string;
  iframe: HTMLIFrameElement;
  stack: NavigationStack;
}

export interface HistoryManagerOptions {
  maxHistoryItems?: number;
  enableIframeTracking?: boolean;
  onHistoryChange?: (stack: NavigationStack) => void;
}

export interface PostMessageData {
  type: 'NAVIGATION' | 'HISTORY_UPDATE' | 'IFRAME_READY' | 'IFRAME_NAVIGATE';
  payload: any;
  iframeId?: string;
  timestamp: number;
}