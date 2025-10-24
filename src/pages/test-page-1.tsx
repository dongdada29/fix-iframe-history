import React from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Divider } from 'antd';
import { HomeOutlined, ShoppingOutlined, InfoCircleOutlined, UserOutlined } from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

export default function TestPage1() {
  const currentUrl = window.location.href;
  
  const navigateToPage = (pageNumber: number) => {
    window.location.href = `/test-page-${pageNumber}`;
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#1890ff', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <HomeOutlined style={{ color: 'white', fontSize: '24px', marginRight: '12px' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            测试页面1 - 首页
          </Title>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2}>欢迎来到测试页面1</Title>
              <Paragraph>
                这是同域测试的第一个页面，用于测试iframe历史管理功能。
                您可以点击下方的按钮跳转到其他测试页面，或者使用浏览器的前进后退按钮。
              </Paragraph>
            </div>

            <Divider />

            <div>
              <Title level={4}>当前页面信息</Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Card size="small" title="页面URL">
                    <Typography.Text code>{currentUrl}</Typography.Text>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card size="small" title="页面类型">
                    <Typography.Text>测试页面1 - 首页</Typography.Text>
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Title level={4}>导航到其他测试页面</Title>
              <Space wrap>
                <Button 
                  type="primary" 
                  icon={<ShoppingOutlined />}
                  onClick={() => navigateToPage(2)}
                >
                  前往产品列表 (页面2)
                </Button>
                <Button 
                  icon={<InfoCircleOutlined />}
                  onClick={() => navigateToPage(3)}
                >
                  查看产品详情 (页面3)
                </Button>
                <Button 
                  icon={<UserOutlined />}
                  onClick={() => navigateToPage(4)}
                >
                  关于我们 (页面4)
                </Button>
              </Space>
            </div>

            <Divider />

            <div>
              <Title level={4}>测试说明</Title>
              <Paragraph>
                <ul>
                  <li>点击上方按钮可以跳转到其他测试页面</li>
                  <li>每个页面都有不同的内容和URL</li>
                  <li>测试iframe历史管理系统的跳转记录功能</li>
                  <li>验证后退/前进按钮的正确性</li>
                </ul>
              </Paragraph>
            </div>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}
