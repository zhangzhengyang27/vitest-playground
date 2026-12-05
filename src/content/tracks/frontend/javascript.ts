import type { Chapter } from '../../../pages/vitest-learn/types';

export const javascriptChapter: Chapter = {
  key: 'javascript-core',
  title: '第三章：JavaScript 核心',
  description: '数组、字符串、闭包与不可变数据，是前端业务代码每天都会用到的基本功。',
  lessons: [
    {
      key: 'js-group-by',
      title: '3.1 数组分组 groupBy',
      description:
        '列表页经常需要按状态、分类或日期分组。实现 groupBy，把数组按 key 函数归并成对象，并保持元素原始顺序。',
      code: `export function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
  // TODO: 用 reduce 把元素按 key 分组
  return {};
}
`,
      solution: `export function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((result, item) => {
    const key = getKey(item);
    if (!result[key]) result[key] = [];
    result[key].push(item);
    return result;
  }, {});
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { groupBy } from './lesson';

describe('groupBy', () => {
  test('按状态分组并保持顺序', () => {
    const tasks = [
      { id: 1, status: 'todo' },
      { id: 2, status: 'done' },
      { id: 3, status: 'todo' },
    ];
    const result = groupBy(tasks, (task) => task.status);
    expect(result.todo.map((task) => task.id)).toEqual([1, 3]);
    expect(result.done.map((task) => task.id)).toEqual([2]);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { groupBy } from './lesson';

describe('groupBy 隐藏校验', () => {
  test('空数组返回空对象', () => {
    expect(groupBy([], (item) => String(item))).toEqual({});
  });
});
`,
      tips: [
        'reduce 的初始值决定返回值类型，泛型参数要写清楚',
        '不要直接修改传入的数组；分组结果是新的对象和数组',
        '保持输入顺序，用户看到的列表才稳定',
      ],
      quiz: [
        {
          question: 'groupBy 最适合用哪个数组方法实现？',
          options: ['map', 'filter', 'reduce', 'find'],
          answer: 2,
        },
      ],
    },
    {
      key: 'js-slugify',
      title: '3.2 字符串清洗 slugify',
      description:
        '把文章标题转换成 URL slug：转小写、去首尾空格、删除标点、把空白折叠成连字符。实现 slugify。',
      code: `export function slugify(input: string): string {
  // TODO: 清洗字符串并生成 URL 友好的 slug
  return input;
}
`,
      solution: `export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\\s_-]/g, '')
    .replace(/[\\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { slugify } from './lesson';

describe('slugify', () => {
  test('处理大小写、标点和多余空格', () => {
    expect(slugify('  Hello, World!  ')).toBe('hello-world');
    expect(slugify('React 19 + Vite')).toBe('react-19-vite');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { slugify } from './lesson';

describe('slugify 隐藏校验', () => {
  test('不会留下首尾连字符', () => {
    expect(slugify('---Hello---')).toBe('hello');
    expect(slugify('a_b')).toBe('a-b');
  });
});
`,
      tips: [
        '先 normalize 再处理重音字符，URL 更干净',
        '多个空白、下划线和连字符应折叠成一个连字符',
        '最后一定要去掉首尾连字符',
      ],
      quiz: [
        {
          question: 'slug 中通常使用什么分隔单词？',
          options: ['空格', '连字符', '斜杠', '冒号'],
          answer: 1,
        },
      ],
    },
    {
      key: 'js-counter-closure',
      title: '3.3 闭包与计数器',
      description:
        '闭包让函数记住创建时的状态。实现 createCounter，返回 increment、decrement 和 value，多个计数器之间互不影响。',
      code: `export interface Counter {
  increment: () => number;
  decrement: () => number;
  value: () => number;
}

export function createCounter(start = 0): Counter {
  // TODO: 用闭包保存计数状态
  return {
    increment: () => 0,
    decrement: () => 0,
    value: () => 0,
  };
}
`,
      solution: `export interface Counter {
  increment: () => number;
  decrement: () => number;
  value: () => number;
}

export function createCounter(start = 0): Counter {
  let count = start;
  return {
    increment: () => ++count,
    decrement: () => --count,
    value: () => count,
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createCounter } from './lesson';

describe('createCounter', () => {
  test('递增、递减并读取当前值', () => {
    const counter = createCounter(3);
    expect(counter.value()).toBe(3);
    expect(counter.increment()).toBe(4);
    expect(counter.decrement()).toBe(3);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createCounter } from './lesson';

describe('createCounter 隐藏校验', () => {
  test('两个计数器状态互相独立', () => {
    const a = createCounter();
    const b = createCounter();
    a.increment();
    a.increment();
    expect(a.value()).toBe(2);
    expect(b.value()).toBe(0);
  });
});
`,
      tips: [
        '闭包保存的变量不会挂到全局，也不会被外部直接改写',
        '每次调用 createCounter 都会创建一份独立状态',
        '返回对象的方法共享同一个 count 变量',
      ],
      quiz: [
        {
          question: '闭包的核心能力是？',
          options: ['自动缓存 DOM', '函数记住并访问外部作用域变量', '把函数变成类', '阻止所有错误'],
          answer: 1,
        },
      ],
    },
    {
      key: 'js-immutable-todo',
      title: '3.4 不可变数据更新',
      description:
        'React 和状态管理都依赖不可变更新。实现 updateTodo，根据 id 修改一条待办，返回新数组，且不修改原对象。',
      code: `export interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export function updateTodo(todos: Todo[], id: number, patch: Partial<Todo>): Todo[] {
  // TODO: 返回更新后的新数组，不修改原数组与原对象
  return todos;
}
`,
      solution: `export interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export function updateTodo(todos: Todo[], id: number, patch: Partial<Todo>): Todo[] {
  return todos.map((todo) => (todo.id === id ? { ...todo, ...patch } : todo));
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { updateTodo } from './lesson';

describe('updateTodo', () => {
  test('只更新目标项并返回新数组', () => {
    const todos = [
      { id: 1, text: '写测试', done: false },
      { id: 2, text: '写实现', done: false },
    ];
    const next = updateTodo(todos, 1, { done: true });
    expect(next).not.toBe(todos);
    expect(next[0]).toEqual({ id: 1, text: '写测试', done: true });
    expect(next[1]).toBe(todos[1]);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { updateTodo } from './lesson';

describe('updateTodo 隐藏校验', () => {
  test('原数组和原对象保持不变', () => {
    const todos = [{ id: 1, text: '写测试', done: false }];
    const next = updateTodo(todos, 1, { text: '写更好的测试' });
    expect(todos[0].text).toBe('写测试');
    expect(next[0].text).toBe('写更好的测试');
  });
});
`,
      tips: [
        'map + 展开运算符合并 patch，是 React 状态更新的常见写法',
        '不要直接改 todo.done，否则 React 可能不会重新渲染',
        '未命中的元素可以保持引用不变，减少无意义渲染',
      ],
      quiz: [
        {
          question: '不可变更新的含义是？',
          options: ['永远不修改任何变量', '创建新对象/数组，不修改原值', '只使用 const', '禁止使用对象'],
          answer: 1,
        },
      ],
    },
  ],
};
