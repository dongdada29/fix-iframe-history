/**
 * 要注入到 iframe 中的历史管理脚本
 * 这个脚本会在 iframe 中运行，监控导航事件并与主页面通信
 */

export const IFRAME_HISTORY_SCRIPT = `
(function() {
  'use strict';

  // 检查是否已经初始化
  if (window.__iframeHistoryManagerInitialized) {
    return;
  }
  window.__iframeHistoryManagerInitialized = true;

  // 历史管理器
  class IframeHistoryManager {
    constructor() {
      this.currentUrl = window.location.href;
      this.currentTitle = document.title;
      this.historyItems = [];
      this.currentIndex = -1;
      this.isListening = false;

      this.init();
    }

    init() {
      // 记录初始状态
      this.addHistoryItem(this.currentUrl, this.currentTitle);

      // 开始监听
      this.startListening();

      // 通知主页面 iframe 已准备就绪
      this.notifyParent('IFRAME_READY', {
        url: this.currentUrl,
        title: this.currentTitle,
        timestamp: Date.now()
      });

      console.log('Iframe History Manager initialized');
    }

    startListening() {
      if (this.isListening) return;
      this.isListening = true;

      // 监听 popstate 事件
      window.addEventListener('popstate', this.handlePopState.bind(this));

      // 拦截 History API
      this.interceptHistoryAPI();

      // 监听页面标题变化
      this.observeTitleChanges();

      // 监听 hash 变化
      window.addEventListener('hashchange', this.handleHashChange.bind(this));
    }

    handlePopState(event) {
      setTimeout(() => {
        const newUrl = window.location.href;
        const newTitle = document.title;

        if (newUrl !== this.currentUrl) {
          this.currentUrl = newUrl;
          this.currentTitle = newTitle;
          this.addHistoryItem(newUrl, newTitle);

          this.notifyParent('HISTORY_UPDATE', {
            url: newUrl,
            title: newTitle,
            type: 'popstate',
            timestamp: Date.now()
          });
        }
      }, 0);
    }

    handleHashChange() {
      const newUrl = window.location.href;
      const newTitle = document.title;

      if (newUrl !== this.currentUrl) {
        this.currentUrl = newUrl;
        this.currentTitle = newTitle;
        this.addHistoryItem(newUrl, newTitle);

        this.notifyParent('HISTORY_UPDATE', {
          url: newUrl,
          title: newTitle,
          type: 'hashchange',
          timestamp: Date.now()
        });
      }
    }

    interceptHistoryAPI() {
      const self = this;

      // 拦截 pushState
      const originalPushState = history.pushState;
      history.pushState = function(state, title, url) {
        const result = originalPushState.apply(this, arguments);

        setTimeout(() => {
          const newUrl = url ? new URL(url, window.location.href).href : window.location.href;
          const newTitle = title || document.title;

          self.currentUrl = newUrl;
          self.currentTitle = newTitle;
          self.addHistoryItem(newUrl, newTitle);

          self.notifyParent('HISTORY_UPDATE', {
            url: newUrl,
            title: newTitle,
            type: 'pushState',
            state: state,
            timestamp: Date.now()
          });
        }, 0);

        return result;
      };

      // 拦截 replaceState
      const originalReplaceState = history.replaceState;
      history.replaceState = function(state, title, url) {
        const result = originalReplaceState.apply(this, arguments);

        setTimeout(() => {
          const newUrl = url ? new URL(url, window.location.href).href : window.location.href;
          const newTitle = title || document.title;

          self.currentUrl = newUrl;
          self.currentTitle = newTitle;

          // 替换当前历史项
          if (self.historyItems.length > 0 && self.currentIndex >= 0) {
            self.historyItems[self.currentIndex] = {
              url: newUrl,
              title: newTitle,
              timestamp: Date.now()
            };
          }

          self.notifyParent('HISTORY_UPDATE', {
            url: newUrl,
            title: newTitle,
            type: 'replaceState',
            state: state,
            timestamp: Date.now()
          });
        }, 0);

        return result;
      };
    }

    observeTitleChanges() {
      // 监听标题变化
      let titleObserver;
      if (typeof MutationObserver !== 'undefined') {
        titleObserver = new MutationObserver(function(mutations) {
          mutations.forEach(function(mutation) {
            if (mutation.type === 'childList' && mutation.target === document.head) {
              const titleElement = document.querySelector('title');
              if (titleElement && titleElement.textContent !== this.currentTitle) {
                this.currentTitle = titleElement.textContent;
                this.notifyParent('TITLE_CHANGE', {
                  title: this.currentTitle,
                  timestamp: Date.now()
                });
              }
            }
          }.bind(this));
        }.bind(this));

        titleObserver.observe(document.head, {
          childList: true,
          subtree: true
        });
      }

      // 监听 DOM 中的链接点击
      document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href && !link.target && !link.hasAttribute('download')) {
          setTimeout(() => {
            const newUrl = window.location.href;
            const newTitle = document.title;

            if (newUrl !== this.currentUrl) {
              this.currentUrl = newUrl;
              this.currentTitle = newTitle;
              this.addHistoryItem(newUrl, newTitle);

              this.notifyParent('HISTORY_UPDATE', {
                url: newUrl,
                title: newTitle,
                type: 'navigation',
                timestamp: Date.now()
              });
            }
          }, 100);
        }
      }.bind(this));
    }

    addHistoryItem(url, title) {
      // 如果当前不在最新位置，删除当前位置之后的所有项
      if (this.currentIndex < this.historyItems.length - 1) {
        this.historyItems = this.historyItems.slice(0, this.currentIndex + 1);
      }

      // 添加新项
      this.historyItems.push({
        url: url,
        title: title,
        timestamp: Date.now()
      });

      this.currentIndex = this.historyItems.length - 1;

      // 限制历史记录数量
      if (this.historyItems.length > 50) {
        this.historyItems.shift();
        this.currentIndex--;
      }

      console.log('History item added:', { url, title, index: this.currentIndex });
    }

    notifyParent(type, data) {
      try {
        window.parent.postMessage({
          type: type,
          payload: data,
          iframeId: window.name,
          timestamp: Date.now()
        }, '*');
      } catch (error) {
        console.warn('Failed to notify parent:', error);
      }
    }

    // 导航方法
    back() {
      if (this.canGoBack()) {
        window.history.back();
        return true;
      }
      return false;
    }

    forward() {
      if (this.canGoForward()) {
        window.history.forward();
        return true;
      }
      return false;
    }

    canGoBack() {
      return this.currentIndex > 0;
    }

    canGoForward() {
      return this.currentIndex < this.historyItems.length - 1;
    }

    getHistoryItems() {
      return [...this.historyItems];
    }

    getCurrentIndex() {
      return this.currentIndex;
    }

    // 处理来自主页面的消息
    handleParentMessage(event) {
      if (event.data.type === 'IFRAME_NAVIGATION') {
        const action = event.data.payload?.action;

        switch (action) {
          case 'back':
            this.back();
            break;
          case 'forward':
            this.forward();
            break;
          case 'reload':
            window.location.reload();
            break;
        }
      }
    }
  }

  // 创建历史管理器实例
  const historyManager = new IframeHistoryManager();

  // 监听来自主页面的消息
  window.addEventListener('message', function(event) {
    historyManager.handleParentMessage(event);
  });

  // 将历史管理器暴露到全局，方便调试
  window.__iframeHistoryManager = historyManager;

  // 页面卸载时清理
  window.addEventListener('beforeunload', function() {
    historyManager.notifyParent('IFRAME_UNLOAD', {
      url: window.location.href,
      title: document.title,
      timestamp: Date.now()
    });
  });
})();
`;

export default IFRAME_HISTORY_SCRIPT;