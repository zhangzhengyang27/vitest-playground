import type { Chapter } from '../../../pages/vitest-learn/types';

export const typescriptChapter: Chapter = {
  key: 'typescript-foundations',
  title: '第五章：TypeScript 类型系统',
  description: '用联合类型、泛型、工具类型和可辨识联合，把运行时错误提前到编辑器里。',
  lessons: [
    {
      key: 'ts-union-narrow',
      title: '5.1 联合类型与类型收窄',
      description:
        '接口字段经常是 string | number | boolean | null。实现 formatValue，用类型收窄把每种值转换成适合展示的中文文本。',
      code: `export function formatValue(value: string | number | boolean | null): string {
  // TODO: null -> 空；boolean -> 是/否；其余转字符串
  return String(value);
}
`,
      solution: `export function formatValue(value: string | number | boolean | null): string {
  if (value === null) return '空';
  if (typeof value === 'boolean') return value ? '是' : '否';
  return String(value);
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { formatValue } from './lesson';

describe('formatValue', () => {
  test('处理 null、布尔值、数字和字符串', () => {
    expect(formatValue(null)).toBe('空');
    expect(formatValue(true)).toBe('是');
    expect(formatValue(false)).toBe('否');
    expect(formatValue(42)).toBe('42');
    expect(formatValue('TestLab')).toBe('TestLab');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { formatValue } from './lesson';

describe('formatValue 隐藏校验', () => {
  test('0 和空字符串不会被误判为空值', () => {
    expect(formatValue(0)).toBe('0');
    expect(formatValue('')).toBe('');
  });
});
`,
      tips: [
        'typeof 可以收窄 string/number/boolean，null 需要单独判断',
        '不要用 if (!value) 判断 null，否则 0 和空字符串也会被当成空',
        '返回值类型明确后，调用方不需要再猜格式',
      ],
      quiz: [
        {
          question: 'typeof null 的结果是？',
          options: ['null', 'undefined', 'object', 'boolean'],
          answer: 2,
        },
      ],
    },
    {
      key: 'ts-generic-unique',
      title: '5.2 泛型去重 uniqueBy',
      description:
        '同一个泛型函数要能处理用户、订单、课程等不同对象。实现 uniqueBy，根据 key 函数去重，并保留第一次出现的元素。',
      code: `export function uniqueBy<T>(items: T[], getKey: (item: T) => string): T[] {
  // TODO: 用 Set 记录已出现的 key
  return items;
}
`,
      solution: `export function uniqueBy<T>(items: T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { uniqueBy } from './lesson';

describe('uniqueBy', () => {
  test('按 id 去重并保留第一个元素', () => {
    const users = [
      { id: 'a', name: 'Alice' },
      { id: 'b', name: 'Bob' },
      { id: 'a', name: 'Alice 2' },
    ];
    const result = uniqueBy(users, (user) => user.id);
    expect(result.map((user) => user.name)).toEqual(['Alice', 'Bob']);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { uniqueBy } from './lesson';

describe('uniqueBy 隐藏校验', () => {
  test('空数组和全部重复都能处理', () => {
    expect(uniqueBy([], String)).toEqual([]);
    expect(uniqueBy([1, 1, 1], String)).toEqual([1]);
  });
});
`,
      tips: [
        '泛型 T 让函数不依赖具体对象结构，key 函数负责提取唯一标识',
        'Set 的查找是 O(1)，比每次 some/includes 更适合大列表',
        '保留第一次出现的元素，符合大多数列表去重预期',
      ],
      quiz: [
        {
          question: '泛型 T 的主要作用是？',
          options: ['让代码运行更快', '让函数适配多种具体类型', '自动生成测试', '替代 interface'],
          answer: 1,
        },
      ],
    },
    {
      key: 'ts-merge-config',
      title: '5.3 Partial 与配置合并',
      description:
        '配置对象通常有默认值，调用方只覆盖一部分字段。实现 mergeConfig，用 Partial<T> 表达可选覆盖，并返回完整配置。',
      code: `export function mergeConfig<T extends Record<string, unknown>>(
  defaults: T,
  overrides: Partial<T>,
): T {
  // TODO: 返回合并后的新对象
  return defaults;
}
`,
      solution: `export function mergeConfig<T extends Record<string, unknown>>(
  defaults: T,
  overrides: Partial<T>,
): T {
  return { ...defaults, ...overrides };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { mergeConfig } from './lesson';

describe('mergeConfig', () => {
  test('只覆盖传入的字段，其余保留默认值', () => {
    const defaults = { theme: 'light', pageSize: 20, debug: false };
    const config = mergeConfig(defaults, { pageSize: 50 });
    expect(config).toEqual({ theme: 'light', pageSize: 50, debug: false });
    expect(defaults.pageSize).toBe(20);
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { mergeConfig } from './lesson';

describe('mergeConfig 隐藏校验', () => {
  test('空覆盖返回等值的新对象', () => {
    const defaults = { a: 1 };
    const config = mergeConfig(defaults, {});
    expect(config).toEqual({ a: 1 });
    expect(config).not.toBe(defaults);
  });
});
`,
      tips: [
        'Partial<T> 把 T 的所有字段变成可选，适合表达补丁对象',
        '展开合并是浅合并，嵌套对象需要额外处理',
        '不要修改 defaults，配置对象可能被多个模块共享',
      ],
      quiz: [
        {
          question: 'Partial<T> 会把 T 的字段变成？',
          options: ['只读', '必填', '可选', '全部删除'],
          answer: 2,
        },
      ],
    },
    {
      key: 'ts-discriminated-response',
      title: '5.4 可辨识联合与响应解包',
      description:
        '接口响应通常是成功或失败二选一。实现 unwrapResponse，成功时返回 data，失败时抛出带业务错误的 Error。',
      code: `export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function unwrapResponse<T>(response: ApiResponse<T>): T {
  // TODO: 成功返回 data，失败抛错
  throw new Error('TODO');
}
`,
      solution: `export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function unwrapResponse<T>(response: ApiResponse<T>): T {
  if (!response.ok) throw new Error(response.error);
  return response.data;
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { unwrapResponse } from './lesson';

describe('unwrapResponse', () => {
  test('成功响应返回 data', () => {
    const data = unwrapResponse({ ok: true, data: { id: 1 } });
    expect(data).toEqual({ id: 1 });
  });

  test('失败响应抛出业务错误', () => {
    expect(() => unwrapResponse({ ok: false, error: '无权限' })).toThrow('无权限');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { unwrapResponse } from './lesson';

describe('unwrapResponse 隐藏校验', () => {
  test('泛型保留数组元素类型', () => {
    const list = unwrapResponse<number[]>({ ok: true, data: [1, 2, 3] });
    expect(list).toHaveLength(3);
  });
});
`,
      tips: [
        'ok 是判别字段，TypeScript 能据此自动收窄 data/error 分支',
        '错误分支不要返回 undefined 让调用方猜，抛出明确错误更好',
        'API 层统一解包，页面层只处理成功数据和用户提示',
      ],
      quiz: [
        {
          question: '可辨识联合能够自动收窄，依赖什么？',
          options: ['字段数量', '共同的判别字段', '注释', '文件名'],
          answer: 1,
        },
      ],
    },
  ],
};
