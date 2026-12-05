import type { Chapter } from '../../../pages/vitest-learn/types';

export const reactAdvancedChapter: Chapter = {
  key: 'react-advanced',
  title: '第九章：React 进阶模式',
  description: '从自定义 Hook、Effect 清理、Context + Reducer 到错误边界，处理真实 React 应用里的状态与失败。',
  lessons: [
    {
      key: 'react-debounced-value',
      title: '9.1 自定义 Hook：useDebouncedValue',
      description:
        '把“延迟更新”封装成可复用 Hook。实现 useDebouncedValue，在 delay 毫秒内只有最后一次输入会写入返回值。',
      environment: 'jsdom',
      code: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  // TODO: value 变化后启动定时器，到期再 setDebounced；卸载或再次变化时清理
  return debounced;
}
`,
      solution: `import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
`,
      grader: `import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDebouncedValue } from './lesson';

describe('useDebouncedValue', () => {
  afterEach(() => vi.useRealTimers());

  test('延迟到期后才更新值', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: 'a' },
    });

    expect(result.current).toBe('a');
    rerender({ value: 'ab' });
    expect(result.current).toBe('a');

    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe('a');

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('ab');
  });
});
`,
      hiddenGrader: `import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useDebouncedValue } from './lesson';

describe('useDebouncedValue 隐藏校验', () => {
  afterEach(() => vi.useRealTimers());

  test('快速连续输入只保留最后一个值', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 500), {
      initialProps: { value: 'r' },
    });

    rerender({ value: 're' });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: 'react' });
    act(() => vi.advanceTimersByTime(499));
    expect(result.current).toBe('r');

    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe('react');
  });
});
`,
      tips: [
        'Hook 名称必须以 use 开头，才能被 React 的规则检查识别',
        'Effect 返回清理函数，下一次 effect 或卸载时会先执行它',
        '假定时器测试要包在 act 里，让 React 处理状态更新',
      ],
      quiz: [
        {
          question: 'useEffect 返回的函数什么时候执行？',
          options: ['组件首次渲染前', '依赖变化或组件卸载前', '每次 setState 后立即执行', '只在测试中执行'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-effect-fetch',
      title: '9.2 useEffect：请求取消与状态机',
      description:
        '异步请求离开页面后仍可能返回。实现 UserCard，用 AbortController 取消过期请求，并区分 loading、ready、error。',
      environment: 'jsdom',
      code: `import { useEffect, useState, type FC } from 'react';

export interface UserState {
  status: 'loading' | 'ready' | 'error';
  name?: string;
}

export const UserCard: FC<{
  userId: string;
  load: (id: string, signal: AbortSignal) => Promise<string>;
}> = ({ userId, load }) => {
  const [state, setState] = useState<UserState>({ status: 'loading' });
  // TODO: 请求用户，组件卸载或 userId 变化时 abort 旧请求
  return <p>{state.status === 'ready' ? state.name : state.status === 'error' ? '加载失败' : '加载中…'}</p>;
};
`,
      solution: `import { useEffect, useState, type FC } from 'react';

export interface UserState {
  status: 'loading' | 'ready' | 'error';
  name?: string;
}

export const UserCard: FC<{
  userId: string;
  load: (id: string, signal: AbortSignal) => Promise<string>;
}> = ({ userId, load }) => {
  const [state, setState] = useState<UserState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    load(userId, controller.signal)
      .then((name) => {
        if (!controller.signal.aborted) setState({ status: 'ready', name });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });

    return () => controller.abort();
  }, [userId, load]);

  return <p>{state.status === 'ready' ? state.name : state.status === 'error' ? '加载失败' : '加载中…'}</p>;
};
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserCard } from './lesson';

