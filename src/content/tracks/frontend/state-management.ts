import type { Chapter } from '../../../pages/vitest-learn/types';

export const stateManagementChapter: Chapter = {
  key: 'state-management',
  title: '第十一章：状态管理与数据流',
  description: '从可订阅 Store、选择器、乐观更新到撤销历史，理解状态管理库背后的最小机制。',
  lessons: [
    {
      key: 'store-subscribe',
      title: '11.1 可订阅 Store',
      description:
        '状态管理库的核心不是魔法，而是 getState / setState / subscribe。实现一个带退订能力的极简 Store。',
      code: `export interface Store<T> {
  getState(): T;
  setState(next: T | ((prev: T) => T)): void;
  subscribe(listener: (state: T) => void): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  // TODO: 保存当前状态与监听器；setState 后通知所有订阅者
  return {
    getState: () => initial,
    setState: () => {},
    subscribe: () => () => {},
  };
}
`,
      solution: `export interface Store<T> {
  getState(): T;
  setState(next: T | ((prev: T) => T)): void;
  subscribe(listener: (state: T) => void): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<(state: T) => void>();

  return {
    getState: () => state,
    setState(next) {
      const value = typeof next === 'function' ? (next as (prev: T) => T)(state) : next;
      if (Object.is(value, state)) return;
      state = value;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { createStore } from './lesson';

describe('createStore', () => {
  test('setState 支持值或更新函数，并通知订阅者', () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setState({ count: 1 });
    expect(store.getState()).toEqual({ count: 1 });
    expect(listener).toHaveBeenCalledWith({ count: 1 });

    store.setState((prev) => ({ count: prev.count + 1 }));
    expect(store.getState()).toEqual({ count: 2 });
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    store.setState({ count: 9 });
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { createStore } from './lesson';

describe('createStore 隐藏校验', () => {
  test('相同引用不会产生无意义通知，多个订阅者都能收到', () => {
    const initial = { count: 0 };
    const store = createStore(initial);
    const first = vi.fn();
    const second = vi.fn();
    store.subscribe(first);
    store.subscribe(second);

    store.setState(initial);
    expect(first).not.toHaveBeenCalled();
    expect(second).not.toHaveBeenCalled();

    store.setState({ count: 1 });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });
});
`,
      tips: [
        'Store 只负责保存状态和通知，不负责渲染',
        'setState 支持函数式更新，避免异步更新时读到旧状态',
        'subscribe 必须返回退订函数，否则组件卸载后会泄漏监听器',
      ],
      quiz: [
        {
          question: '发布订阅模式中，subscribe 通常返回什么？',
          options: ['最新状态', '退订函数', 'Promise', '组件实例'],
          answer: 1,
        },
      ],
    },
    {
      key: 'store-selector',
      title: '11.2 选择器与变更通知',
      description:
        '组件只关心自己用到的一小段状态。实现 createSelector，只在选中的值变化时通知订阅者。',
      code: `interface Store<T> {
  getState(): T;
  setState(next: T): void;
  subscribe(listener: (state: T) => void): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<(state: T) => void>();
  return {
    getState: () => state,
    setState(next) {
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function createSelector<T, S>(
  store: Store<T>,
  selector: (state: T) => S,
  equals: (a: S, b: S) => boolean = Object.is,
): { get(): S; subscribe(listener: (value: S) => void): () => void } {
  // TODO: 只在 selector 结果变化时通知
  return { get: () => selector(store.getState()), subscribe: () => () => {} };
}
`,
      solution: `interface Store<T> {
  getState(): T;
  setState(next: T): void;
  subscribe(listener: (state: T) => void): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<(state: T) => void>();
  return {
    getState: () => state,
    setState(next) {
      state = next;
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function createSelector<T, S>(
  store: Store<T>,
  selector: (state: T) => S,
  equals: (a: S, b: S) => boolean = Object.is,
): { get(): S; subscribe(listener: (value: S) => void): () => void } {
  let current = selector(store.getState());

  return {
    get: () => {
      current = selector(store.getState());
      return current;
    },
    subscribe(listener) {
      return store.subscribe((state) => {
        const next = selector(state);
        if (equals(current, next)) return;
        current = next;
        listener(next);
      });
    },
  };
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { createSelector, createStore } from './lesson';

describe('createSelector', () => {
  test('只关心 count 时，name 变化不触发通知', () => {
    const store = createStore({ count: 0, name: 'a' });
    const selectCount = createSelector(store, (state) => state.count);
    const listener = vi.fn();
    const unsubscribe = selectCount.subscribe(listener);

    store.setState({ count: 0, name: 'b' });
    expect(listener).not.toHaveBeenCalled();

    store.setState({ count: 1, name: 'b' });
    expect(listener).toHaveBeenCalledWith(1);
    expect(selectCount.get()).toBe(1);

    unsubscribe();
    store.setState({ count: 2, name: 'b' });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { createSelector, createStore } from './lesson';

describe('createSelector 隐藏校验', () => {
  test('自定义 equals 可以抑制结构相同的结果', () => {
    const store = createStore({ first: 'Ada', last: 'Lovelace' });
    const selectName = createSelector(
      store,
      (state) => ({ name: state.first + ' ' + state.last }),
      (a, b) => a.name === b.name,
    );
    const listener = vi.fn();
    selectName.subscribe(listener);

    store.setState({ first: 'Ada', last: 'Lovelace' });
    expect(listener).not.toHaveBeenCalled();

    store.setState({ first: 'Grace', last: 'Hopper' });
    expect(listener).toHaveBeenCalledWith({ name: 'Grace Hopper' });
  });
});
`,
      tips: [
        '选择器让组件只订阅需要的切片，减少无效渲染',
        '比较函数默认用 Object.is；返回新对象时要传结构比较',
        'selector 应该是纯函数，不要在 selector 里发请求或改状态',
      ],
      quiz: [
        {
          question: '选择器的主要价值是什么？',
          options: ['让状态变多', '只订阅关心的状态切片', '替代所有组件', '自动发请求'],
          answer: 1,
        },
      ],
    },
    {
      key: 'optimistic-update',
      title: '11.3 乐观更新与回滚',
      description:
        '先展示操作成功，再等服务端确认；失败则恢复旧状态。实现 optimisticUpdate，把三个阶段交给 onState 观察。',
      code: `export interface OptimisticResult<T> {
  state: T;
  rolledBack: boolean;
  error?: unknown;
}

export async function optimisticUpdate<T>(
  current: T,
  optimistic: T,
  request: () => Promise<T>,
  onState: (state: T) => void,
): Promise<OptimisticResult<T>> {
  // TODO: 先展示 optimistic；成功后展示服务端结果；失败恢复 current
  return { state: current, rolledBack: false };
}
`,
      solution: `export interface OptimisticResult<T> {
  state: T;
  rolledBack: boolean;
  error?: unknown;
}

export async function optimisticUpdate<T>(
  current: T,
  optimistic: T,
  request: () => Promise<T>,
  onState: (state: T) => void,
): Promise<OptimisticResult<T>> {
  onState(optimistic);
  try {
    const next = await request();
    onState(next);
    return { state: next, rolledBack: false };
  } catch (error) {
    onState(current);
    return { state: current, rolledBack: true, error };
  }
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { optimisticUpdate } from './lesson';

describe('optimisticUpdate', () => {
  test('成功后依次展示乐观值与服务端结果', async () => {
    const states: string[] = [];
    const result = await optimisticUpdate('旧标题', '新标题', async () => '服务端标题', (state) => {
      states.push(state);
    });

    expect(states).toEqual(['新标题', '服务端标题']);
    expect(result.state).toBe('服务端标题');
    expect(result.rolledBack).toBe(false);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { optimisticUpdate } from './lesson';

describe('optimisticUpdate 隐藏校验', () => {
  test('失败时回滚旧值并保留错误', async () => {
    const states: string[] = [];
    const failure = new Error('network down');
    const result = await optimisticUpdate('旧标题', '新标题', async () => {
      throw failure;
    }, (state) => {
      states.push(state);
    });

    expect(states).toEqual(['新标题', '旧标题']);
    expect(result.state).toBe('旧标题');
    expect(result.rolledBack).toBe(true);
    expect(result.error).toBe(failure);
  });
});
`,
      tips: [
        '乐观更新要同时设计成功与失败路径，不能只考虑 happy path',
        '服务端返回的数据通常比本地猜测更可信，成功后再以服务端为准',
        '回滚时要恢复完整快照，避免只恢复部分字段造成状态撕裂',
      ],
      quiz: [
        {
          question: '乐观更新失败后最合理的动作是？',
          options: ['保持假成功', '回滚到操作前状态并提示', '刷新整个浏览器', '忽略错误'],
          answer: 1,
        },
      ],
    },
    {
      key: 'undo-history',
      title: '11.4 撤销与重做历史',
      description:
        '编辑器、表单和画布都需要撤销。实现 createHistory，用 past / present / future 管理时间线。',
      code: `export interface HistoryStore<T> {
  getState(): T;
  push(next: T): void;
  undo(): T;
  redo(): T;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

export function createHistory<T>(initial: T): HistoryStore<T> {
  // TODO: 维护 past、present、future；新 push 会清空 redo
  return {
    getState: () => initial,
    push: () => {},
    undo: () => initial,
    redo: () => initial,
    canUndo: false,
    canRedo: false,
  };
}
`,
      solution: `export interface HistoryStore<T> {
  getState(): T;
  push(next: T): void;
  undo(): T;
  redo(): T;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}

export function createHistory<T>(initial: T): HistoryStore<T> {
  let present = initial;
  let past: T[] = [];
  let future: T[] = [];

  return {
    getState: () => present,
    push(next) {
      past = [...past, present];
      present = next;
      future = [];
    },
    undo() {
      if (past.length === 0) return present;
      const previous = past[past.length - 1];
      past = past.slice(0, -1);
      future = [present, ...future];
      present = previous;
      return present;
    },
    redo() {
      if (future.length === 0) return present;
      const next = future[0];
      future = future.slice(1);
      past = [...past, present];
      present = next;
      return present;
    },
    get canUndo() {
      return past.length > 0;
    },
    get canRedo() {
      return future.length > 0;
    },
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createHistory } from './lesson';

describe('createHistory', () => {
  test('push 后可撤销，撤销后可重做', () => {
    const history = createHistory('A');
    history.push('B');
    history.push('C');
    expect(history.getState()).toBe('C');

    expect(history.undo()).toBe('B');
    expect(history.undo()).toBe('A');
    expect(history.canUndo).toBe(false);

    expect(history.redo()).toBe('B');
    expect(history.redo()).toBe('C');
    expect(history.canRedo).toBe(false);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createHistory } from './lesson';

describe('createHistory 隐藏校验', () => {
  test('撤销后新操作会清空 redo 分支', () => {
    const history = createHistory(0);
    history.push(1);
    history.push(2);
    history.undo();
    history.push(3);

    expect(history.getState()).toBe(3);
    expect(history.canRedo).toBe(false);
    expect(history.redo()).toBe(3);
  });
});
`,
      tips: [
        'past、present、future 三段式是撤销/重做最常见的数据结构',
        '撤销后执行新操作，旧的 future 分支必须丢弃',
        '如果历史会无限增长，需要设置上限或做快照压缩',
      ],
      quiz: [
        {
          question: '撤销后执行新操作，redo 栈应该？',
          options: ['保留', '清空', '倒序', '复制到 undo 栈'],
          answer: 1,
        },
      ],
    },
  ],
};
