import React, { useState } from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Input, Select, message, Alert, Divider } from 'antd';
import { ArrowLeftOutlined, HomeOutlined, LinkOutlined, ReloadOutlined, PlayCircleOutlined, BugOutlined } from '@ant-design/icons';
import { useNavigate } from 'umi';
import { useHistoryManager } from '@/hooks/useHistoryManager';
import { IframeContainer, HistoryNavigation } from '@/components';

const { Header, Content, Sider } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Option } = Select;

// 测试页面配置
const TEST_PAGES = [
  { 
    id: 1, 
    title: '测试页面1 - 首页', 
    url: '/test-page-1',
    description: '首页，包含基本导航和说明',
    color: '#1890ff'
  },
  { 
    id: 2, 
    title: '测试页面2 - 产品列表', 
    url: '/test-page-2',
    description: '产品列表页面，展示产品信息',
    color: '#52c41a'
  },
  { 
    id: 3, 
    title: '测试页面3 - 产品详情', 
    url: '/test-page-3',
    description: '产品详情页面，包含详细信息',
    color: '#fa8c16'
  },
  { 
    id: 4, 
    title: '测试页面4 - 关于我们', 
    url: '/test-page-4',
    description: '关于我们页面，展示公司信息',
    color: '#722ed1'
  },
];

