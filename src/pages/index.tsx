import React from 'react';
import { Layout, Typography, Card, Space, Button, Alert } from 'antd';
import { GlobalOutlined, LinkOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { useHistoryManager } from '@/hooks/useHistoryManager';
import { IframeContainer, HistoryNavigation } from '@/components';

const { Header, Content, Sider } = Layout;
const { Title, Paragraph } = Typography;

export default function HomePage() {
  const navigate = useNavigate();
  const { mainStack, canGoBack, canGoForward, goBack, goForward, recordCurrentPage } = useHistoryManager({
    autoInitialize: true,
  });

  React.useEffect(() => {
    recordCurrentPage('首页 - Iframe历史管理系统', 'main');
  }, [recordCurrentPage]);

  const handleNavigationDemo = () => {
    navigate('/demo');
    recordCurrentPage('Iframe演示页面', 'main');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
          <Title level={3} style={{ margin: 0 }}>
            <LinkOutlined /> Iframe历史管理系统
          </Title>
          <Space>
            <Button
              icon={<ArrowRightOutlined />}
              onClick={handleNavigationDemo}
              type="primary"
            >
              查看演示
            </Button>
          </Space>
        </div>
      </Header>

      <Layout>
        <Sider width={300} style={{ background: '#fff', padding: '16px', borderRight: '1px solid #f0f0f0' }}>
          <HistoryNavigation
            maxItems={15}
            onItemClick={(item) => {
              // 这里可以实现跳转到指定历史记录
              console.log('Navigate to:', item);
            }}
            onClear={() => {
              // 清空历史记录的逻辑
              console.log('Clear history');
            }}
          />
        </Sider>

        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 导航控制 */}
            <Card title="导航控制">
              <Space>
                <Button
                  icon={<ArrowRightOutlined />}
                  disabled={!canGoBack}
                  onClick={goBack}
                >
                  后退
                </Button>
                <Button
                  icon={<ArrowRightOutlined />}
                  disabled={!canGoForward}
                  onClick={goForward}
                >
                  前进
                </Button>
                <Button onClick={handleNavigationDemo}>
                  前往演示页面
                </Button>
              </Space>
              <div style={{ marginTop: 16 }}>
                <Typography.Text type="secondary">
                  主页面历史记录: {mainStack?.items.length || 0} 项
                  {mainStack && ` (当前位置: ${mainStack.currentIndex + 1}/${mainStack.items.length})`}
                </Typography.Text>
              </div>
            </Card>

            {/* 项目介绍 */}
            <Card title="项目介绍">
              <Paragraph>
                这是一个专门解决 <strong>React + Ant Design + UmiJS</strong> 项目中
                <strong>iframe 历史记录管理问题</strong>的完整解决方案。
              </Paragraph>

              <Title level={4}>主要解决的问题</Title>
              <ul>
                <li>iframe 内页面跳转后，主页面返回按钮需要点击多次才能生效</li>
                <li>主页面和 iframe 历史记录混合导致导航混乱</li>
                <li>缺乏统一的历史记录管理机制</li>
                <li>iframe 内部导航状态难以追踪</li>
              </ul>

              <Title level={4}>核心功能</Title>
              <ul>
                <li><GlobalOutlined /> <strong>统一历史管理</strong>: 管理主页面和所有 iframe 的历史记录</li>
                <li><LinkOutlined /> <strong>智能导航</strong>: 智能判断后退/前进应该在主页面还是 iframe 中执行</li>
                <li><GlobalOutlined /> <strong>跨框架通信</strong>: 安全的主页面与 iframe 之间通信机制</li>
                <li><LinkOutlined /> <strong>历史可视化</strong>: 直观显示历史记录和导航状态</li>
              </ul>

              <Title level={4}>技术特性</Title>
              <ul>
                <li>TypeScript 全面支持，类型安全</li>
                <li>单例模式设计，全局状态管理</li>
                <li>PostMessage 跨域通信</li>
                <li>History API 拦截和增强</li>
                <li>React Hooks 集成</li>
              </ul>
            </Card>

            {/* 使用说明 */}
            <Card title="快速开始">
              <Title level={4}>1. 基本使用</Title>
              <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '6px' }}>
{`import { IframeContainer } from '@/components';

<IframeContainer
  id="demo-iframe"
  url="https://example.com"
  title="演示页面"
  showNavigation={true}
  showBreadcrumb={true}
  onUrlChange={(url) => console.log('URL changed:', url)}
  onNavigationChange={(stack) => console.log('History changed:', stack)}
/>`}
              </pre>

              <Title level={4}>2. 历史管理 Hook</Title>
              <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '6px' }}>
{`import { useHistoryManager } from '@/hooks/useHistoryManager';

const { goBack, goForward, mainStack } = useHistoryManager({
  maxHistoryItems: 50,
  enableIframeTracking: true,
});`}
              </pre>

              <Title level={4}>3. 历史记录组件</Title>
              <pre style={{ background: '#f5f5f5', padding: '16px', borderRadius: '6px' }}>
{`import { HistoryNavigation } from '@/components';

<HistoryNavigation
  maxItems={20}
  showType={true}
  showTime={true}
  onItemClick={(item) => navigate(item.url)}
/>`}
              </pre>
            </Card>

            {/* 解决方案说明 */}
            <Alert
              message="解决方案核心"
              description={
                <div>
                  <p><strong>问题根因:</strong> iframe 内的页面跳转会在浏览器历史记录中创建条目，与主页面历史记录混合，导致 history.go(-1) 需要多次点击。</p>
                  <p><strong>解决方案:</strong> 通过拦截 History API、统一管理历史栈、智能导航判断，实现一次点击即可正确返回。</p>
                  <p><strong>实现原理:</strong> 主页面维护统一的历史管理器，监控所有导航事件，根据当前状态智能选择在主页面还是 iframe 中执行后退/前进操作。</p>
                </div>
              }
              type="info"
              showIcon
              style={{ marginTop: '24px' }}
            />
          </Space>
        </Content>
      </Layout>
    </Layout>
  );
}