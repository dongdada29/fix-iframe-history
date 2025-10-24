import React from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Divider, Tag, Rate } from 'antd';
import { InfoCircleOutlined, HomeOutlined, ShoppingOutlined, UserOutlined } from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

export default function TestPage3() {
  const currentUrl = window.location.href;
  
  const navigateToPage = (pageNumber: number) => {
    window.location.href = `/test-page-${pageNumber}`;
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#fa8c16', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <InfoCircleOutlined style={{ color: 'white', fontSize: '24px', marginRight: '12px' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            测试页面3 - 产品详情
          </Title>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2}>产品详情页面</Title>
              <Paragraph>
                这是测试页面3，展示产品详情信息。这个页面包含了更丰富的内容，
                用于测试iframe历史管理系统在复杂页面中的表现。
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
                    <Typography.Text>测试页面3 - 产品详情</Typography.Text>
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Title level={4}>产品详情</Title>
              <Row gutter={24}>
                <Col span={12}>
                  <Card 
                    cover={
                      <div style={{ 
                        height: '200px', 
                        background: 'linear-gradient(45deg, #1890ff, #52c41a)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '18px'
                      }}>
                        产品图片
                      </div>
                    }
                  >
                    <Card.Meta
                      title="示例产品"
                      description="这是一个用于测试的产品详情页面"
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                    <div>
                      <Title level={4}>产品特性</Title>
                      <Space wrap>
                        <Tag color="blue">高质量</Tag>
                        <Tag color="green">性价比高</Tag>
                        <Tag color="orange">用户好评</Tag>
                        <Tag color="red">热销产品</Tag>
                      </Space>
                    </div>
                    
                    <div>
                      <Title level={4}>用户评分</Title>
                      <Rate disabled defaultValue={4.5} />
                      <Typography.Text type="secondary" style={{ marginLeft: '8px' }}>
                        (4.5分，128条评价)
                      </Typography.Text>
                    </div>

                    <div>
                      <Title level={4}>价格信息</Title>
                      <Typography.Text style={{ fontSize: '24px', color: '#f5222d' }}>
                        ¥299
                      </Typography.Text>
                      <Typography.Text delete style={{ marginLeft: '12px', color: '#999' }}>
                        ¥399
                      </Typography.Text>
                    </div>
                  </Space>
                </Col>
              </Row>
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
                  icon={<ShoppingOutlined />}
                  onClick={() => navigateToPage(2)}
                >
                  产品列表 (页面2)
                </Button>
                <Button 
                  type="primary" 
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
                  <li>这是产品详情页面，包含更丰富的内容</li>
                  <li>测试iframe历史管理系统对复杂页面的处理</li>
                  <li>验证页面跳转后历史记录的完整性</li>
                  <li>测试后退/前进按钮在复杂页面中的表现</li>
                </ul>
              </Paragraph>
            </div>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}