export default function SameDomainTestPage() {
  const navigate = useNavigate();
  const { mainStack, canGoBack, canGoForward, goBack, goForward, recordCurrentPage } = useHistoryManager({
    autoInitialize: true,
  });

  const [currentUrl, setCurrentUrl] = useState('/test-page-1');
  const [iframeKey, setIframeKey] = useState(0); // 用于强制重新渲染iframe
  const [testStep, setTestStep] = useState(0); // 测试步骤计数器

  React.useEffect(() => {
    recordCurrentPage('同域iframe测试页面', 'main');
  }, [recordCurrentPage]);

  const handlePageChange = (newUrl: string) => {
    setCurrentUrl(newUrl);
    setTestStep(prev => prev + 1);
    recordCurrentPage(`跳转到: ${newUrl}`, 'main');
    message.success(`已跳转到 ${newUrl}`);
  };

  const handleReloadIframe = () => {
    setIframeKey(prev => prev + 1);
    recordCurrentPage('刷新Iframe页面', 'main');
    message.info('iframe已刷新');
  };

  const handleHistoryItemClick = (item: any) => {
    if (item.type === 'main' && item.url) {
      if (item.url.includes(window.location.origin)) {
        const path = new URL(item.url).pathname;
        navigate(path);
      } else {
        setCurrentUrl(item.url);
      }
      recordCurrentPage(`跳转到历史记录: ${item.title}`, 'main');
    }
  };

  const resetTest = () => {
    setCurrentUrl('/test-page-1');
    setTestStep(0);
    setIframeKey(prev => prev + 1);
    recordCurrentPage('重置测试', 'main');
    message.info('测试已重置');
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
              <BugOutlined /> 同域iframe测试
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
            <Button
              icon={<ReloadOutlined />}
              onClick={resetTest}
            >
              重置测试
            </Button>
          </Space>
        </div>
      </Header>

      <Layout>
        <Sider width={350} style={{ background: '#fff', padding: '16px', borderRight: '1px solid #f0f0f0' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 测试说明 */}
            <Alert
              message="同域测试场景"
              description="测试同域名下不同页面的iframe历史管理功能"
              type="info"
              showIcon
            />

            {/* 历史记录导航 */}
            <HistoryNavigation
              maxItems={15}
              onItemClick={handleHistoryItemClick}
              onClear={() => {
                message.info('历史记录已清空');
              }}
            />

            {/* 页面控制面板 */}
            <Card title="页面控制" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text strong>快速跳转:</Text>
                  <Select
                    style={{ width: '100%', marginTop: 8 }}
                    placeholder="选择要跳转的页面"
                    value={currentUrl}
                    onChange={handlePageChange}
                  >
                    {TEST_PAGES.map(page => (
                      <Option key={page.url} value={page.url}>
                        {page.title}
                      </Option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Text strong>页面按钮:</Text>
                  <div style={{ marginTop: 8 }}>
                    <Row gutter={[8, 8]}>
                      {TEST_PAGES.map(page => (
                        <Col span={12} key={page.id}>
                          <Button
                            size="small"
                            style={{ 
                              width: '100%',
                              backgroundColor: currentUrl === page.url ? page.color : undefined,
                              color: currentUrl === page.url ? 'white' : undefined
                            }}
                            onClick={() => handlePageChange(page.url)}
                          >
                            {page.id}
                          </Button>
                        </Col>
                      ))}
                    </Row>
                  </div>
                </div>

                <Button
                  icon={<ReloadOutlined />}
                  onClick={handleReloadIframe}
                  block
                >
                  刷新iframe
                </Button>
              </Space>
            </Card>

            {/* 测试统计 */}
            <Card title="测试统计" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text>测试步骤: {testStep} 次</Text>
                </div>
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

            {/* 测试指南 */}
            <Card title="测试指南" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Text strong>测试步骤:</Text>
                <ol style={{ paddingLeft: '20px', margin: '8px 0' }}>
                  <li>点击页面按钮或下拉框跳转</li>
                  <li>观察历史记录更新</li>
                  <li>使用后退/前进按钮测试</li>
                  <li>验证一次点击正确返回</li>
                </ol>
                
                <Divider style={{ margin: '12px 0' }} />
                
                <Text strong>验证要点:</Text>
                <ul style={{ paddingLeft: '20px', margin: '8px 0' }}>
                  <li>历史记录正确记录</li>
                  <li>后退按钮一次生效</li>
                  <li>前进按钮正常工作</li>
                  <li>页面状态正确维护</li>
                </ul>
              </Space>
            </Card>
          </Space>
        </Sider>

        <Content style={{ padding: '24px', background: '#f5f5f5' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {/* 当前测试页面信息 */}
            <Card title="当前测试页面">
              <Row gutter={16}>
                <Col span={12}>
                  <Card size="small" title="当前URL">
                    <Typography.Text code>{currentUrl}</Typography.Text>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size="small" title="页面信息">
                    {TEST_PAGES.find(page => page.url === currentUrl) && (
                      <div>
                        <Text strong>{TEST_PAGES.find(page => page.url === currentUrl)?.title}</Text>
                        <br />
                        <Text type="secondary">{TEST_PAGES.find(page => page.url === currentUrl)?.description}</Text>
                      </div>
                    )}
                  </Card>
                </Col>
              </Row>
            </Card>

            {/* Iframe 容器 */}
            <Card title={`iframe测试 - ${TEST_PAGES.find(page => page.url === currentUrl)?.title || '未知页面'}`}>
              <IframeContainer
                key={iframeKey}
                id="same-domain-test-iframe"
                url={currentUrl}
                title="同域测试页面"
                height="700px"
                showNavigation={true}
                showBreadcrumb={true}
                showReload={true}
                onUrlChange={handlePageChange}
                onNavigationChange={(stack) => {
                  console.log('Iframe navigation changed:', stack);
                }}
              />
            </Card>

            {/* 技术说明 */}
            <Card title="技术实现说明">
              <Row gutter={16}>
                <Col span={8}>
                  <Card size="small" title="同域优势">
                    <Paragraph>
                      同域名下iframe可以完全访问父页面，实现更精确的历史管理。
                    </Paragraph>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="多次跳转">
                    <Paragraph>
                      测试页面间的多次跳转，验证历史栈的正确维护。
                    </Paragraph>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small" title="按钮控制">
                    <Paragraph>
                      通过按钮控制iframe跳转，测试外部控制功能。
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
