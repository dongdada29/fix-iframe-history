import { PostMessageData } from '@/types/history';

export interface CommunicationOptions {
  targetOrigin?: string;
  timeout?: number;
  retryCount?: number;
}

export class CrossFrameCommunication {
  private static instance: CrossFrameCommunication;
  private messageHandlers: Map<string, Set<(data: any) => void>> = new Map();
  private pendingMessages: Map<string, {
    resolve: (data: any) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }> = new Map();
  private messageId: number = 0;
  private options: Required<CommunicationOptions>;

  constructor(options: CommunicationOptions = {}) {
    this.options = {
      targetOrigin: options.targetOrigin || '*',
      timeout: options.timeout || 5000,
      retryCount: options.retryCount || 3,
    };

    if (CrossFrameCommunication.instance) {
      return CrossFrameCommunication.instance;
    }
    CrossFrameCommunication.instance = this;

    // 监听消息
    window.addEventListener('message', this.handleMessage.bind(this));
  }

  /**
   * 发送消息到指定窗口
   */
  send(targetWindow: Window, data: Omit<PostMessageData, 'timestamp'>, expectReply: boolean = false): Promise<any> {
    return new Promise((resolve, reject) => {
      const messageId = this.generateMessageId();
      const messageData: PostMessageData = {
        ...data,
        timestamp: Date.now(),
      };

      // 如果期望回复，设置超时
      if (expectReply) {
        const timeout = setTimeout(() => {
          this.pendingMessages.delete(messageId);
          reject(new Error(`Message timeout: ${messageId}`));
        }, this.options.timeout);

        this.pendingMessages.set(messageId, {
          resolve,
          reject,
          timeout,
        });
      }

      try {
        targetWindow.postMessage(messageData, this.options.targetOrigin);

        if (!expectReply) {
          resolve(undefined);
        }
      } catch (error) {
        this.pendingMessages.delete(messageId);
        reject(error);
      }
    });
  }

  /**
   * 发送消息并等待回复
   */
  async sendAndWait(targetWindow: Window, data: Omit<PostMessageData, 'timestamp'>): Promise<any> {
    return this.send(targetWindow, data, true);
  }

  /**
   * 广播消息到所有子窗口
   */
  broadcast(data: Omit<PostMessageData, 'timestamp'>): void {
    const messageData: PostMessageData = {
      ...data,
      timestamp: Date.now(),
    };

    // 广播到所有 iframe
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      try {
        iframe.contentWindow?.postMessage(messageData, this.options.targetOrigin);
      } catch (error) {
        console.warn('Failed to send message to iframe:', error);
      }
    });
  }

  /**
   * 注册消息处理器
   */
  on(type: string, handler: (data: any) => void): () => void {
    if (!this.messageHandlers.has(type)) {
      this.messageHandlers.set(type, new Set());
    }

    this.messageHandlers.get(type)!.add(handler);

    // 返回取消注册函数
    return () => {
      const handlers = this.messageHandlers.get(type);
      if (handlers) {
        handlers.delete(handler);
        if (handlers.size === 0) {
          this.messageHandlers.delete(type);
        }
      }
    };
  }

  /**
   * 发送回复消息
   */
  reply(targetWindow: Window, originalMessage: PostMessageData, responseData: any): void {
    const replyData: PostMessageData = {
      type: 'REPLY',
      payload: {
        originalType: originalMessage.type,
        originalTimestamp: originalMessage.timestamp,
        data: responseData,
      },
      timestamp: Date.now(),
    };

    try {
      targetWindow.postMessage(replyData, this.options.targetOrigin);
    } catch (error) {
      console.warn('Failed to send reply:', error);
    }
  }

  /**
   * 处理接收到的消息
   */
  private handleMessage(event: MessageEvent): void {
    const data = event.data as PostMessageData;

    // 验证消息格式
    if (!data || typeof data !== 'object' || !data.type || !data.timestamp) {
      return;
    }

    // 处理回复消息
    if (data.type === 'REPLY') {
      this.handleReply(data);
      return;
    }

    // 查找并调用对应的消息处理器
    const handlers = this.messageHandlers.get(data.type);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error('Error in message handler:', error);
        }
      });
    }

    // 如果是期望回复的消息，自动发送确认
    if (this.isExpectedMessage(data)) {
      this.reply(event.source as Window, data, { received: true });
    }
  }

  /**
   * 处理回复消息
   */
  private handleReply(data: PostMessageData): void {
    const payload = data.payload;
    if (!payload || !payload.originalTimestamp) {
      return;
    }

    // 查找对应的等待消息
    const messageId = `${payload.originalType}_${payload.originalTimestamp}`;
    const pendingMessage = this.pendingMessages.get(messageId);

    if (pendingMessage) {
      clearTimeout(pendingMessage.timeout);
      this.pendingMessages.delete(messageId);
      pendingMessage.resolve(payload.data);
    }
  }

  /**
   * 检查是否是期望回复的消息
   */
  private isExpectedMessage(data: PostMessageData): boolean {
    // 这里可以根据业务逻辑判断哪些消息需要回复
    const expectedTypes = ['NAVIGATION', 'HISTORY_UPDATE', 'IFRAME_READY'];
    return expectedTypes.includes(data.type);
  }

  /**
   * 生成消息ID
   */
  private generateMessageId(): string {
    return `${++this.messageId}_${Date.now()}`;
  }

  /**
   * 检查来源是否可信
   */
  private isTrustedOrigin(origin: string): boolean {
    // 这里可以实现来源验证逻辑
    // 例如检查是否在白名单中
    const trustedOrigins = [
      window.location.origin,
      // 添加其他可信的来源
    ];

    return trustedOrigins.includes(origin);
  }

  /**
   * 设置目标来源
   */
  setTargetOrigin(origin: string): void {
    this.options.targetOrigin = origin;
  }

  /**
   * 设置超时时间
   */
  setTimeout(timeout: number): void {
    this.options.timeout = timeout;
  }

  /**
   * 清理资源
   */
  destroy(): void {
    // 清理等待中的消息
    this.pendingMessages.forEach(({ timeout }) => {
      clearTimeout(timeout);
    });
    this.pendingMessages.clear();

    // 清理消息处理器
    this.messageHandlers.clear();

    // 移除事件监听器
    window.removeEventListener('message', this.handleMessage.bind(this));
  }
}

/**
 * 创建跨框架通信实例
 */
export function createCrossFrameCommunication(options?: CommunicationOptions): CrossFrameCommunication {
  return new CrossFrameCommunication(options);
}

/**
 * 检查是否在 iframe 中
 */
export function isInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

/**
 * 获取父窗口引用
 */
export function getParentWindow(): Window | null {
  try {
    if (isInIframe()) {
      return window.parent;
    }
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * 向父窗口发送消息
 */
export function sendMessageToParent(data: Omit<PostMessageData, 'timestamp'>, options?: CommunicationOptions): Promise<any> {
  const parentWindow = getParentWindow();
  if (!parentWindow) {
    return Promise.reject(new Error('Not in iframe or parent window not accessible'));
  }

  const communication = new CrossFrameCommunication(options);
  return communication.send(parentWindow, data);
}

/**
 * 向所有子窗口广播消息
 */
export function broadcastToChildren(data: Omit<PostMessageData, 'timestamp'>, options?: CommunicationOptions): void {
  const communication = new CrossFrameCommunication(options);
  communication.broadcast(data);
}