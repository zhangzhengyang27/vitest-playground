/**
 * 单实例社区后端。
 *
 * - GET  /api/community?limit=20&cursor=<createdAt:id>  公开游标分页（含点赞/评论计数）
 * - POST /api/community {text}                          登录发帖
 * - DELETE /api/community?id=...                        作者删帖
 * - POST /api/community/like {postId,liked}             登录点赞/取消
 * - GET  /api/community/comments?postId=...             公开评论列表
 * - POST /api/community/comment {postId,text}           登录评论（站内通知作者）
 * - DELETE /api/community/comment?id=...                评论作者/帖子作者/管理员删除
 * - POST /api/community/report {postId,reason,detail?}  登录举报
 * - GET  /api/community/reports                         管理员举报队列
 * - POST /api/community/moderate {postId,action}        管理员隐藏/恢复/删除/忽略
 *
 * 存储 .data/community/*.json；公开生产应换数据库并接审核系统。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getSessionUser } from './auth';
import { appendAudit } from './audit';

const DATA_DIR = path.join(process.cwd(), '.data', 'community');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');
const APPEALS_FILE = path.join(DATA_DIR, 'appeals.json');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const LIKES_FILE = path.join(DATA_DIR, 'likes.json');
const SEED_MARKER = path.join(DATA_DIR, '.seeded');
const MAX_POSTS = 200;
const MAX_REPORTS = 1000;
const MAX_NOTIFICATIONS = 500;
const MAX_APPEALS = 500;
const MAX_COMMENTS = 2000;
const MAX_LIKES = 5000;
const PAGE_SIZE = 20;
const COMMENTS_PAGE_SIZE = 50;
const COMMENT_INTERVAL = 3000;
const AUTO_HIDE_REPORTS = 3;
const REASONS = new Set(['spam', 'abuse', 'off-topic', 'other']);

const SEED_POSTS: Array<Pick<CommunityPost, 'id' | 'authorId' | 'authorName' | 'text'>> = [
  {
    id: 'seed-welcome',
    authorId: 'system',
    authorName: 'StackGym 教练',
    text: `欢迎来到 StackGym 学习社区 👋

这里可以：
· 贴出你卡住的测试/报错，附上最小复现代码
· 分享今天完成的一节课或一个项目
· 找同轨道的学习搭子

提问模板：
1. 我在哪一节、想做什么
2. 期望结果与实际结果
3. 报错全文或最小代码

先读规则再发帖：不泄露密钥、不人身攻击、不刷屏。`,
  },
  {
    id: 'seed-weekly-challenge',
    authorId: 'system',
    authorName: 'StackGym 教练',
    text: `本周挑战：给一个登录表单写 3 个测试

要求：
· 邮箱格式错误时显示字段错误
· 密码少于 8 位时阻止提交
· 合法输入调用一次 onSubmit

可以先用前端应用篇的 validateSignup 练手，再把测试贴到评论区。`,
  },
  {
    id: 'seed-roadmap',
    authorId: 'system',
    authorName: 'StackGym 教练',
    text: `四条轨道怎么选？

· 想转前端：HTML/CSS/JS/TS → React → Next.js → Vitest/Playwright
· 想转测试：前端基础 → Vitest 76 节 → 三个测试出口项目
· 想转后端：Python 30 节核心 → FastAPI/PostgreSQL → Capstone
· 想走 Java：Java 40 节 → Spring Boot 10 节 → MySQL 项目

不用四条全学。先选一条能做完的，再补第二语言。`,
  },
  {
    id: 'seed-portfolio',
    authorId: 'system',
    authorName: 'StackGym 教练',
    text: `作品集里怎么讲测试项目？

不要只写“用了 Vitest”。按这个结构讲：
· 项目目标：质量门禁/组件库/API 契约
· 关键决策：为什么这样分层、为什么选这个断言
· 失败案例：抓到过什么真实 bug
· 结果：验收项、覆盖率、CI 阻断效果

三个测试出口项目 + 一个全栈 Capstone，已经能支撑一轮初中级面试。`,
  },
];


export type PostStatus = 'visible' | 'hidden';

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
  status?: PostStatus;
  hiddenAt?: number;
  hiddenBy?: string;
}

export interface CommunityReport {
  id: string;
  postId: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  detail?: string;
  createdAt: number;
  status: 'pending' | 'resolved' | 'dismissed';
  resolvedAt?: number;
  resolvedBy?: string;
  resolutionNote?: string;
}

export type NotificationType =
  | 'post-hidden'
  | 'post-restored'
  | 'post-deleted'
  | 'post-comment'
  | 'appeal-accepted'
  | 'appeal-rejected';

export interface CommunityNotification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  postId?: string;
  postText?: string;
  createdAt: number;
  readAt?: number;
}

export interface CommunityAppeal {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
  status: 'pending' | 'accepted' | 'rejected';
  resolvedAt?: number;
  resolvedBy?: string;
  resolutionNote?: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: number;
}

export interface CommunityLike {
  postId: string;
  userId: string;
  createdAt: number;
}

export interface CommunityPostView extends CommunityPost {
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 16 * 1024) {
        req.destroy();
        reject(new Error('请求体过大'));
      }
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(data || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('请求体必须是对象');
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

function readJson<T>(file: string, fallback: T): T {
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
    return raw;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, value: unknown) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

function readPosts(): CommunityPost[] {
  const exists = fs.existsSync(POSTS_FILE);
  const posts = readJson<CommunityPost[]>(POSTS_FILE, []);
  if (!Array.isArray(posts)) return [];
  if (!exists && posts.length === 0) {
    const now = Date.now();
    const seeded = SEED_POSTS.map((post, index) => ({
      ...post,
      createdAt: now - index * 60_000,
      status: 'visible' as const,
    }));
    writePosts(seeded);
    fs.writeFileSync(SEED_MARKER, '1', 'utf-8');
    return seeded;
  }
  if (!fs.existsSync(SEED_MARKER)) {
    if (posts.length === 0) {
      const now = Date.now();
      const seeded = SEED_POSTS.map((post, index) => ({
        ...post,
        createdAt: now - index * 60_000,
        status: 'visible' as const,
      }));
      writePosts(seeded);
      fs.writeFileSync(SEED_MARKER, '1', 'utf-8');
      return seeded;
    }
    fs.writeFileSync(SEED_MARKER, '1', 'utf-8');
  }
  return posts;
}

function writePosts(posts: CommunityPost[]) {
  writeJson(POSTS_FILE, posts);
}

function readReports(): CommunityReport[] {
  const reports = readJson<CommunityReport[]>(REPORTS_FILE, []);
  return Array.isArray(reports) ? reports : [];
}

function writeReports(reports: CommunityReport[]) {
  writeJson(REPORTS_FILE, reports.slice(0, MAX_REPORTS));
}

function readNotifications(): CommunityNotification[] {
  const items = readJson<CommunityNotification[]>(NOTIFICATIONS_FILE, []);
  return Array.isArray(items) ? items : [];
}

function writeNotifications(items: CommunityNotification[]) {
  writeJson(NOTIFICATIONS_FILE, items.slice(0, MAX_NOTIFICATIONS));
}

function pushNotification(
  userId: string,
  type: NotificationType,
  message: string,
  post?: CommunityPost,
) {
  const item: CommunityNotification = {
    id: `n_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
    userId,
    type,
    message,
    postId: post?.id,
    postText: post?.text.slice(0, 120),
    createdAt: Date.now(),
  };
  writeNotifications([item, ...readNotifications()].slice(0, MAX_NOTIFICATIONS));
}

function readAppeals(): CommunityAppeal[] {
  const items = readJson<CommunityAppeal[]>(APPEALS_FILE, []);
  return Array.isArray(items) ? items : [];
}

function writeAppeals(items: CommunityAppeal[]) {
  writeJson(APPEALS_FILE, items.slice(0, MAX_APPEALS));
}

function readComments(): CommunityComment[] {
  const items = readJson<CommunityComment[]>(COMMENTS_FILE, []);
  return Array.isArray(items) ? items : [];
}

function writeComments(items: CommunityComment[]) {
  writeJson(COMMENTS_FILE, items.slice(0, MAX_COMMENTS));
}

function readLikes(): CommunityLike[] {
  const items = readJson<CommunityLike[]>(LIKES_FILE, []);
  return Array.isArray(items) ? items : [];
}

function writeLikes(items: CommunityLike[]) {
  writeJson(LIKES_FILE, items.slice(0, MAX_LIKES));
}

export function decoratePosts(
  posts: CommunityPost[],
  comments: CommunityComment[],
  likes: CommunityLike[],
  viewerId: string,
): CommunityPostView[] {
  const likeCounts = new Map<string, number>();
  const commentCounts = new Map<string, number>();
  const liked = new Set<string>();
  for (const like of likes) {
    likeCounts.set(like.postId, (likeCounts.get(like.postId) ?? 0) + 1);
    if (viewerId && like.userId === viewerId) liked.add(like.postId);
  }
  for (const comment of comments) {
    commentCounts.set(comment.postId, (commentCounts.get(comment.postId) ?? 0) + 1);
  }
  return posts.map((post) => ({
    ...post,
    likeCount: likeCounts.get(post.id) ?? 0,
    commentCount: commentCounts.get(post.id) ?? 0,
    likedByMe: liked.has(post.id),
  }));
}

function postViews(posts: CommunityPost[], viewerId: string): CommunityPostView[] {
  return decoratePosts(posts, readComments(), readLikes(), viewerId);
}

function sortPosts(posts: CommunityPost[]): CommunityPost[] {
  return [...posts].sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
}

export function filterVisiblePosts(posts: CommunityPost[]): CommunityPost[] {
  return sortPosts(posts.filter((p) => p.status !== 'hidden'));
}

function visiblePosts(): CommunityPost[] {
  return filterVisiblePosts(readPosts());
}

function cursorOf(post: CommunityPost): string {
  return `${post.createdAt}:${post.id}`;
}

export function parseCursor(value: string): { at: number; id: string } | null {
  const index = value.indexOf(':');
  if (index < 1) return null;
  const at = Number(value.slice(0, index));
  const id = value.slice(index + 1);
  if (!Number.isFinite(at) || !id) return null;
  return { at, id };
}

export function paginatePosts(posts: CommunityPost[], cursor: string | null, limit: number) {
  let start = 0;
  if (cursor) {
    const parsed = parseCursor(cursor);
    if (parsed) {
      const exact = posts.findIndex((p) => p.createdAt === parsed.at && p.id === parsed.id);
      if (exact >= 0) {
        start = exact + 1;
      } else {
        start = posts.findIndex(
          (p) => p.createdAt < parsed.at || (p.createdAt === parsed.at && p.id < parsed.id),
        );
        if (start < 0) start = posts.length;
      }
    }
  }
  const page = posts.slice(start, start + limit);
  const nextCursor = start + limit < posts.length && page.length ? cursorOf(page[page.length - 1]) : null;
  return { posts: page, nextCursor };
}

function groupPendingReports() {
  const posts = new Map(readPosts().map((post) => [post.id, post]));
  const groups = new Map<string, { post: CommunityPost; reports: CommunityReport[]; latestAt: number }>();
  for (const report of readReports().filter((r) => r.status === 'pending').sort((a, b) => b.createdAt - a.createdAt)) {
    const post = posts.get(report.postId);
    if (!post) continue;
    const existing = groups.get(report.postId);
    if (existing) {
      existing.reports.push(report);
      existing.latestAt = Math.max(existing.latestAt, report.createdAt);
    } else {
      groups.set(report.postId, { post, reports: [report], latestAt: report.createdAt });
    }
  }
  return [...groups.values()].sort((a, b) => b.latestAt - a.latestAt);
}

function groupPendingAppeals() {
  const posts = new Map(readPosts().map((post) => [post.id, post]));
  const items: Array<{ appeal: CommunityAppeal; post: CommunityPost }> = [];
  for (const appeal of readAppeals().filter((a) => a.status === 'pending').sort((a, b) => b.createdAt - a.createdAt)) {
    const post = posts.get(appeal.postId);
    if (post) items.push({ appeal, post });
  }
  return items;
}

export function decorateNotifications(
  notifications: CommunityNotification[],
  posts: CommunityPost[],
  appeals: CommunityAppeal[],
  userId: string,
) {
  const postsById = new Map(posts.map((post) => [post.id, post]));
  const shownHiddenForPost = new Set<string>();
  return notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 30)
    .map((n) => {
      const post = n.postId ? postsById.get(n.postId) : undefined;
      const appeal = n.postId
        ? appeals
            .filter((a) => a.postId === n.postId && a.authorId === userId)
            .sort((a, b) => b.createdAt - a.createdAt)[0]
        : undefined;
      const appealForNotice = appeal && appeal.createdAt >= n.createdAt ? appeal : undefined;
      const isLatestHiddenNotice =
        n.type === 'post-hidden' && n.postId !== undefined && !shownHiddenForPost.has(n.postId);
      if (n.type === 'post-hidden' && n.postId) shownHiddenForPost.add(n.postId);
      const noticeAppeal = isLatestHiddenNotice ? appealForNotice : undefined;
      return {
        ...n,
        canAppeal:
          isLatestHiddenNotice && post?.status === 'hidden' && !noticeAppeal,
        appealStatus: noticeAppeal?.status ?? null,
      };
    });
}

function listNotifications(userId: string) {
  const items = decorateNotifications(readNotifications(), readPosts(), readAppeals(), userId);
  return { notifications: items, unread: items.filter((n) => !n.readAt).length };
}

const lastPostAt = new Map<string, number>();
const lastCommentAt = new Map<string, number>();

export async function handleCommunity(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const segments = url.pathname.split('/').filter(Boolean);
  const action = segments.at(-1) ?? '';
  const parent = segments.at(-2) ?? '';
  const isAppealModerate = action === 'moderate' && parent === 'appeal';
  const user = await getSessionUser(req);

  if (req.method === 'GET' && action === 'reports') {
    if (!user?.isAdmin) {
      sendJson(res, user ? 403 : 401, { error: user ? '仅管理员可查看举报队列' : '请先登录' });
      return;
    }
    const items = groupPendingReports();
    sendJson(res, 200, { items, pendingCount: items.length });
    return;
  }

  if (req.method === 'GET' && action === 'notifications') {
    if (!user) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }
    sendJson(res, 200, listNotifications(user.id));
    return;
  }

  if (req.method === 'POST' && action === 'read' && parent === 'notifications') {
    if (!user) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }
    let body: Record<string, unknown> = {};
    try {
      body = await readBody(req);
    } catch {
      // 空 body 视为全部已读
    }
    const id = typeof body.id === 'string' ? body.id : '';
    const now = Date.now();
    const items = readNotifications().map((n) =>
      n.userId === user.id && !n.readAt && (!id || n.id === id) ? { ...n, readAt: now } : n,
    );
    writeNotifications(items);
    sendJson(res, 200, { ok: true, unread: items.filter((n) => n.userId === user.id && !n.readAt).length });
    return;
  }

  if (req.method === 'GET' && action === 'appeals') {
    if (!user?.isAdmin) {
      sendJson(res, user ? 403 : 401, { error: user ? '仅管理员可查看申诉队列' : '请先登录' });
      return;
    }
    const items = groupPendingAppeals();
    sendJson(res, 200, { items, pendingCount: items.length });
    return;
  }

  if (req.method === 'GET' && !action) {
    const limitRaw = Number(url.searchParams.get('limit') ?? PAGE_SIZE);
    const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.trunc(limitRaw), 1), 50) : PAGE_SIZE;
    const cursor = url.searchParams.get('cursor');
    const all = visiblePosts();
    const page = paginatePosts(all, cursor, limit);
    sendJson(res, 200, {
      ...page,
      posts: postViews(page.posts, user?.id ?? ''),
      total: all.length,
      limit,
    });
    return;
  }

  if (req.method === 'GET' && action === 'comments') {
    const postId = url.searchParams.get('postId') ?? '';
    if (!postId) {
      sendJson(res, 400, { error: '缺少 postId' });
      return;
    }
    const post = readPosts().find((p) => p.id === postId && p.status !== 'hidden');
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在或不可见' });
      return;
    }
    const all = readComments().filter((c) => c.postId === postId);
    const comments = all
      .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
      .slice(-COMMENTS_PAGE_SIZE);
    sendJson(res, 200, { comments, total: all.length });
    return;
  }

  if (req.method === 'POST' && action === 'like') {
    if (!user) {
      sendJson(res, 401, { error: '点赞需要先登录' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const postId = typeof body.postId === 'string' ? body.postId : '';
    const liked = body.liked;
    if (typeof liked !== 'boolean') {
      sendJson(res, 400, { error: 'liked 必须是布尔值' });
      return;
    }
    const post = readPosts().find((p) => p.id === postId && p.status !== 'hidden');
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在或不可见' });
      return;
    }
    const likes = readLikes();
    const existing = likes.find((like) => like.postId === postId && like.userId === user.id);
    let nextLikes = likes;
    if (liked && !existing) {
      nextLikes = [{ postId, userId: user.id, createdAt: Date.now() }, ...likes].slice(0, MAX_LIKES);
    } else if (!liked && existing) {
      nextLikes = likes.filter((like) => !(like.postId === postId && like.userId === user.id));
    }
    if (nextLikes !== likes) writeLikes(nextLikes);
    const likeCount = nextLikes.filter((like) => like.postId === postId).length;
    sendJson(res, 200, { liked: Boolean(liked && (nextLikes.some((l) => l.postId === postId && l.userId === user.id))), likeCount });
    return;
  }

  if (req.method === 'POST' && action === 'comment') {
    if (!user) {
      sendJson(res, 401, { error: '评论需要先登录' });
      return;
    }
    const now = Date.now();
    if (now - (lastCommentAt.get(user.id) ?? 0) < COMMENT_INTERVAL) {
      sendJson(res, 429, { error: '评论太快，请稍后再试' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const postId = typeof body.postId === 'string' ? body.postId : '';
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 300) : '';
    if (!text) {
      sendJson(res, 400, { error: '评论不能为空' });
      return;
    }
    const post = readPosts().find((p) => p.id === postId && p.status !== 'hidden');
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在或不可见' });
      return;
    }
    const comment: CommunityComment = {
      id: `c_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      postId,
      authorId: user.id,
      authorName: user.name,
      text,
      createdAt: now,
    };
    writeComments([comment, ...readComments()].slice(0, MAX_COMMENTS));
    lastCommentAt.set(user.id, now);
    appendAudit(user.id, 'community.comment', `${postId} / ${comment.id}`);
    if (post.authorId !== user.id) {
      pushNotification(
        post.authorId,
        'post-comment',
        `${user.name} 评论了你的帖子：${text.slice(0, 80)}`,
        post,
      );
    }
    sendJson(res, 201, { comment });
    return;
  }

  if (req.method === 'DELETE' && action === 'comment') {
    if (!user) {
      sendJson(res, 401, { error: '请先登录' });
      return;
    }
    const id = url.searchParams.get('id') ?? '';
    const comment = readComments().find((c) => c.id === id);
    if (!comment) {
      sendJson(res, 404, { error: '评论不存在' });
      return;
    }
    const post = readPosts().find((p) => p.id === comment.postId);
    if (comment.authorId !== user.id && post?.authorId !== user.id && !user.isAdmin) {
      sendJson(res, 403, { error: '无权删除这条评论' });
      return;
    }
    writeComments(readComments().filter((c) => c.id !== id));
    appendAudit(user.id, 'community.comment_delete', id);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === 'POST' && action === 'appeal') {
    if (!user) {
      sendJson(res, 401, { error: '申诉需要先登录' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const postId = typeof body.postId === 'string' ? body.postId : '';
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
    if (!text) {
      sendJson(res, 400, { error: '申诉说明不能为空' });
      return;
    }
    const post = readPosts().find((p) => p.id === postId);
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在' });
      return;
    }
    if (post.authorId !== user.id) {
      sendJson(res, 403, { error: '只能申诉自己的帖子' });
      return;
    }
    if (post.status !== 'hidden') {
      sendJson(res, 400, { error: '帖子当前无需申诉' });
      return;
    }
    if (readAppeals().some((a) => a.postId === postId && a.status === 'pending')) {
      sendJson(res, 409, { error: '该帖子已有待处理申诉' });
      return;
    }
    const appeal: CommunityAppeal = {
      id: `a_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      postId,
      authorId: user.id,
      authorName: user.name,
      text,
      createdAt: Date.now(),
      status: 'pending',
    };
    writeAppeals([appeal, ...readAppeals()].slice(0, MAX_APPEALS));
    appendAudit(user.id, 'community.appeal', postId);
    sendJson(res, 201, { appeal });
    return;
  }

  if (req.method === 'POST' && action === 'report') {
    if (!user) {
      sendJson(res, 401, { error: '举报需要先登录' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const postId = typeof body.postId === 'string' ? body.postId : '';
    const reason = typeof body.reason === 'string' ? body.reason : '';
    const detail = typeof body.detail === 'string' ? body.detail.trim().slice(0, 500) : '';
    if (!REASONS.has(reason)) {
      sendJson(res, 400, { error: '举报原因不合法' });
      return;
    }
    const posts = readPosts();
    const post = posts.find((p) => p.id === postId);
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在' });
      return;
    }
    if (post.authorId === user.id) {
      sendJson(res, 400, { error: '不能举报自己的帖子' });
      return;
    }
    if (post.status === 'hidden') {
      sendJson(res, 400, { error: '帖子已被隐藏，无需重复举报' });
      return;
    }
    const reports = readReports();
    if (reports.some((r) => r.postId === postId && r.reporterId === user.id && r.status === 'pending')) {
      sendJson(res, 409, { error: '你已经举报过这条帖子，等待处理中' });
      return;
    }
    const report: CommunityReport = {
      id: `r_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      postId,
      reporterId: user.id,
      reporterName: user.name,
      reason,
      detail,
      createdAt: Date.now(),
      status: 'pending',
    };
    const nextReports = [report, ...reports].slice(0, MAX_REPORTS);
    writeReports(nextReports);
    appendAudit(user.id, 'community.report', `${postId} / ${reason}`);

    const pendingCount = nextReports.filter((r) => r.postId === postId && r.status === 'pending').length;
    if (pendingCount >= AUTO_HIDE_REPORTS) {
      const updated = posts.map((p) =>
        p.id === postId
          ? { ...p, status: 'hidden' as const, hiddenAt: Date.now(), hiddenBy: 'auto' }
          : p,
      );
      writePosts(updated);
      appendAudit(post.authorId, 'community.auto_hide', `${postId} / ${pendingCount} reports`);
      pushNotification(
        post.authorId,
        'post-hidden',
        `你的帖子因 ${pendingCount} 条举报被自动隐藏，等待管理员审核。如认为误判，可提交申诉。`,
        post,
      );
      sendJson(res, 201, { report, autoHidden: true, pendingCount });
      return;
    }
    sendJson(res, 201, { report, autoHidden: false, pendingCount });
    return;
  }

  if (req.method === 'POST' && isAppealModerate) {
    if (!user?.isAdmin) {
      sendJson(res, user ? 403 : 401, { error: user ? '仅管理员可操作' : '请先登录' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const appealId = typeof body.appealId === 'string' ? body.appealId : '';
    const moderation = typeof body.action === 'string' ? body.action : '';
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';
    if (!['accept', 'reject'].includes(moderation)) {
      sendJson(res, 400, { error: '申诉审核动作不合法' });
      return;
    }
    const appeals = readAppeals();
    const appeal = appeals.find((a) => a.id === appealId);
    if (!appeal) {
      sendJson(res, 404, { error: '申诉不存在' });
      return;
    }
    if (appeal.status !== 'pending') {
      sendJson(res, 410, { error: '申诉已处理' });
      return;
    }
    const post = readPosts().find((p) => p.id === appeal.postId);
    if (!post) {
      sendJson(res, 404, { error: '帖子不存在' });
      return;
    }
    const now = Date.now();
    if (moderation === 'accept') {
      writePosts(
        readPosts().map((p) => {
          if (p.id !== post.id) return p;
          const { hiddenAt: _hiddenAt, hiddenBy: _hiddenBy, ...rest } = p;
          return { ...rest, status: 'visible' };
        }),
      );
      writeReports(
        readReports().map((r) =>
          r.postId === post.id && r.status === 'pending'
            ? {
                ...r,
                status: 'resolved' as const,
                resolvedAt: now,
                resolvedBy: user.id,
                resolutionNote: '申诉通过',
              }
            : r,
        ),
      );
      pushNotification(
        appeal.authorId,
        'appeal-accepted',
        '你的申诉已通过，帖子已恢复公开。',
        post,
      );
    } else {
      pushNotification(
        appeal.authorId,
        'appeal-rejected',
        '你的申诉未通过，帖子仍保持隐藏。',
        post,
      );
    }
    writeAppeals(
      appeals.map((a) =>
        a.id === appealId
          ? {
              ...a,
              status: moderation === 'accept' ? ('accepted' as const) : ('rejected' as const),
              resolvedAt: now,
              resolvedBy: user.id,
              resolutionNote: note,
            }
          : a,
      ),
    );
    appendAudit(user.id, 'community.appeal_moderate', `${moderation} ${appealId}`);
    sendJson(res, 200, { ok: true, action: moderation });
    return;
  }

  if (req.method === 'POST' && action === 'moderate') {
    if (!user?.isAdmin) {
      sendJson(res, user ? 403 : 401, { error: user ? '仅管理员可操作' : '请先登录' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const postId = typeof body.postId === 'string' ? body.postId : '';
    const moderation = typeof body.action === 'string' ? body.action : '';
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';
    if (!['hide', 'restore', 'delete', 'dismiss'].includes(moderation)) {
      sendJson(res, 400, { error: '审核动作不合法' });
      return;
    }
    const posts = readPosts();
    const target = posts.find((p) => p.id === postId);
    if (!target) {
      sendJson(res, 404, { error: '帖子不存在' });
      return;
    }
    const now = Date.now();
    let nextPosts = posts;
    if (moderation === 'delete') {
      nextPosts = posts.filter((p) => p.id !== postId);
    } else if (moderation === 'hide') {
      nextPosts = posts.map((p) =>
        p.id === postId ? { ...p, status: 'hidden', hiddenAt: now, hiddenBy: user.id } : p,
      );
    } else if (moderation === 'restore') {
      nextPosts = posts.map((p) => {
        if (p.id !== postId) return p;
        const { hiddenAt: _hiddenAt, hiddenBy: _hiddenBy, ...rest } = p;
        return { ...rest, status: 'visible' };
      });
    }
    if (nextPosts !== posts) writePosts(nextPosts);

    if (moderation === 'hide' && target.status !== 'hidden') {
      pushNotification(
        target.authorId,
        'post-hidden',
        '你的帖子已被管理员隐藏。如认为误判，可在社区通知中提交申诉。',
        target,
      );
    } else if (moderation === 'restore' && target.status === 'hidden') {
      pushNotification(target.authorId, 'post-restored', '你的帖子已恢复公开。', target);
    } else if (moderation === 'delete') {
      pushNotification(target.authorId, 'post-deleted', '你的帖子已被管理员删除。', target);
    }

    if (moderation === 'delete') {
      writeReports(readReports().filter((r) => r.postId !== postId));
      writeAppeals(readAppeals().filter((a) => a.postId !== postId));
      writeComments(readComments().filter((c) => c.postId !== postId));
      writeLikes(readLikes().filter((l) => l.postId !== postId));
    } else {
      const reportStatus = moderation === 'dismiss' ? 'dismissed' : 'resolved';
      writeReports(
        readReports().map((r) =>
          r.postId === postId && r.status === 'pending'
            ? { ...r, status: reportStatus, resolvedAt: now, resolvedBy: user.id, resolutionNote: note }
            : r,
        ),
      );
    }
    appendAudit(user.id, 'community.moderate', `${moderation} ${postId}`);
    sendJson(res, 200, { ok: true, action: moderation });
    return;
  }

  if (!user) {
    sendJson(res, 401, { error: '发帖/删除需要先登录' });
    return;
  }

  if (req.method === 'POST' && !action) {
    const now = Date.now();
    const last = lastPostAt.get(user.id) ?? 0;
    if (now - last < 6_000) {
      sendJson(res, 429, { error: '发帖太快，请稍后再试' });
      return;
    }
    let body: Record<string, unknown>;
    try {
      body = await readBody(req);
    } catch (e) {
      sendJson(res, 400, { error: e instanceof Error ? e.message : '请求无效' });
      return;
    }
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
    if (!text) {
      sendJson(res, 400, { error: '内容不能为空' });
      return;
    }
    const post: CommunityPost = {
      id: `p_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`,
      authorId: user.id,
      authorName: user.name,
      text,
      createdAt: now,
      status: 'visible',
    };
    const posts = [post, ...readPosts()].slice(0, MAX_POSTS);
    writePosts(posts);
    lastPostAt.set(user.id, now);
    appendAudit(user.id, 'community.post', post.id);
    sendJson(res, 201, { post });
    return;
  }

  if (req.method === 'DELETE') {
    const id = url.searchParams.get('id') ?? '';
    const posts = readPosts();
    const target = posts.find((p) => p.id === id);
    if (!target) {
      sendJson(res, 404, { error: '帖子不存在' });
      return;
    }
    if (target.authorId !== user.id) {
      sendJson(res, 403, { error: '只能删除自己的帖子' });
      return;
    }
    writePosts(posts.filter((p) => p.id !== id));
    writeReports(readReports().filter((r) => r.postId !== id));
    writeAppeals(readAppeals().filter((a) => a.postId !== id));
    writeComments(readComments().filter((c) => c.postId !== id));
    writeLikes(readLikes().filter((l) => l.postId !== id));
    appendAudit(user.id, 'community.delete', id);
    sendJson(res, 200, { ok: true });
    return;
  }

  res.statusCode = 405;
  res.end('Method Not Allowed');
}
