/** 账号页：注册/登录/退出 + 登录用户的云端进度与游戏化数据。 */
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Form, Input, List, Modal, Space, Tabs, Tag, Typography, message } from 'antd';
import { CloudSyncOutlined, LoginOutlined, LogoutOutlined, SafetyOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { useAuth } from './auth';
import { loadGamification, loadProgress, mergeGamification, saveGamification, saveProgress, type ProgressMap } from './progress';
import styles from './welcome.module.css';

const { Paragraph, Text } = Typography;

interface AuditEvent {
  id: string;
  action: string;
  detail?: string;
  at: number;
}

const ACTION_LABEL: Record<string, string> = {
  'account.register': '注册账号',
  'account.login': '登录',
  'account.logout': '退出登录',
  'account.password_changed': '修改密码',
  'progress.sync': '同步进度',
  'gamification.sync': '同步游戏化数据',
  'exam.submit': '提交考试',
  'community.post': '发布社区帖子',
  'community.delete': '删除社区帖子',
};

export default function AccountPage() {
  const { user, loading, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdBusy, setPwdBusy] = useState(false);
  const [audit, setAudit] = useState<AuditEvent[]>([]);

  usePageMeta('账号与云同步 | StackGym 全栈训练场', '注册账号，把学习进度、XP、连学与每周目标同步到服务端，跨设备继续学习。');

  const loadAudit = async () => {
    if (!user) {
      setAudit([]);
      return;
    }
    try {
      const resp = await fetch('/api/me/audit');
      if (!resp.ok) return;
      const data = (await resp.json()) as { events?: AuditEvent[] };
      setAudit(data.events ?? []);
    } catch {
      // 审计不可用不影响账号页主流程
    }
  };

  useEffect(() => {
    void loadAudit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const changePassword = async (values: { currentPassword: string; newPassword: string }) => {
    setPwdBusy(true);
    try {
      const resp = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '修改失败');
      setPwdOpen(false);
      message.success('密码已修改，其它旧会话已失效');
      void loadAudit();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '修改失败');
    } finally {
      setPwdBusy(false);
    }
  };

  const doLogin = async (values: { email: string; password: string }) => {
    setBusy(true);
    try {
      await login(values.email, values.password);
      message.success('登录成功');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '登录失败');
    } finally {
      setBusy(false);
    }
  };

  const doRegister = async (values: { name: string; email: string; password: string }) => {
    setBusy(true);
    try {
      await register(values.name, values.email, values.password);
      message.success('注册成功，已自动登录');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '注册失败');
    } finally {
      setBusy(false);
    }
  };

  const upload = async () => {
    setSyncing(true);
    try {
      const [progressResp, gamificationResp] = await Promise.all([
        fetch('/api/me/progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ progress: loadProgress() }),
        }),
        fetch('/api/me/gamification', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gamification: loadGamification() }),
        }),
      ]);
      if (!progressResp.ok) {
        throw new Error((await progressResp.json().catch(() => ({}))).error ?? '上传进度失败');
      }
      if (!gamificationResp.ok) {
        throw new Error((await gamificationResp.json().catch(() => ({}))).error ?? '上传游戏化数据失败');
      }
      message.success('进度与游戏化数据已上传到账号');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '上传失败');
    } finally {
      setSyncing(false);
    }
  };

  const download = async () => {
    setSyncing(true);
    try {
      const [progressResp, gamificationResp] = await Promise.all([
        fetch('/api/me/progress'),
        fetch('/api/me/gamification'),
      ]);
      if (!progressResp.ok) {
        throw new Error((await progressResp.json().catch(() => ({}))).error ?? '恢复进度失败');
      }
      if (!gamificationResp.ok) {
        throw new Error((await gamificationResp.json().catch(() => ({}))).error ?? '恢复游戏化数据失败');
      }
      const progressData = (await progressResp.json()) as { progress?: Record<string, unknown> };
      saveProgress((progressData.progress ?? {}) as ProgressMap);
      const gamificationData = (await gamificationResp.json()) as { gamification?: unknown };
      saveGamification(mergeGamification(loadGamification(), gamificationData.gamification));
      message.success('已从账号恢复进度与游戏化数据');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '恢复失败');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AppLayout>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <UserOutlined /> 账号与云同步
          </h1>
          <span className={styles.sectionHint}>{user ? '已登录' : '登录后跨设备同步'}</span>
        </div>

        {loading && <Alert type="info" showIcon title="正在检查登录状态…" />}

        {!loading && !user && (
          <Card>
            <Tabs
              items={[
                {
                  key: 'login',
                  label: '登录',
                  children: (
                    <Form name="login" layout="vertical" onFinish={doLogin} style={{ maxWidth: 420 }}>
                      <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
                        <Input autoComplete="email" />
                      </Form.Item>
                      <Form.Item name="password" label="密码" rules={[{ required: true, min: 8 }]}>
                        <Input.Password autoComplete="current-password" />
                      </Form.Item>
                      <Button type="primary" htmlType="submit" loading={busy} icon={<LoginOutlined />}>
                        登录
                      </Button>
                    </Form>
                  ),
                },
                {
                  key: 'register',
                  label: '注册',
                  children: (
                    <Form name="register" layout="vertical" onFinish={doRegister} style={{ maxWidth: 420 }}>
                      <Form.Item name="name" label="昵称" rules={[{ required: true, max: 30 }]}>
                        <Input />
                      </Form.Item>
                      <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
                        <Input autoComplete="email" />
                      </Form.Item>
                      <Form.Item name="password" label="密码（至少 8 位）" rules={[{ required: true, min: 8 }]}>
                        <Input.Password autoComplete="new-password" />
                      </Form.Item>
                      <Button type="primary" htmlType="submit" loading={busy}>
                        注册并登录
                      </Button>
                    </Form>
                  ),
                },
              ]}
            />
            <Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
              这是单实例账号系统：密码 scrypt 加盐哈希，会话使用 HttpOnly 签名 Cookie。
              没有邮箱验证/找回密码；公开生产建议接入成熟身份服务。
            </Paragraph>
            <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
              注册即表示你已阅读并同意 <Link to="/terms">用户协议</Link> 与 <Link to="/privacy">隐私政策</Link>。
            </Paragraph>
          </Card>
        )}

        {user && (
          <Card>
            <Space orientation="vertical" size={12} style={{ width: '100%' }}>
              <Space wrap>
                <Tag color="blue">已登录</Tag>
                {user.isAdmin && <Tag color="gold">社区管理员</Tag>}
                <Text strong>{user.name}</Text>
                <Text type="secondary">{user.email}</Text>
              </Space>
              <Space wrap>
                <Button type="primary" icon={<CloudSyncOutlined />} loading={syncing} onClick={upload}>
                  上传本机数据到账号
                </Button>
                <Button icon={<CloudSyncOutlined />} loading={syncing} onClick={download}>
                  从账号恢复数据
                </Button>
                <Button icon={<SafetyOutlined />} onClick={() => setPwdOpen(true)}>
                  修改密码
                </Button>
                <Button onClick={() => navigate('/progress')}>查看学习进度</Button>
                <Button
                  danger
                  icon={<LogoutOutlined />}
                  onClick={async () => {
                    await logout();
                    message.success('已退出登录');
                  }}
                >
                  退出登录
                </Button>
              </Space>
              <Text type="secondary">
                进度与游戏化数据分别保存在服务端 `.data/users/&lt;id&gt;/progress.json` 与
                `gamification.json`；登录后通关课时、XP 或每周目标变化会自动上传，换浏览器可恢复。
              </Text>
            </Space>
          </Card>
        )}

        {user && (
          <Card style={{ marginTop: 16 }} title="最近账号活动">
            <List
              size="small"
              dataSource={audit}
              locale={{ emptyText: '还没有活动记录' }}
              renderItem={(event) => (
                <List.Item>
                  <Space wrap>
                    <Tag>{ACTION_LABEL[event.action] ?? event.action}</Tag>
                    <Text>{event.detail ?? ''}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {new Date(event.at).toLocaleString('zh-CN')}
                    </Text>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        )}

        <Modal
          title="修改密码"
          open={pwdOpen}
          onCancel={() => setPwdOpen(false)}
          footer={null}
          destroyOnHidden
        >
          <Form name="changePassword" layout="vertical" onFinish={changePassword}>
            <Form.Item name="currentPassword" label="当前密码" rules={[{ required: true }]}>
              <Input.Password autoComplete="current-password" />
            </Form.Item>
            <Form.Item name="newPassword" label="新密码（至少 8 位）" rules={[{ required: true, min: 8 }]}>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="confirmPassword"
              label="确认新密码"
              dependencies={['newPassword']}
              rules={[
                { required: true },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                    return Promise.reject(new Error('两次输入的新密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={pwdBusy}>
              修改密码并使旧会话失效
            </Button>
          </Form>
        </Modal>
      </section>
    </AppLayout>
  );
}
