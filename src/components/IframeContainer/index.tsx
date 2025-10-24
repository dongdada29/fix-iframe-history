import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Card, Button, Space, Spin, Alert, Breadcrumb, Typography } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, ReloadOutlined, HomeOutlined } from '@ant-design/icons';
import { IframeController, IframeControllerOptions } from '@/utils/IframeController';
import { HistoryManager } from '@/utils/HistoryManager';
import { NavigationStack } from '@/types/history';
import './styles.css';

const { Title } = Typography;

export interface IframeContainerProps extends Omit<IframeControllerOptions, 'onLoad' | 'onError'> {
  showNavigation?: boolean;
  showBreadcrumb?: boolean;
  showReload?: boolean;
  height?: string | number;
  className?: string;
  style?: React.CSSProperties;
  onNavigationChange?: (stack: NavigationStack) => void;
  onUrlChange?: (url: string) => void;
}

export const IframeContainer: React.FC<IframeContainerProps> = ({
  showNavigation = true,
  showBreadcrumb = true,
  showReload = true,
  height = '600px',
  className,
  style,
  onNavigationChange,
  onUrlChange,
  ...iframeOptions
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<IframeController | null>(null);
  const historyManagerRef = useRef<HistoryManager | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Event | null>(null);
  const [navigationStack, setNavigationStack] = useState<NavigationStack | null>(null);
  const [currentUrl, setCurrentUrl] = useState<string>(iframeOptions.url);

  // 初始化历史管理器
  useEffect(() => {
    historyManagerRef.current = new HistoryManager({
      maxHistoryItems: 50,
      enableIframeTracking: true,
      onHistoryChange: (stack) => {
        setNavigationStack(stack);
        onNavigationChange?.(stack);
      },
    });
    historyManagerRef.current.initialize();

    return () => {
      historyManagerRef.current?.destroy();
    };
  }, [onNavigationChange]);

  // 初始化 iframe 控制器
  useEffect(() => {
    if (!containerRef.current || !historyManagerRef.current) return;

    const controller = new IframeController({
      ...iframeOptions,
      onLoad: (iframe) => {
        setIsLoading(false);
        setError(null);
        onUrlChange?.(iframeOptions.url);
      },
      onError: (error) => {
        setIsLoading(false);
        setError(error);
      },
    });

    controllerRef.current = controller;
    controller.render(containerRef.current);
    setIsLoading(true);

    return () => {
      controller.destroy();
    };
  }, [iframeOptions.id, iframeOptions.url, onUrlChange]);

  // 处理导航操作
  const handleBack = useCallback(() => {
    if (controllerRef.current) {
      const canGoBack = controllerRef.current.back();
      if (!canGoBack && historyManagerRef.current) {
        // 如果 iframe 不能后退，尝试主页面后退
        historyManagerRef.current.goBack();
      }
    }
  }, []);

  const handleForward = useCallback(() => {
    if (controllerRef.current) {
      const canGoForward = controllerRef.current.forward();
      if (!canGoForward && historyManagerRef.current) {
        // 如果 iframe 不能前进，尝试主页面前进
        historyManagerRef.current.goForward();
      }
    }
  }, []);

  const handleReload = useCallback(() => {
    if (controllerRef.current) {
      setIsLoading(true);
      controllerRef.current.reload();
    }
  }, []);

  const handleHome = useCallback(() => {
    if (controllerRef.current) {
      controllerRef.current.navigate(iframeOptions.url);
      setCurrentUrl(iframeOptions.url);
    }
  }, [iframeOptions.url]);

  // 更新当前URL
  useEffect(() => {
    if (controllerRef.current) {
      const interval = setInterval(() => {
        try {
          const url = controllerRef.current?.getCurrentUrl();
          if (url && url !== currentUrl) {
            setCurrentUrl(url);
            onUrlChange?.(url);
          }
        } catch (error) {
          // 跨域情况下忽略错误
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [currentUrl, onUrlChange]);

  // 生成面包屑
  const generateBreadcrumb = () => {
    if (!navigationStack || !showBreadcrumb) return null;

    const items = navigationStack.items.slice(0, navigationStack.currentIndex + 1);

    return (
      <Breadcrumb className="iframe-breadcrumb">
        <Breadcrumb.Item>
          <HomeOutlined onClick={handleHome} style={{ cursor: 'pointer' }} />
        </Breadcrumb.Item>
        {items.map((item, index) => (
          <Breadcrumb.Item key={item.id}>
            <span
              className="breadcrumb-item"
              onClick={() => {
                if (controllerRef.current) {
                  // 这里可以实现跳转到指定历史记录
                }
              }}
            >
              {item.title || '未知页面'}
            </span>
          </Breadcrumb.Item>
        ))}
      </Breadcrumb>
    );
  };

  // 渲染导航栏
  const renderNavigation = () => {
    if (!showNavigation) return null;

    const canGoBack = controllerRef.current?.canGoBack() || false;
    const canGoForward = controllerRef.current?.canGoForward() || false;

    return (
      <div className="iframe-navigation">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            disabled={!canGoBack}
            onClick={handleBack}
            title="后退"
          />
          <Button
            icon={<ArrowRightOutlined />}
            disabled={!canGoForward}
            onClick={handleForward}
            title="前进"
          />
          {showReload && (
            <Button
              icon={<ReloadOutlined />}
              onClick={handleReload}
              title="刷新"
            />
          )}
        </Space>
        <div className="iframe-url">
          <Typography.Text ellipsis style={{ maxWidth: '300px' }}>
            {currentUrl}
          </Typography.Text>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`iframe-container ${className || ''}`}
      style={{ height, ...style }}
    >
      <Card
        title={
          <div className="iframe-header">
            <Title level={5} style={{ margin: 0 }}>
              {iframeOptions.title}
            </Title>
          </div>
        }
        extra={renderNavigation()}
        className="iframe-card"
      >
        {generateBreadcrumb()}

        <div className="iframe-content">
          {isLoading && (
            <div className="loading-container">
              <Spin size="large" tip="页面加载中..." />
            </div>
          )}

          {error && (
            <Alert
              message="加载失败"
              description="页面加载失败，请检查网络连接或稍后重试。"
              type="error"
              showIcon
              action={
                <Button size="small" onClick={handleReload}>
                  重试
                </Button>
              }
            />
          )}

          <div
            ref={containerRef}
            className="iframe-wrapper"
            style={{
              display: isLoading || error ? 'none' : 'block',
              height: '100%'
            }}
          />
        </div>
      </Card>
    </div>
  );
};

export default IframeContainer;