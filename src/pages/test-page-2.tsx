import React from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Divider, List } from 'antd';
import { ShoppingOutlined, HomeOutlined, InfoCircleOutlined, UserOutlined } from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

export default function TestPage2() {
  const currentUrl = window.location.href;
  
  const navigateToPage = (pageNumber: number) => {
    window.location.href = `/test-page-${pageNumber}`;
  };

  // 模拟产品数据
  const products = [
    { id: 1, name: '产品A', price: '¥99', description: '这是一个优秀的产品A' },
    { id: 2, name: '产品B', price: '¥199', description: '这是一个优秀的产品B' },
    { id: 3, name: '产品C', price: '¥299', description: '这是一个优秀的产品C' },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#52c41a', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <ShoppingOutlined style={{ color: 'white', fontSize: '24px', marginRight: '12px' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            测试页面2 - 产品列表
          </Title>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2}>产品列表页面</Title>
              <Paragraph>
                这是测试页面2，展示产品列表。您可以查看产品信息，点击按钮跳转到其他页面，
                或者使用浏览器的前进后退按钮测试历史管理功能。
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
                    <Typography.Text>测试页面2 - 产品列表</Typography.Text>
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Title level={4}>产品列表</Title>
              <List
                dataSource={products}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.name}
                      description={item.description}
                    />
                    <div>
                      <Typography.Text strong style={{ color: '#f5222d', fontSize: '16px' }}>
                        {item.price}
                      </Typography.Text>
                    </div>
                  </List.Item>
                )}
              />
            </div>

            <Divider />

            <div>
              <Title level={4}>导航到其他测试页面</Title>
              <Space wrap>
                <Button 
                  icon={<HomeOutlined />}
                  onClick={() => navigateToPage(1)}
                >
                  返回首页 (页面1)
                </Button>
                <Button 
                  type="primary" 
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
                  <li>这是产品列表页面，展示了不同的内容</li>
                  <li>可以点击按钮跳转到其他测试页面</li>
                  <li>测试iframe历史管理系统对不同页面的记录</li>
                  <li>验证页面跳转后历史记录的正确性</li>
                </ul>
              </Paragraph>
            </div>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}
