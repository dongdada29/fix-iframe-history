import React, { useState, useEffect } from 'react';
import { Card, Button, Space, List, Typography, Tag, Tooltip, Dropdown, Menu } from 'antd';
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  HistoryOutlined,
  MoreOutlined,
  ReloadOutlined,
  HomeOutlined,
  LinkOutlined
} from '@ant-design/icons';
import { HistoryManager } from '@/utils/HistoryManager';
import { NavigationStack, HistoryItem } from '@/types/history';
import './styles.css';

const { Text } = Typography;

export interface IframeNavigationProps {
  iframeId: string;
  className?: string;
  style?: React.CSSProperties;
  showHomeButton?: boolean;
  showReloadButton?: boolean;
  showHistoryDropdown?: boolean;
  showCurrentTitle?: boolean;
  onNavigate?: (direction: 'back' | 'forward' | 'home' | 'reload') => void;
  onHistoryItemClick?: (item: HistoryItem) => void;
}

export const IframeNavigation: React.FC<IframeNavigationProps> = ({
  iframeId,
  className,
  style,
  showHomeButton = true,
  showReloadButton = true,
  showHistoryDropdown = true,
  showCurrentTitle = true,
  onNavigate,
  onHistoryItemClick,
}) => {
  const [historyManager] = useState(() => new HistoryManager());
  const [iframeStack, setIframeStack] = useState<NavigationStack | null>(null);
  const [currentItem, setCurrentItem] = useState<HistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    historyManager.initialize();

    // 获取初始状态
    const updateStack = () => {
      const stack = historyManager.getIframeStack(iframeId);
      setIframeStack(stack);
      if (stack && stack.items.length > 0) {
        setCurrentItem(stack.items[stack.currentIndex] || null);
      }
    };

    updateStack();

    // 定期更新状态
    const interval = setInterval(updateStack, 1000);

    return () => {
      clearInterval(interval);
      historyManager.destroy();
    };
  }, [historyManager, iframeId]);

  const handleBack = () => {
    setIsLoading(true);
    onNavigate?.('back');

    setTimeout(() => {
      const stack = historyManager.getIframeStack(iframeId);
      if (stack && stack.currentIndex > 0) {
        // 这里应该通过跨框架通信通知 iframe 后退
        notifyIframe('back');
      }
      setIsLoading(false);
    }, 100);
  };

  const handleForward = () => {
    setIsLoading(true);
    onNavigate?.('forward');

    setTimeout(() => {
      const stack = historyManager.getIframeStack(iframeId);
      if (stack && stack.currentIndex < stack.items.length - 1) {
        // 这里应该通过跨框架通信通知 iframe 前进
        notifyIframe('forward');
      }
      setIsLoading(false);
    }, 100);
  };

  const handleHome = () => {
    setIsLoading(true);
    onNavigate?.('home');
    setIsLoading(false);
  };

  const handleReload = () => {
    setIsLoading(true);
    onNavigate?.('reload');

    setTimeout(() => {
      notifyIframe('reload');
      setIsLoading(false);
    }, 100);
  };

  const notifyIframe = (action: 'back' | 'forward' | 'reload') => {
    // 通过 postMessage 通知 iframe 执行导航操作
    const iframes = document.querySelectorAll(`iframe[name="${iframeId}"]`);
    iframes.forEach(iframe => {
      try {
        iframe.contentWindow?.postMessage({
          type: 'IFRAME_NAVIGATION',
          payload: { action },
          iframeId,
          timestamp: Date.now(),
        }, '*');
      } catch (error) {
        console.warn('Failed to communicate with iframe:', error);
      }
    });
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setIsLoading(true);
    onHistoryItemClick?.(item);

    // 这里应该实现跳转到指定历史记录的逻辑
    setTimeout(() => {
      setIsLoading(false);
    }, 200);
  };

  const generateHistoryMenu = () => {
    if (!showHistoryDropdown || !iframeStack) return null;

    const items = iframeStack.items.map((item, index) => ({
      key: item.id,
      label: (
        <div className="history-menu-item">
          <Space>
            <Text ellipsis style={{ maxWidth: '200px' }}>{item.title}</Text>
            {index === iframeStack.currentIndex && (
              <Tag color="blue" size="small">当前</Tag>
            )}
          </Space>
        </div>
      ),
      onClick: () => handleHistoryItemClick(item),
    }));

    return (
      <Dropdown
        menu={{ items }}
        trigger={['click']}
        placement="bottomRight"
      >
        <Button icon={<MoreOutlined />} title="历史记录" />
      </Dropdown>
    );
  };

  const canGoBack = iframeStack ? iframeStack.currentIndex > 0 : false;
  const canGoForward = iframeStack ? iframeStack.currentIndex < iframeStack.items.length - 1 : false;

  return (
    <div className={`iframe-navigation ${className || ''}`} style={style}>
      <Card size="small" className="navigation-card">
        <div className="navigation-content">
          <Space>
            {/* 导航按钮组 */}
            <Space>
              <Tooltip title="后退">
                <Button
                  icon={<ArrowLeftOutlined />}
                  disabled={!canGoBack || isLoading}
                  onClick={handleBack}
                  size="small"
                />
              </Tooltip>
              <Tooltip title="前进">
                <Button
                  icon={<ArrowRightOutlined />}
                  disabled={!canGoForward || isLoading}
                  onClick={handleForward}
                  size="small"
                />
              </Tooltip>
              {showHomeButton && (
                <Tooltip title="首页">
                  <Button
                    icon={<HomeOutlined />}
                    disabled={isLoading}
                    onClick={handleHome}
                    size="small"
                  />
                </Tooltip>
              )}
              {showReloadButton && (
                <Tooltip title="刷新">
                  <Button
                    icon={<ReloadOutlined />}
                    disabled={isLoading}
                    onClick={handleReload}
                    size="small"
                  />
                </Tooltip>
              )}
            </Space>

            {/* 当前页面标题 */}
            {showCurrentTitle && currentItem && (
              <div className="current-page-info">
                <Space>
                  <LinkOutlined />
                  <Text ellipsis style={{ maxWidth: '300px' }}>
                    {currentItem.title}
                  </Text>
                </Space>
              </div>
            )}

            {/* 历史记录下拉菜单 */}
            {generateHistoryMenu()}

            {/* 历史统计 */}
            {iframeStack && (
              <Tooltip title={`历史记录: ${iframeStack.currentIndex + 1}/${iframeStack.items.length}`}>
                <Button icon={<HistoryOutlined />} size="small" disabled>
                  {iframeStack.items.length}
                </Button>
              </Tooltip>
            )}
          </Space>

          {/* 加载状态 */}
          {isLoading && (
            <div className="loading-indicator">
              <Text type="secondary">导航中...</Text>
            </div>
          )}
        </div>

        {/* 历史记录摘要 */}
        {iframeStack && iframeStack.items.length > 1 && (
          <div className="history-summary">
            <div className="history-breadcrumb">
              {iframeStack.items.slice(0, iframeStack.currentIndex + 1).map((item, index) => (
                <span key={item.id} className="breadcrumb-item">
                  {index === iframeStack.currentIndex ? (
                    <Text strong>{item.title}</Text>
                  ) : (
                    <Text type="secondary">{item.title}</Text>
                  )}
                  {index < iframeStack.currentIndex && <span className="separator">›</span>}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default IframeNavigation;