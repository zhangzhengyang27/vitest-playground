/**
 * 学习社区：游标分页 + 举报 + 管理员审核队列。
 * 浏览公开；发帖/举报/删除需要登录；举报队列只对 COMMUNITY_ADMIN_EMAILS 中的账号开放。
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  List,
  Modal,
  Popconfirm,
  Radio,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { DeleteOutlined, FlagOutlined, HeartFilled, HeartOutlined, CommentOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { chapters } from './publicData';
import { useAuth } from './auth';
import { usePageMeta } from '../../usePageMeta';
import styles from './welcome.module.css';

const { Paragraph, Text } = Typography;

interface Post {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
  status?: 'visible' | 'hidden';
  likeCount?: number;
  commentCount?: number;
  likedByMe?: boolean;
}

interface CommentItem {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
}

interface Report {
  id: string;
  reporterName: string;
  reason: string;
  detail?: string;
  createdAt: number;
}

interface ReportGroup {
  post: Post;
  reports: Report[];
  latestAt: number;
}

interface Notice {
  id: string;
  type: string;
  message: string;
  postId?: string;
  postText?: string;
  createdAt: number;
  readAt?: number;
  canAppeal: boolean;
  appealStatus: 'pending' | 'accepted' | 'rejected' | null;
}

interface AppealGroup {
  post: Post;
  appeal: {
    id: string;
    postId: string;
    authorName: string;
    text: string;
    createdAt: number;
    status: 'pending' | 'accepted' | 'rejected';
  };
}

const REASON_LABEL: Record<string, string> = {
  spam: '垃圾广告',
  abuse: '攻击/辱骂',
  'off-topic': '跑题',
  other: '其他',
};

const NOTICE_LABEL: Record<string, string> = {
  'post-hidden': '帖子被隐藏',
  'post-restored': '帖子已恢复',
  'post-deleted': '帖子被删除',
  'post-comment': '新评论',
  'appeal-accepted': '申诉通过',
  'appeal-rejected': '申诉未通过',
};

const APPEAL_STATUS_LABEL: Record<string, string> = {
  pending: '申诉处理中',
  accepted: '申诉已通过',
  rejected: '申诉未通过',
};

export default function CommunityPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [text, setText] = useState('');
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');
  const [reportTarget, setReportTarget] = useState<Post | null>(null);
  const [reportReason, setReportReason] = useState('spam');
  const [reportDetail, setReportDetail] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [adminItems, setAdminItems] = useState<ReportGroup[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [noticeLoading, setNoticeLoading] = useState(false);
  const [appealTarget, setAppealTarget] = useState<Notice | null>(null);
  const [appealText, setAppealText] = useState('');
  const [appealBusy, setAppealBusy] = useState(false);
  const [adminAppeals, setAdminAppeals] = useState<AppealGroup[]>([]);
  const [adminAppealsLoading, setAdminAppealsLoading] = useState(false);
  const [comments, setComments] = useState<Record<string, CommentItem[]>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [commentLoading, setCommentLoading] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentBusy, setCommentBusy] = useState<Record<string, boolean>>({});
  const [likeBusy, setLikeBusy] = useState<Record<string, boolean>>({});

  usePageMeta(
    '学习社区 | StackGym 全栈训练场',
    '参与每周测试挑战，分享你的 Vitest 学习笔记、坏测试案例与变异测试得分。',
  );

  const lessonCount = useMemo(() => chapters.reduce((s, c) => s + c.lessons.length, 0), []);

  const loadPosts = useCallback(
    async (reset = false, cursor: string | null = nextCursor) => {
      if (!reset && !cursor) return;
      if (reset) setLoading(true);
      else setLoadingMore(true);
      setError('');
      try {
        const params = new URLSearchParams({ limit: '20' });
        if (!reset && cursor) params.set('cursor', cursor);
        const resp = await fetch(`/api/community?${params.toString()}`);
        if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '加载失败');
        const data = (await resp.json()) as { posts: Post[]; nextCursor: string | null; total: number };
        setTotal(data.total ?? 0);
        setNextCursor(data.nextCursor ?? null);
        setPosts((prev) => {
          if (reset) return data.posts ?? [];
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...(data.posts ?? []).filter((p) => !seen.has(p.id))];
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : '加载失败');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [nextCursor],
  );

  useEffect(() => {
    void loadPosts(true, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadReports = useCallback(async () => {
    if (!user?.isAdmin) {
      setAdminItems([]);
      return;
    }
    setAdminLoading(true);
    try {
      const resp = await fetch('/api/community/reports');
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '加载失败');
      const data = (await resp.json()) as { items?: ReportGroup[] };
      setAdminItems(data.items ?? []);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '举报队列加载失败');
    } finally {
      setAdminLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotices([]);
      setUnread(0);
      return;
    }
    setNoticeLoading(true);
    try {
      const resp = await fetch('/api/community/notifications');
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '通知加载失败');
      const data = (await resp.json()) as { notifications?: Notice[]; unread?: number };
      setNotices(data.notifications ?? []);
      setUnread(data.unread ?? 0);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '通知加载失败');
    } finally {
      setNoticeLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const loadAdminAppeals = useCallback(async () => {
    if (!user?.isAdmin) {
      setAdminAppeals([]);
      return;
    }
    setAdminAppealsLoading(true);
    try {
      const resp = await fetch('/api/community/appeals');
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '申诉加载失败');
      const data = (await resp.json()) as { items?: AppealGroup[] };
      setAdminAppeals(data.items ?? []);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '申诉队列加载失败');
    } finally {
      setAdminAppealsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAdminAppeals();
  }, [loadAdminAppeals]);

  const submit = async () => {
    if (!user) {
      message.warning('请先登录再发帖');
      navigate('/account');
      return;
    }
    if (!text.trim()) return;
    setPosting(true);
    try {
      const resp = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '发布失败');
      const data = (await resp.json()) as { post: Post };
      setPosts((prev) => [data.post, ...prev]);
      setTotal((n) => n + 1);
      setText('');
      message.success('已发布到社区');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '发布失败');
    } finally {
      setPosting(false);
    }
  };

  const remove = async (id: string) => {
    try {
      const resp = await fetch(`/api/community?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '删除失败');
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setTotal((n) => Math.max(0, n - 1));
      message.success('已删除');
      void loadReports();
      void loadAdminAppeals();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '删除失败');
    }
  };

  const openReport = (post: Post) => {
    if (!user) {
      message.warning('举报需要先登录');
      navigate('/account');
      return;
    }
    setReportTarget(post);
    setReportReason('spam');
    setReportDetail('');
  };

  const submitReport = async () => {
    if (!reportTarget) return;
    setReportBusy(true);
    try {
      const resp = await fetch('/api/community/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: reportTarget.id,
          reason: reportReason,
          detail: reportDetail.trim(),
        }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '举报失败');
      const data = (await resp.json()) as { autoHidden?: boolean };
      setReportTarget(null);
      message.success(data.autoHidden ? '举报已提交，帖子已自动隐藏等待审核' : '举报已提交');
      if (data.autoHidden) void loadPosts(true, null);
      void loadReports();
      void loadNotifications();
      void loadAdminAppeals();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '举报失败');
    } finally {
      setReportBusy(false);
    }
  };

  const moderate = async (postId: string, action: 'hide' | 'restore' | 'delete' | 'dismiss') => {
    try {
      const resp = await fetch('/api/community/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, action }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '操作失败');
      message.success('审核操作已完成');
      void loadPosts(true, null);
      void loadReports();
      void loadNotifications();
      void loadAdminAppeals();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '操作失败');
    }
  };

  const markAllRead = async () => {
    if (!unread) return;
    try {
      const resp = await fetch('/api/community/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '操作失败');
      const now = Date.now();
      setNotices((prev) => prev.map((n) => (n.readAt ? n : { ...n, readAt: now })));
      setUnread(0);
    } catch (e) {
      message.error(e instanceof Error ? e.message : '操作失败');
    }
  };

  const openAppeal = (notice: Notice) => {
    if (!notice.canAppeal) {
      if (notice.appealStatus) {
        message.info(APPEAL_STATUS_LABEL[notice.appealStatus] ?? '申诉已处理');
      }
      return;
    }
    setAppealTarget(notice);
    setAppealText('');
  };

  const submitAppeal = async () => {
    if (!appealTarget || !appealText.trim()) return;
    setAppealBusy(true);
    try {
      const resp = await fetch('/api/community/appeal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: appealTarget.postId, text: appealText.trim() }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '申诉提交失败');
      setAppealTarget(null);
      message.success('申诉已提交，等待管理员审核');
      void loadNotifications();
      void loadAdminAppeals();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '申诉提交失败');
    } finally {
      setAppealBusy(false);
    }
  };

  const moderateAppeal = async (appealId: string, action: 'accept' | 'reject') => {
    try {
      const resp = await fetch('/api/community/appeal/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appealId, action }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '操作失败');
      message.success(action === 'accept' ? '申诉已通过，帖子已恢复' : '申诉已驳回');
      void loadPosts(true, null);
      void loadReports();
      void loadAdminAppeals();
      void loadNotifications();
    } catch (e) {
      message.error(e instanceof Error ? e.message : '操作失败');
    }
  };

  const toggleLike = async (post: Post) => {
    if (!user) {
      message.warning('点赞需要先登录');
      navigate('/account');
      return;
    }
    if (likeBusy[post.id]) return;
    setLikeBusy((prev) => ({ ...prev, [post.id]: true }));
    try {
      const resp = await fetch('/api/community/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id, liked: !post.likedByMe }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '点赞失败');
      const data = (await resp.json()) as { liked: boolean; likeCount: number };
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, likedByMe: data.liked, likeCount: data.likeCount } : p,
        ),
      );
    } catch (e) {
      message.error(e instanceof Error ? e.message : '点赞失败');
    } finally {
      setLikeBusy((prev) => ({ ...prev, [post.id]: false }));
    }
  };

  const loadComments = async (postId: string) => {
    setCommentLoading((prev) => ({ ...prev, [postId]: true }));
    try {
      const resp = await fetch(`/api/community/comments?postId=${encodeURIComponent(postId)}`);
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '评论加载失败');
      const data = (await resp.json()) as { comments?: CommentItem[]; total?: number };
      setComments((prev) => ({ ...prev, [postId]: data.comments ?? [] }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentCount: data.total ?? p.commentCount } : p)),
      );
    } catch (e) {
      message.error(e instanceof Error ? e.message : '评论加载失败');
    } finally {
      setCommentLoading((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const toggleComments = (postId: string) => {
    const open = !expanded[postId];
    setExpanded((prev) => ({ ...prev, [postId]: open }));
    if (open && comments[postId] === undefined) void loadComments(postId);
  };

  const submitComment = async (postId: string) => {
    if (!user) {
      message.warning('评论需要先登录');
      navigate('/account');
      return;
    }
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text || commentBusy[postId]) return;
    setCommentBusy((prev) => ({ ...prev, [postId]: true }));
    try {
      const resp = await fetch('/api/community/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, text }),
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '评论失败');
      const data = (await resp.json()) as { comment: CommentItem };
      setComments((prev) => ({ ...prev, [postId]: [...(prev[postId] ?? []), data.comment] }));
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, commentCount: (p.commentCount ?? 0) + 1 } : p)),
      );
      message.success('评论已发布');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '评论失败');
    } finally {
      setCommentBusy((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const deleteComment = async (postId: string, commentId: string) => {
    try {
      const resp = await fetch(`/api/community/comment?id=${encodeURIComponent(commentId)}`, {
        method: 'DELETE',
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? '删除失败');
      setComments((prev) => ({
        ...prev,
        [postId]: (prev[postId] ?? []).filter((c) => c.id !== commentId),
      }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, commentCount: Math.max(0, (p.commentCount ?? 1) - 1) } : p,
        ),
      );
      message.success('评论已删除');
    } catch (e) {
      message.error(e instanceof Error ? e.message : '删除失败');
    }
  };

  return (
    <AppLayout>
      <section className={`${styles.section} ${styles.communityPage}`}>
        <div className={styles.sectionHeader}>
          <h1 className={styles.sectionTitle}>
            <TeamOutlined /> 学习社区
          </h1>
          <span className={styles.sectionHint}>{lessonCount} 个课时 · 每周挑战</span>
        </div>

        <Alert
          className={styles.communityNote}
          type="info"
          showIcon
          title="服务端共享社区"
          description={
            user
              ? `已登录 ${user.name}${user.isAdmin ? '（管理员）' : ''}：发帖会写入服务端，所有访客可见；你只能删除自己的帖子。`
              : '帖子保存在服务端，所有访客可见；发帖、举报和删除需要登录。'
          }
          action={
            !user ? (
              <Button size="small" onClick={() => navigate('/account')}>
                登录 / 注册
              </Button>
            ) : undefined
          }
        />

        <Card style={{ marginTop: 14 }} title="本周挑战：把变异得分刷到 90%">
          <Paragraph>
            进入「测试质量实验室」的变异测试课，先让测试全绿，再运行变异测试；
            补边界与分支断言，把存活变异体逐个杀死。完成后在下方打卡，写下你杀死了哪个变异体。
          </Paragraph>
          <Space wrap>
            <Tag>变异测试</Tag>
            <Tag>边界值</Tag>
            <Tag>AI 测试审阅</Tag>
          </Space>
        </Card>

        {user && notices.length > 0 && (
          <Card
            style={{ marginTop: 16 }}
            title={
              <Space>
                社区通知
                {unread > 0 && <Tag color="red">{unread} 条未读</Tag>}
              </Space>
            }
            extra={
              <Button size="small" disabled={unread === 0} onClick={() => void markAllRead()}>
                全部标为已读
              </Button>
            }
          >
            <List
              loading={noticeLoading}
              dataSource={notices}
              renderItem={(n) => (
                <List.Item
                  actions={
                    n.canAppeal
                      ? [
                          <Button key="appeal" size="small" type="primary" onClick={() => openAppeal(n)}>
                            申诉
                          </Button>,
                        ]
                      : undefined
                  }
                >
                  <List.Item.Meta
                    title={
                      <Space wrap>
                        <Tag color={n.type === 'post-hidden' ? 'red' : n.type === 'post-restored' || n.type === 'appeal-accepted' ? 'green' : 'default'}>
                          {NOTICE_LABEL[n.type] ?? n.type}
                        </Tag>
                        {!n.readAt && <Badge status="processing" text="未读" />}
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {new Date(n.createdAt).toLocaleString('zh-CN')}
                        </Text>
                      </Space>
                    }
                    description={
                      <Space orientation="vertical" size={4} style={{ width: '100%' }}>
                        <Text>{n.message}</Text>
                        {n.postText && (
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            原帖：{n.postText}
                          </Text>
                        )}
                        {n.appealStatus && (
                          <Tag color={n.appealStatus === 'accepted' ? 'green' : n.appealStatus === 'rejected' ? 'orange' : 'blue'}>
                            {APPEAL_STATUS_LABEL[n.appealStatus]}
                          </Tag>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        )}

        <Card style={{ marginTop: 16 }} title="打卡墙">
          <Space orientation="vertical" style={{ width: '100%' }} size={10}>
            <Input.TextArea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={user ? '写下今天学到的、踩到的坑，或一个坏测试案例……' : '登录后即可发帖'}
              rows={3}
              maxLength={500}
              showCount
              disabled={!user}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => void submit()} loading={posting} disabled={!text.trim()}>
              {user ? '发布到社区' : '登录后发布'}
            </Button>
          </Space>

          {error && (
            <Alert
              style={{ marginTop: 16 }}
              type="error"
              showIcon
              message={error}
              action={<Button size="small" onClick={() => void loadPosts(true, null)}>重试</Button>}
            />
          )}

          <List
            style={{ marginTop: 18 }}
            loading={loading}
            dataSource={posts}
            locale={{ emptyText: '还没有帖子，来写第一条。' }}
            renderItem={(p) => {
              const actions = [
                <Button
                  key="like"
                  type="text"
                  size="small"
                  loading={likeBusy[p.id]}
                  icon={p.likedByMe ? <HeartFilled style={{ color: '#eb2f96' }} /> : <HeartOutlined />}
                  onClick={() => void toggleLike(p)}
                >
                  {p.likeCount ?? 0}
                </Button>,
                <Button
                  key="comment"
                  type="text"
                  size="small"
                  icon={<CommentOutlined />}
                  onClick={() => toggleComments(p.id)}
                >
                  {p.commentCount ?? 0}
                </Button>,
              ];
              if (user && user.id !== p.authorId) {
                actions.push(
                  <Button
                    key="report"
                    type="text"
                    size="small"
                    icon={<FlagOutlined />}
                    onClick={() => openReport(p)}
                  >
                    举报
                  </Button>,
                );
              }
              if (user?.id === p.authorId) {
                actions.push(
                  <Popconfirm
                    key="delete"
                    title="删除这条帖子？"
                    onConfirm={() => void remove(p.id)}
                    okText="删除"
                    cancelText="取消"
                  >
                    <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                  </Popconfirm>,
                );
              }
              return (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Text strong>{p.authorName}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {new Date(p.createdAt).toLocaleString('zh-CN')}
                        </Text>
                        {p.status === 'hidden' && <Tag color="red">已隐藏</Tag>}
                      </Space>
                    }
                    description={
                      <div>
                        <span style={{ whiteSpace: 'pre-wrap' }}>{p.text}</span>
                        {expanded[p.id] && (
                          <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #f0f0f0' }}>
                            {commentLoading[p.id] && <Text type="secondary">评论加载中…</Text>}
                            {(comments[p.id] ?? []).map((c) => (
                              <div key={c.id} style={{ marginBottom: 8 }}>
                                <Space wrap size={6}>
                                  <Text strong>{c.authorName}</Text>
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {new Date(c.createdAt).toLocaleString('zh-CN')}
                                  </Text>
                                  {(user?.id === c.authorId || user?.id === p.authorId || user?.isAdmin) && (
                                    <Popconfirm
                                      title="删除这条评论？"
                                      onConfirm={() => void deleteComment(p.id, c.id)}
                                      okText="删除"
                                      cancelText="取消"
                                    >
                                      <Button type="link" danger size="small">
                                        删除
                                      </Button>
                                    </Popconfirm>
                                  )}
                                </Space>
                                <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
                              </div>
                            ))}
                            {!commentLoading[p.id] && (comments[p.id] ?? []).length === 0 && (
                              <Text type="secondary">还没有评论，来聊两句。</Text>
                            )}
                            {user ? (
                              <Space.Compact style={{ width: '100%', marginTop: 8 }}>
                                <Input
                                  value={commentDrafts[p.id] ?? ''}
                                  onChange={(e) =>
                                    setCommentDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))
                                  }
                                  onPressEnter={() => void submitComment(p.id)}
                                  maxLength={300}
                                  placeholder="写下你的评论…"
                                />
                                <Button
                                  type="primary"
                                  loading={commentBusy[p.id]}
                                  disabled={!(commentDrafts[p.id] ?? '').trim()}
                                  onClick={() => void submitComment(p.id)}
                                >
                                  发送
                                </Button>
                              </Space.Compact>
                            ) : (
                              <Button type="link" size="small" onClick={() => navigate('/account')}>
                                登录后评论
                              </Button>
                            )}
                          </div>
                        )}
                        <Space wrap style={{ marginTop: 10 }}>
                          {actions}
                        </Space>
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
          />

          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Text type="secondary">共 {total} 条</Text>
            {nextCursor && (
              <Button loading={loadingMore} onClick={() => void loadPosts(false)}>
                加载更多
              </Button>
            )}
            {!nextCursor && posts.length > 0 && <Text type="secondary">已经到底了</Text>}
          </div>
        </Card>

        {user?.isAdmin && (
          <Card
            style={{ marginTop: 16 }}
            title={`举报审核（${adminItems.length} 组待处理）`}
            extra={
              <Button size="small" loading={adminLoading} onClick={() => void loadReports()}>
                刷新队列
              </Button>
            }
          >
            {adminItems.length === 0 ? (
              <Text type="secondary">当前没有待处理举报。</Text>
            ) : (
              <List
                dataSource={adminItems}
                loading={adminLoading}
                renderItem={(item) => (
                  <List.Item>
                    <div style={{ width: '100%' }}>
                      <Space wrap>
                        <Text strong>{item.post.authorName}</Text>
                        {item.post.status === 'hidden' ? <Tag color="red">已隐藏</Tag> : <Tag color="green">公开</Tag>}
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {new Date(item.latestAt).toLocaleString('zh-CN')}
                        </Text>
                      </Space>
                      <Paragraph style={{ margin: '8px 0', whiteSpace: 'pre-wrap' }}>{item.post.text}</Paragraph>
                      {item.reports.map((report) => (
                        <div key={report.id}>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            举报：{report.reporterName} · {REASON_LABEL[report.reason] ?? report.reason}
                            {report.detail ? ` · ${report.detail}` : ''}
                          </Text>
                        </div>
                      ))}
                      <Space wrap style={{ marginTop: 10 }}>
                        <Button size="small" danger onClick={() => void moderate(item.post.id, 'hide')}>
                          隐藏
                        </Button>
                        {item.post.status === 'hidden' && (
                          <Button size="small" onClick={() => void moderate(item.post.id, 'restore')}>
                            恢复
                          </Button>
                        )}
                        <Popconfirm
                          title="永久删除帖子？"
                          onConfirm={() => void moderate(item.post.id, 'delete')}
                          okText="删除"
                          cancelText="取消"
                        >
                          <Button size="small" danger type="text">
                            删除
                          </Button>
                        </Popconfirm>
                        <Button size="small" onClick={() => void moderate(item.post.id, 'dismiss')}>
                          忽略举报
                        </Button>
                      </Space>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        )}

        {user?.isAdmin && (
          <Card
            style={{ marginTop: 16 }}
            title={`申诉审核（${adminAppeals.length} 组待处理）`}
            extra={
              <Button size="small" loading={adminAppealsLoading} onClick={() => void loadAdminAppeals()}>
                刷新队列
              </Button>
            }
          >
            {adminAppeals.length === 0 ? (
              <Text type="secondary">当前没有待处理申诉。</Text>
            ) : (
              <List
                dataSource={adminAppeals}
                loading={adminAppealsLoading}
                renderItem={(item) => (
                  <List.Item>
                    <div style={{ width: '100%' }}>
                      <Space wrap>
                        <Text strong>{item.post.authorName}</Text>
                        {item.post.status === 'hidden' ? <Tag color="red">已隐藏</Tag> : <Tag color="green">公开</Tag>}
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {new Date(item.appeal.createdAt).toLocaleString('zh-CN')}
                        </Text>
                      </Space>
                      <Paragraph style={{ margin: '8px 0', whiteSpace: 'pre-wrap' }}>{item.post.text}</Paragraph>
                      <Paragraph type="secondary" style={{ margin: '0 0 8px' }}>
                        申诉说明：{item.appeal.text}
                      </Paragraph>
                      <Space wrap>
                        <Button size="small" type="primary" onClick={() => void moderateAppeal(item.appeal.id, 'accept')}>
                          通过并恢复
                        </Button>
                        <Popconfirm
                          title="驳回这条申诉？"
                          onConfirm={() => void moderateAppeal(item.appeal.id, 'reject')}
                          okText="驳回"
                          cancelText="取消"
                        >
                          <Button size="small" danger>
                            驳回
                          </Button>
                        </Popconfirm>
                      </Space>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        )}

        <Modal
          title="举报帖子"
          open={Boolean(reportTarget)}
          onCancel={() => setReportTarget(null)}
          onOk={() => void submitReport()}
          okText="提交举报"
          cancelText="取消"
          confirmLoading={reportBusy}
        >
          <Paragraph type="secondary">
            举报会进入管理员审核队列；3 个不同用户举报后帖子会自动隐藏等待审核。
          </Paragraph>
          <Radio.Group value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
            <Space orientation="vertical">
              {Object.entries(REASON_LABEL).map(([value, label]) => (
                <Radio key={value} value={value}>
                  {label}
                </Radio>
              ))}
            </Space>
          </Radio.Group>
          <Input.TextArea
            style={{ marginTop: 12 }}
            rows={3}
            maxLength={500}
            showCount
            value={reportDetail}
            onChange={(e) => setReportDetail(e.target.value)}
            placeholder="补充说明（可选）"
          />
        </Modal>

        <Modal
          title="提交申诉"
          open={Boolean(appealTarget)}
          onCancel={() => setAppealTarget(null)}
          onOk={() => void submitAppeal()}
          okText="提交申诉"
          cancelText="取消"
          confirmLoading={appealBusy}
          okButtonProps={{ disabled: !appealText.trim() }}
        >
          <Paragraph type="secondary">
            帖子当前处于隐藏状态。请说明为什么认为这是误判，管理员会在申诉队列中处理。
          </Paragraph>
          {appealTarget?.postText && (
            <Paragraph type="secondary" style={{ background: 'rgba(0,0,0,0.03)', padding: 8, borderRadius: 6 }}>
              原帖：{appealTarget.postText}
            </Paragraph>
          )}
          <Input.TextArea
            rows={4}
            maxLength={500}
            showCount
            value={appealText}
            onChange={(e) => setAppealText(e.target.value)}
            placeholder="例如：帖子是正常讨论，被误判为广告……"
          />
        </Modal>

        <Paragraph type="secondary" style={{ marginTop: 16 }}>
          想提交课程建议或坏测试案例？也可以到 GitHub Issues：
          <a href="https://github.com/zhangzhengyang27/vitest-playground/issues" target="_blank" rel="noreferrer">
            {' '}
            zhangzhengyang27/vitest-playground
          </a>
        </Paragraph>
      </section>
    </AppLayout>
  );
}
