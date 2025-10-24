import React, { useState } from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Input, Select, message } from 'antd';
import { ArrowLeftOutlined, HomeOutlined, LinkOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { useHistoryManager } from '@/hooks/useHistoryManager';
import { IframeContainer, HistoryNavigation } from '@/components';

const { Header, Content, Sider } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

// 示例URL列表
const DEMO_URLS = [
  { title: '百度搜索', url: 'https://www.baidu.com' },
  { title: 'GitHub', url: 'https://github.com' },
  { title: 'MDN文档', url: 'https://developer.mozilla.org' },
  { title: 'React官网', url: 'https://react.dev' },
  { title: 'Ant Design', url: 'https://ant.design' },
];

export default function DemoPage() {
  const navigate = useNavigate();
  const { mainStack, canGoBack, canGoForward, goBack, goForward, recordCurrentPage } = useHistoryManager({
    autoInitialize: true,
  });

  const [currentUrl, setCurrentUrl] = useState('https://www.baidu.com');
  const [customUrl, setCustomUrl] = useState('');
  const [iframeKey, setIframeKey] = useState(0); // 用于强制重新渲染iframe

  React.useEffect(() => {
    recordCurrentPage('Iframe演示页面', 'main');
  }, [recordCurrentPage]);

  const handleUrlChange = (newUrl: string) => {
    setCurrentUrl(newUrl);
    recordCurrentPage(`加载页面: ${newUrl}`, 'main');
  };

  const handleCustomUrlLoad = () => {
    if (!customUrl.trim()) {
      message.warning('请输入有效的URL');
      return;
    }

    // 验证URL格式
    try {
      const url = new URL(customUrl.trim());
      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('只支持HTTP和HTTPS协议');
      }
      setCurrentUrl(url.toString());
      setCustomUrl('');
      recordCurrentPage(`加载自定义页面: ${url.toString()}`, 'main');
      message.success('页面加载成功');
    } catch (error) {
      message.error('URL格式不正确，请输入完整的URL (如: https://example.com)');
    }
  };

  const handleReloadIframe = () => {
    setIframeKey(prev => prev + 1);
    recordCurrentPage('刷新Iframe页面', 'main');
  };

  const handleHistoryItemClick = (item: any) => {
    if (item.type === 'main' && item.url) {
      // 如果是主页面记录，尝试导航到对应的URL
      if (item.url.includes(window.location.origin)) {
        // 是本站页面，使用navigate
        const path = new URL(item.url).pathname;
        navigate(path);
      } else {
        // 是外部页面，加载到iframe中
        setCurrentUrl(item.url);
      }
      recordCurrentPage(`跳转到历史记录: ${item.title}`, 'main');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => {
                navigate('/');
                recordCurrentPage('返回首页', 'main');
              }}
            >
              返回首页
            </Button>
            <Title level={3} style={{ margin: 0 }}>
              <LinkOutlined /> Iframe历史演示
            </Title>
          </Space>
          <Space>
            <Button
              icon={<ArrowLeftOutlined />}
              disabled={!canGoBack}
              onClick={goBack}
            >
              后退
            </Button>
            <Button
              icon={<ArrowLeftOutlined />}
              disabled={!canGoForward}
              onClick={goForward}
            >
              前进
            </Button>
          </Space>
        </div>
      </Header>

      <Layout>
        <Sider width={320} style={{ background: '#fff', padding: '16px', borderRight: '1px solid #f0f0f0' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 历史记录导航 */}
            <HistoryNavigation
              maxItems={20}
              onItemClick={handleHistoryItemClick}
              onClear={() => {
                message.info('历史记录已清空');
              }}
            />

            {/* URL控制面板 */}
            <Card title="页面控制" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text strong>快速导航:</Text>
                  <Select
                    style={{ width: '100%', marginTop: 8 }}
                    placeholder="选择要加载的页面"
                    value={currentUrl}
                    onChange={handleUrlChange}
                  >
                    {DEMO_URLS.map(item => (
                      <Option key={item.url} value={item.url}>
                        {item.title}
                      </Option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Text strong>自定义URL:</Text>
                  <Input.Search
                    style={{ marginTop: 8 }}
                    placeholder="输入完整URL (如: https://example.com)"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    onSearch={handleCustomUrlLoad}
                    enterButton="加载"
                  />
                </div>

                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleReloadIframe}
                  block
                >
                  刷新当前页面
                </Button>
              </Space>
            </Card>

            {/* 统计信息 */}
            <Card title="统计信息" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text>主页面历史: {mainStack?.items.length || 0} 项</Text>
                </div>
                <div>
                  <Text>当前位置: {mainStack ? mainStack.currentIndex + 1 : 0} / {mainStack?.items.length || 0}</Text>
                </div>
                <div>
                  <Text type={canGoBack ? 'success' : 'secondary'}>
                    可后退: {canGoBack ? '是' : '否'}
                  </Text>
                </div>
                <div>
                  <Text type={canGoForward ? 'success' : 'secondary'}>
                    可前进: {canGoForward ? '是' : '否'}
                  </Text>
                </div>
              </Space>
            </Card>
          </Space>
        </Sider>

        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 说明卡片 */}
            <Card title="演示说明">
              <Paragraph>
                这个页面演示了 iframe 历史管理系统的核心功能。请在 iframe 中浏览不同页面，
                然后尝试使用<strong>返回按钮</strong>来体验统一的历史管理效果。
              </Paragraph>

              <Title level={4}>演示步骤:</Title>
              <ol>
                <li>在 iframe 中点击链接导航到不同页面</li>
                <li>观察左侧历史记录的实时更新</li>
                <li>使用顶部的<strong>后退/前进</strong>按钮进行导航</li>
                <li>体验<strong>一次点击</strong>即可正确返回的效果</li>
                <li>尝试在不同历史记录项之间跳转</li>
              </ol>

              <Title level={4}>解决的问题:</Title>
              <ul>
                <li>✅ iframe 内导航后，主页面返回按钮需要多次点击的问题</li>
                <li>✅ 主页面和 iframe 历史记录混合导致的混乱</li>
                <li>✅ 缺乏统一的历史状态管理</li>
                <li>✅ 跨域情况下的通信问题</li>
              </ul>
            </Card>

            {/* Iframe 容器 */}
            <Card title={`当前页面: ${currentUrl}`}>
              <IframeContainer
                key={iframeKey} // 强制重新渲染
                id="demo-iframe"
                url={currentUrl}
                title="演示页面"
                height="600px"
                showNavigation={true}
                showBreadcrumb={true}
                showReload={true}
                onUrlChange={handleUrlChange}
                onNavigationChange={(stack) => {
                  console.log('Iframe navigation changed:', stack);
                }}
              />
            </Card>

            {/* 技术说明 */}
            <Card title="技术实现说明">
              <Row gutter={16}>
                <Col span={8}>
                  <Card size="small" title="History API 拦截">
                    <Paragraph>
                      拦截原生 pushState/replaceState，统一管理所有历史记录变更。
                    </Paragraph>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="跨框架通信">
                    <Paragraph>
                      使用 postMessage API 实现主页面与 iframe 之间的安全通信。
                    </Paragraph>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="智能导航">
                    <Paragraph>
                      根据当前状态智能判断后退/前进应该在主页面还是 iframe 中执行。
                    </Paragraph>
                  </Card>
                </Col>
              </Row>
            </Card>
          </Space>
        </Content>
      </Layout>
    </Layout>
  );
}