describe('UserCard', () => {
  test('加载成功后显示用户名，并传递 userId 与 signal', async () => {
    const load = vi.fn(async () => 'Ada');
    render(<UserCard userId="u1" load={load} />);

    expect(screen.getByText('加载中…')).toBeTruthy();
    expect(await screen.findByText('Ada')).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(1);
    expect(load.mock.calls[0][0]).toBe('u1');
    expect(load.mock.calls[0][1]).toBeInstanceOf(AbortSignal);
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UserCard } from './lesson';

describe('UserCard 隐藏校验', () => {
  test('切换用户后旧请求的结果不会覆盖新用户', async () => {
    let resolveFirst: (value: string) => void = () => {};
    const load = vi.fn((id: string, signal: AbortSignal) => {
      if (id === 'u1') {
        return new Promise<string>((resolve, reject) => {
          resolveFirst = resolve;
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        });
      }
      return Promise.resolve('Grace');
    });

    const { rerender } = render(<UserCard userId="u1" load={load} />);
    rerender(<UserCard userId="u2" load={load} />);

    expect(await screen.findByText('Grace')).toBeTruthy();
    resolveFirst('Ada');
    await Promise.resolve();
    expect(screen.queryByText('Ada')).toBeNull();
  });
});
`,
      tips: [
        '每次 Effect 创建自己的 AbortController，清理函数负责 abort',
        '请求返回后先检查 signal.aborted，避免把过期结果写进新页面',
        'loading / ready / error 是比多个布尔值更不容易出错的状态模型',
      ],
      quiz: [
        {
          question: 'Effect 清理函数最适合用来做什么？',
          options: ['修改全局变量', '取消订阅、定时器或请求', '替代所有错误处理', '强制组件刷新'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-context-reducer',
      title: '9.3 Context + useReducer：购物车',
      description:
        '把跨层共享状态收进 Provider。实现 CartProvider 与 useCart，用 reducer 管理加入、移除和清空，并计算总价。',
      environment: 'jsdom',
      code: `import { createContext, useContext, useReducer, type FC, type ReactNode } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

type Action =
  | { type: 'add'; item: Omit<CartItem, 'qty'> }
  | { type: 'remove'; id: string }
  | { type: 'clear' };

export function cartReducer(state: CartItem[], action: Action): CartItem[] {
  // TODO: add 已存在时 qty+1；remove 按 id 删除；clear 清空
  return state;
}

interface CartValue {
  items: CartItem[];
  total: number;
  add: (item: Omit<CartItem, 'qty'>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [items, dispatch] = useReducer(cartReducer, []);
  const total = 0;
  return (
    <CartContext.Provider
      value={{
        items,
        total,
        add: (item) => dispatch({ type: 'add', item }),
        remove: (id) => dispatch({ type: 'remove', id }),
        clear: () => dispatch({ type: 'clear' }),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart 必须在 CartProvider 内使用');
  return value;
}
`,
      solution: `import { createContext, useContext, useReducer, type FC, type ReactNode } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

type Action =
  | { type: 'add'; item: Omit<CartItem, 'qty'> }
  | { type: 'remove'; id: string }
  | { type: 'clear' };

export function cartReducer(state: CartItem[], action: Action): CartItem[] {
  if (action.type === 'add') {
    const found = state.find((item) => item.id === action.item.id);
    if (found) {
      return state.map((item) =>
        item.id === action.item.id ? { ...item, qty: item.qty + 1 } : item,
      );
    }
    return [...state, { ...action.item, qty: 1 }];
  }
  if (action.type === 'remove') return state.filter((item) => item.id !== action.id);
  return [];
}

interface CartValue {
  items: CartItem[];
  total: number;
  add: (item: Omit<CartItem, 'qty'>) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [items, dispatch] = useReducer(cartReducer, []);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return (
    <CartContext.Provider
      value={{
        items,
        total,
        add: (item) => dispatch({ type: 'add', item }),
        remove: (id) => dispatch({ type: 'remove', id }),
        clear: () => dispatch({ type: 'clear' }),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart 必须在 CartProvider 内使用');
  return value;
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CartProvider, useCart } from './lesson';

const Probe = () => {
  const { total, items, add, remove } = useCart();
  return (
    <div>
      <output data-testid="total">{total}</output>
      <span data-testid="count">{items.reduce((sum, item) => sum + item.qty, 0)}</span>
      <button onClick={() => add({ id: 'p1', name: '键盘', price: 100 })}>加入键盘</button>
      <button onClick={() => remove('p1')}>移除键盘</button>
    </div>
  );
};

describe('购物车 Context', () => {
  test('重复加入同一商品会累加数量与总价', () => {
    render(<CartProvider><Probe /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: '加入键盘' }));
    expect(screen.getByTestId('total').textContent).toBe('100');
    fireEvent.click(screen.getByRole('button', { name: '加入键盘' }));
    expect(screen.getByTestId('total').textContent).toBe('200');
    expect(screen.getByTestId('count').textContent).toBe('2');
    fireEvent.click(screen.getByRole('button', { name: '移除键盘' }));
    expect(screen.getByTestId('total').textContent).toBe('0');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CartProvider, useCart } from './lesson';

const Probe = () => {
  const { total, items, add, clear } = useCart();
  return (
    <div>
      <output data-testid="total">{total}</output>
      <span data-testid="names">{items.map((item) => item.name).join(',')}</span>
      <button onClick={() => add({ id: 'a', name: '鼠标', price: 50 })}>加鼠标</button>
      <button onClick={() => add({ id: 'b', name: '显示器', price: 300 })}>加显示器</button>
      <button onClick={clear}>清空</button>
    </div>
  );
};

describe('购物车 Context 隐藏校验', () => {
  test('不同商品分别计价，清空后总价归零', () => {
    render(<CartProvider><Probe /></CartProvider>);
    fireEvent.click(screen.getByRole('button', { name: '加鼠标' }));
    fireEvent.click(screen.getByRole('button', { name: '加显示器' }));
    expect(screen.getByTestId('total').textContent).toBe('350');
    expect(screen.getByTestId('names').textContent).toBe('鼠标,显示器');
    fireEvent.click(screen.getByRole('button', { name: '清空' }));
    expect(screen.getByTestId('total').textContent).toBe('0');
  });
});
`,
      tips: [
        'reducer 只做纯计算，不直接改原数组',
        'Provider 暴露 value 时把 dispatch 包成业务动作，组件不需要知道 action 细节',
        'Context 默认 null，useCart 在 Provider 外使用时立刻报错',
      ],
      quiz: [
        {
          question: 'useReducer 相比 useState 更适合什么场景？',
          options: ['只有一个布尔值', '多个相关状态与复杂更新规则', '纯样式计算', '发网络请求'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-error-boundary',
      title: '9.4 错误边界与恢复',
      description:
        '渲染阶段抛错会让整棵组件树白屏。实现 ErrorBoundary，展示兜底 UI，并在 resetKey 变化时尝试恢复。',
      environment: 'jsdom',
      code: `import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
  resetKey?: unknown;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // TODO: 记录错误（error 与 info.componentStack）
  }

  componentDidUpdate(prevProps: Props): void {
    // TODO: resetKey 变化时清除错误状态
  }

  render(): ReactNode {
    // TODO: hasError 时渲染 fallback
    return this.props.children;
  }
}
`,
      solution: `import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
  resetKey?: unknown;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught', error, info.componentStack);
  }

  componentDidUpdate(prevProps: Props): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './lesson';

const Boom = () => {
  throw new Error('render failed');
};

describe('ErrorBoundary', () => {
  test('子组件渲染抛错时展示 fallback', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<ErrorBoundary fallback={<p>页面出错了</p>}><Boom /></ErrorBoundary>);
    expect(screen.getByText('页面出错了')).toBeTruthy();
    spy.mockRestore();
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './lesson';

describe('ErrorBoundary 隐藏校验', () => {
  test('resetKey 变化后可以重新渲染子组件', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;
    const Maybe = () => {
      if (shouldThrow) throw new Error('temporary');
      return <p>恢复成功</p>;
    };

    const { rerender } = render(
      <ErrorBoundary resetKey={0} fallback={<p>出错</p>}><Maybe /></ErrorBoundary>,
    );
    expect(screen.getByText('出错')).toBeTruthy();

    shouldThrow = false;
    rerender(<ErrorBoundary resetKey={1} fallback={<p>出错</p>}><Maybe /></ErrorBoundary>);
    expect(await screen.findByText('恢复成功')).toBeTruthy();
    spy.mockRestore();
  });
});
`,
      tips: [
        '错误边界只能捕获渲染、生命周期和子树构造阶段的错误',
        'getDerivedStateFromError 负责切换 UI，componentDidCatch 负责记录日志',
        'resetKey 是受控恢复入口，比在边界内部随意 setState 更可预测',
      ],
      quiz: [
        {
          question: 'React 错误边界不能捕获哪类错误？',
          options: ['子组件渲染错误', '生命周期错误', '事件处理函数里的错误', '构造函数错误'],
          answer: 2,
        },
      ],
    },
  ],
};
