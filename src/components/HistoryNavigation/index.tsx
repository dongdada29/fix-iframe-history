import React, { useState, useEffect } from 'react';
import { Card, List, Button, Space, Typography, Tag, Tooltip, Popover } from 'antd';
import {
  HistoryOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  LinkOutlined
} from '@ant-design/icons';
import { HistoryManager } from '@/utils/HistoryManager';
import { HistoryItem, NavigationStack } from '@/types/history';
import './styles.css';

const { Title, Text } = Typography;

export interface HistoryNavigationProps {
  className?: string;
  style?: React.CSSProperties;
  maxItems?: number;
  showType?: boolean;
  showTime?: boolean;
  onItemClick?: (item: HistoryItem) => void;
  onClear?: () => void;
}

export const HistoryNavigation: React.FC<HistoryNavigationProps> = ({
  className,
  style,
  maxItems = 20,
  showType = true,
  showTime = true,
  onItemClick,
  onClear,
}) => {
  const [historyManager] = useState(() => new HistoryManager());
  const [mainStack, setMainStack] = useState<NavigationStack | null>(null);
  const [currentItem, setCurrentItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    historyManager.initialize();
    setMainStack(historyManager.getMainStack());
    setCurrentItem(historyManager.getMainStack().items[historyManager.getMainStack().currentIndex] || null);

    return () => {
      historyManager.destroy();
    };
  }, [historyManager]);

  const handleBack = () => {
    if (historyManager.goBack()) {
      setMainStack(historyManager.getMainStack());
      setCurrentItem(historyManager.getMainStack().items[historyManager.getMainStack().currentIndex] || null);
    }
  };

  const handleForward = () => {
    if (historyManager.goForward()) {
      setMainStack(historyManager.getMainStack());
      setCurrentItem(historyManager.getMainStack().items[historyManager.getMainStack().currentIndex] || null);
    }
  };

  const handleItemClick = (item: HistoryItem) => {
    onItemClick?.(item);
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeIcon = (type: 'main' | 'iframe') => {
    return type === 'main' ? <GlobalOutlined /> : <LinkOutlined />;
  };

  const getTypeColor = (type: 'main' | 'iframe') => {
    return type === 'main' ? 'blue' : 'green';
  };

  const renderHistoryItem = (item: HistoryItem, index: number) => {
    const isCurrent = currentItem?.id === item.id;
    const canNavigate = Math.abs(index - (mainStack?.currentIndex || 0)) <= 1;

    return (
      <List.Item
        key={item.id}
        className={`history-item ${isCurrent ? 'current' : ''} ${canNavigate ? 'navigable' : ''}`}
        onClick={() => canNavigate && handleItemClick(item)}
        actions={showTime && [
          <Tooltip key="time" title={new Date(item.timestamp).toLocaleString()}>
            <Text type="secondary" className="time-text">
              {formatTime(item.timestamp)}
            </Text>
          </Tooltip>
        ]}
      >
        <List.Item.Meta
          avatar={
            <div className="item-avatar">
              {showType && (
                <Tag color={getTypeColor(item.type)} icon={getTypeIcon(item.type)}>
                  {item.type === 'main' ? '主页面' : 'Iframe'}
                </Tag>
              )}
            </div>
          }
          title={
            <div className="item-title">
              <Text strong={isCurrent} ellipsis style={{ maxWidth: '300px' }}>
                {item.title}
              </Text>
              {isCurrent && (
                <Tag color="processing" size="small">
                  当前
                </Tag>
              )}
            </div>
          }
          description={
            <Text type="secondary" ellipsis style={{ maxWidth: '400px' }}>
              {item.url}
            </Text>
          }
        />
      </List.Item>
    );
  };

  const renderNavigationControls = () => {
    const canGoBack = mainStack?.canGoBack || false;
    const canGoForward = mainStack?.canGoForward || false;

    return (
      <div className="navigation-controls">
        <Space>
          <Tooltip title="后退">
            <Button
              icon={<ArrowLeftOutlined />}
              disabled={!canGoBack}
              onClick={handleBack}
            />
          </Tooltip>
          <Tooltip title="前进">
            <Button
              icon={<ArrowRightOutlined />}
              disabled={!canGoForward}
              onClick={handleForward}
            />
          </Tooltip>
          <Tooltip title={`历史记录 (${mainStack?.items.length || 0} 项)`}>
            <Button icon={<HistoryOutlined />} disabled />
          </Tooltip>
        </Space>
      </div>
    );
  };

  const renderStatistics = () => {
    if (!mainStack) return null;

    const mainCount = mainStack.items.filter(item => item.type === 'main').length;
    const iframeCount = mainStack.items.filter(item => item.type === 'iframe').length;

    return (
      <div className="history-statistics">
        <Space split={<span>|</span>}>
          <Text>总计: {mainStack.items.length}</Text>
          <Text>主页面: {mainCount}</Text>
          <Text>Iframe: {iframeCount}</Text>
        </Space>
      </div>
    );
  };

  const historyItems = mainStack?.items.slice(-maxItems) || [];

  return (
    <div className={`history-navigation ${className || ''}`} style={style}>
      <Card
        title={
          <div className="card-header">
            <Title level={5} style={{ margin: 0 }}>
              <HistoryOutlined /> 历史记录
            </Title>
            {renderNavigationControls()}
          </div>
        }
        size="small"
        className="history-card"
      >
        {renderStatistics()}

        {historyItems.length === 0 ? (
          <div className="empty-history">
            <ClockCircleOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
            <Text type="secondary">暂无历史记录</Text>
          </div>
        ) : (
          <List
            size="small"
            dataSource={historyItems}
            renderItem={renderHistoryItem}
            className="history-list"
          />
        )}

        {historyItems.length > 0 && onClear && (
          <div className="history-actions">
            <Button size="small" onClick={onClear}>
              清空历史记录
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default HistoryNavigation;