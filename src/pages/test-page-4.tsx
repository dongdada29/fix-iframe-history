import React from 'react';
import { Layout, Typography, Card, Space, Button, Row, Col, Divider, Avatar, Timeline } from 'antd';
import { UserOutlined, HomeOutlined, ShoppingOutlined, InfoCircleOutlined, TeamOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

export default function TestPage4() {
  const currentUrl = window.location.href;
  
  const navigateToPage = (pageNumber: number) => {
    window.location.href = `/test-page-${pageNumber}`;
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{ background: '#722ed1', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <UserOutlined style={{ color: 'white', fontSize: '24px', marginRight: '12px' }} />
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            测试页面4 - 关于我们
          </Title>
        </div>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Title level={2}>关于我们</Title>
              <Paragraph>
                这是测试页面4，展示公司信息。这个页面包含了团队介绍、联系方式等内容，
                用于测试iframe历史管理系统在不同类型页面中的表现。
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
                    <Typography.Text>测试页面4 - 关于我们</Typography.Text>
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Title level={4}>团队介绍</Title>
              <Row gutter={24}>
                <Col span={12}>
                  <Card>
                    <Card.Meta
                      avatar={<Avatar size={64} icon={<TeamOutlined />} />}
                      title="开发团队"
                      description="我们是一支专业的开发团队，致力于为用户提供优质的产品和服务。"
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card>
                    <Card.Meta
                      avatar={<Avatar size={64} icon={<UserOutlined />} />}
                      title="产品经理"
                      description="负责产品规划和用户体验设计，确保产品满足用户需求。"
                    />
                  </Card>
                </Col>
              </Row>
            </div>

            <Divider />

            <div>
              <Title level={4}>发展历程</Title>
              <Timeline>
                <Timeline.Item color="green">
                  <Title level={5}>2020年</Title>
                  <Paragraph>公司成立，开始专注于Web开发</Paragraph>
                </Timeline.Item>
                <Timeline.Item color="blue">
                  <Title level={5}>2021年</Title>
                  <Paragraph>推出首个产品，获得用户好评</Paragraph>
                </Timeline.Item>
                <Timeline.Item color="red">
                  <Title level={5}>2022年</Title>
                  <Paragraph>团队扩大，产品线丰富</Paragraph>
                </Timeline.Item>
                <Timeline.Item>
                  <Title level={5}>2023年</Title>
                  <Paragraph>持续创新，服务更多用户</Paragraph>
                </Timeline.Item>
              </Timeline>
            </div>

            <Divider />

            <div>
              <Title level={4}>联系我们</Title>
              <Row gutter={24}>
                <Col span={8}>
                  <Card size="small">
                    <Space>
                      <MailOutlined style={{ color: '#1890ff' }} />
                      <Typography.Text>contact@example.com</Typography.Text>
                    </Space>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small">
                    <Space>
                      <PhoneOutlined style={{ color: '#52c41a' }} />
                      <Typography.Text>400-123-4567</Typography.Text>
                    </Space>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small">
                    <Space>
                      <TeamOutlined style={{ color: '#fa8c16' }} />
                      <Typography.Text>在线客服</Typography.Text>
                    </Space>
                  </Card>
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
                  icon={<InfoCircleOutlined />}
                  onClick={() => navigateToPage(3)}
                >
                  产品详情 (页面3)
                </Button>
              </Space>
            </div>

            <Divider />

            <div>
              <Title level={4}>测试说明</Title>
              <Paragraph>
                <ul>
                  <li>这是关于我们页面，包含团队和公司信息</li>
                  <li>测试iframe历史管理系统对信息页面的处理</li>
                  <li>验证页面跳转后历史记录的准确性</li>
                  <li>测试完整的页面导航流程</li>
                </ul>
              </Paragraph>
            </div>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}
