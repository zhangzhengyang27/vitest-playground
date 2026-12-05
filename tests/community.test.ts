import { afterEach, describe, expect, it } from 'vitest';
import {
  decorateNotifications,
  decoratePosts,
  filterVisiblePosts,
  paginatePosts,
  parseCursor,
  type CommunityAppeal,
  type CommunityComment,
  type CommunityLike,
  type CommunityNotification,
  type CommunityPost,
} from '../communityStore';
import { isAdminEmail } from '../auth';

function makePosts(count: number): CommunityPost[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p_${String(count - i).padStart(3, '0')}`,
    authorId: 'u1',
    authorName: 'tester',
    text: `post ${i}`,
    createdAt: 10_000 - i,
    status: 'visible',
  }));
}

describe('社区游标分页', () => {
  it('每页 limit 条，最后一页没有 nextCursor，三页拼起来无重复无遗漏', () => {
    const posts = makePosts(25);
    const first = paginatePosts(posts, null, 10);
    expect(first.posts).toHaveLength(10);
    expect(first.nextCursor).toBe('9991:p_016');

    const second = paginatePosts(posts, first.nextCursor, 10);
    expect(second.posts).toHaveLength(10);
    expect(second.nextCursor).not.toBeNull();

    const third = paginatePosts(posts, second.nextCursor, 10);
    expect(third.posts).toHaveLength(5);
    expect(third.nextCursor).toBeNull();

    const ids = [...first.posts, ...second.posts, ...third.posts].map((p) => p.id);
    expect(new Set(ids).size).toBe(25);
  });

  it('游标对应帖子被删除后仍按时间继续，不会从头发送', () => {
    const posts = makePosts(6);
    const deletedCursor = '9997:p_003';
    const page = paginatePosts(posts, deletedCursor, 10);
    expect(page.posts.map((p) => p.id)).toEqual(['p_002', 'p_001']);
  });

  it('拒绝非法游标，但从第一页开始而不是抛错', () => {
    expect(parseCursor('bad')).toBeNull();
    expect(parseCursor('abc:p_1')).toBeNull();
    expect(parseCursor('123:p_1')).toEqual({ at: 123, id: 'p_1' });
    expect(paginatePosts(makePosts(3), 'bad', 2).posts).toHaveLength(2);
  });

  it('隐藏帖子不进入公开列表，但保留在底层数据里供审核', () => {
    const posts = makePosts(3);
    posts[1] = { ...posts[1], status: 'hidden' };
    expect(filterVisiblePosts(posts).map((p) => p.id)).toEqual(['p_003', 'p_001']);
  });
});

describe('社区点赞与评论计数', () => {
  it('按帖子聚合点赞/评论，并标记当前用户是否已点赞', () => {
    const posts = makePosts(2);
    const comments: CommunityComment[] = [
      { id: 'c1', postId: 'p_002', authorId: 'u1', authorName: 'a', text: '一', createdAt: 1 },
      { id: 'c2', postId: 'p_002', authorId: 'u2', authorName: 'b', text: '二', createdAt: 2 },
    ];
    const likes: CommunityLike[] = [
      { postId: 'p_002', userId: 'u1', createdAt: 1 },
      { postId: 'p_002', userId: 'u2', createdAt: 2 },
      { postId: 'p_001', userId: 'u2', createdAt: 3 },
    ];
    const views = decoratePosts(posts, comments, likes, 'u1');
    expect(views.find((p) => p.id === 'p_002')).toMatchObject({
      likeCount: 2,
      commentCount: 2,
      likedByMe: true,
    });
    expect(views.find((p) => p.id === 'p_001')).toMatchObject({
      likeCount: 1,
      commentCount: 0,
      likedByMe: false,
    });
  });
});

describe('社区管理员识别', () => {
  const previous = process.env.COMMUNITY_ADMIN_EMAILS;

  afterEach(() => {
    if (previous === undefined) delete process.env.COMMUNITY_ADMIN_EMAILS;
    else process.env.COMMUNITY_ADMIN_EMAILS = previous;
  });

  it('逗号分隔、大小写不敏感；未配置时任何人都不是管理员', () => {
    process.env.COMMUNITY_ADMIN_EMAILS = 'Admin@Example.com, teacher@example.com';
    expect(isAdminEmail('admin@example.com')).toBe(true);
    expect(isAdminEmail('TEACHER@example.com')).toBe(true);
    expect(isAdminEmail('student@example.com')).toBe(false);

    delete process.env.COMMUNITY_ADMIN_EMAILS;
    expect(isAdminEmail('admin@example.com')).toBe(false);
  });
});

describe('社区通知与申诉状态', () => {
  const post: CommunityPost = {
    id: 'p_001',
    authorId: 'u1',
    authorName: 'tester',
    text: '一条被隐藏的帖子',
    createdAt: 1,
    status: 'hidden',
  };

  function notice(id: string, type: CommunityNotification['type'], createdAt: number): CommunityNotification {
    return { id, userId: 'u1', type, message: type, postId: 'p_001', createdAt };
  }

  function appeal(id: string, createdAt: number, status: CommunityAppeal['status']): CommunityAppeal {
    return {
      id,
      postId: 'p_001',
      authorId: 'u1',
      authorName: 'tester',
      text: '请复核',
      createdAt,
      status,
    };
  }

  it('只有最新一条隐藏通知可申诉；待处理申诉会锁住入口', () => {
    const items = decorateNotifications(
      [
        notice('n1', 'post-hidden', 100),
        notice('n2', 'post-restored', 200),
        notice('n3', 'post-hidden', 300),
        notice('n4', 'post-hidden', 400),
      ],
      [post],
      [appeal('a1', 450, 'pending')],
      'u1',
    );
    expect(items.find((n) => n.id === 'n4')?.canAppeal).toBe(false);
    expect(items.find((n) => n.id === 'n4')?.appealStatus).toBe('pending');
    expect(items.find((n) => n.id === 'n3')?.canAppeal).toBe(false);
    expect(items.find((n) => n.id === 'n3')?.appealStatus).toBeNull();
  });

  it('申诉被驳回后，新的隐藏通知可以重新申诉', () => {
    const items = decorateNotifications(
      [notice('n1', 'post-hidden', 300), notice('n2', 'post-hidden', 400)],
      [post],
      [appeal('a1', 350, 'rejected')],
      'u1',
    );
    expect(items.find((n) => n.id === 'n2')?.canAppeal).toBe(true);
    expect(items.find((n) => n.id === 'n1')?.canAppeal).toBe(false);
  });
});
