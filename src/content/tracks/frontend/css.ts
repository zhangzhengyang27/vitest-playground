import type { Chapter } from '../../../pages/vitest-learn/types';

export const cssChapter: Chapter = {
  key: 'css-layout',
  title: '第二章：CSS 布局与设计系统',
  description: '从盒模型、Flex、Grid 到主题变量，建立可复用的页面布局与视觉规则。',
  lessons: [
    {
      key: 'css-box-model',
      title: '2.1 盒模型与卡片样式',
      description:
        '盒模型决定内容、内边距、边框和外边距如何占空间。实现 createCardStyle，用 border-box、内边距、边框和圆角做一个稳定的卡片基础样式。',
      code: `export function createCardStyle(): Record<string, string> {
  // TODO: 返回 border-box 卡片样式
  return {};
}
`,
      solution: `export function createCardStyle(): Record<string, string> {
  return {
    boxSizing: 'border-box',
    padding: '24px',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    background: '#ffffff',
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createCardStyle } from './lesson';

describe('createCardStyle', () => {
  test('卡片使用 border-box 并有稳定的内边距与边框', () => {
    expect(createCardStyle()).toEqual({
      boxSizing: 'border-box',
      padding: '24px',
      border: '1px solid #e2e8f0',
      borderRadius: '14px',
      background: '#ffffff',
    });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createCardStyle } from './lesson';

describe('createCardStyle 隐藏校验', () => {
  test('不依赖全局变量，每次返回新的对象', () => {
    const a = createCardStyle();
    const b = createCardStyle();
    expect(a).not.toBe(b);
    a.padding = '1px';
    expect(createCardStyle().padding).toBe('24px');
  });
});
`,
      tips: [
        'box-sizing: border-box 让 width 包含 padding 和 border，布局更可预测',
        '卡片的内边距、边框和圆角应该来自同一套设计 token',
        '样式对象不要复用同一个可变对象，避免一处修改污染全局',
      ],
      quiz: [
        {
          question: 'border-box 下，width 包含哪些部分？',
          options: ['只有内容', '内容 + padding + border', '只有 margin', '内容 + margin'],
          answer: 1,
        },
      ],
    },
    {
      key: 'css-flex-toolbar',
      title: '2.2 Flex 工具栏',
      description:
        'Flex 适合一维排列。实现 createToolbarStyle，让标题和操作按钮分布在两端，并在空间不足时换行。',
      code: `export function createToolbarStyle(): Record<string, string> {
  // TODO: 使用 flex、justify-content、align-items、gap 和换行
  return {};
}
`,
      solution: `export function createToolbarStyle(): Record<string, string> {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap',
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createToolbarStyle } from './lesson';

describe('createToolbarStyle', () => {
  test('工具栏两端对齐并支持换行', () => {
    expect(createToolbarStyle()).toEqual({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      flexWrap: 'wrap',
    });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createToolbarStyle } from './lesson';

describe('createToolbarStyle 隐藏校验', () => {
  test('gap 与 flexWrap 同时存在', () => {
    const style = createToolbarStyle();
    expect(style.gap).toBe('12px');
    expect(style.flexWrap).toBe('wrap');
  });
});
`,
      tips: [
        'justify-content 控制主轴，align-items 控制交叉轴',
        'gap 比给子元素加 margin 更适合控制间距',
        'flex-wrap: wrap 让工具栏在窄容器里自动换行',
      ],
      quiz: [
        {
          question: 'Flex 容器中，控制主轴对齐的属性是？',
          options: ['align-items', 'justify-content', 'place-self', 'grid-area'],
          answer: 1,
        },
      ],
    },
    {
      key: 'css-grid-dashboard',
      title: '2.3 Grid 仪表盘',
      description:
        'Grid 适合二维布局。实现 createGridStyle(columns)，用 repeat + minmax(0, 1fr) 创建不会被子元素撑破的等宽网格。',
      code: `export function createGridStyle(columns: number): Record<string, string> {
  // TODO: 根据 columns 生成 grid-template-columns
  return {};
}
`,
      solution: `export function createGridStyle(columns: number): Record<string, string> {
  return {
    display: 'grid',
    gridTemplateColumns: 'repeat(' + columns + ', minmax(0, 1fr))',
    gap: '20px',
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createGridStyle } from './lesson';

describe('createGridStyle', () => {
  test('根据列数生成等宽网格', () => {
    const style = createGridStyle(3);
    expect(style.display).toBe('grid');
    expect(style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
    expect(style.gap).toBe('20px');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createGridStyle } from './lesson';

describe('createGridStyle 隐藏校验', () => {
  test('两列与四列都按参数生成', () => {
    expect(createGridStyle(2).gridTemplateColumns).toContain('repeat(2');
    expect(createGridStyle(4).gridTemplateColumns).toContain('repeat(4');
  });
});
`,
      tips: [
        'minmax(0, 1fr) 允许网格项收缩，避免长内容撑破布局',
        'repeat() 让列数由参数控制，比手写 1fr 更易复用',
        'Grid 适合整体页面骨架，Flex 更适合组件内部的一维排列',
      ],
      quiz: [
        {
          question: '为什么推荐 minmax(0, 1fr) 而不是直接 1fr？',
          options: ['颜色更好看', '允许网格项收缩，避免内容撑破', '自动加边框', '兼容旧浏览器'],
          answer: 1,
        },
      ],
    },
    {
      key: 'css-theme-tokens',
      title: '2.4 主题变量与设计 token',
      description:
        '把品牌色、背景色、圆角和间距收敛成 CSS 变量，组件只消费变量。实现 createTheme，让主题可以整体替换。',
      code: `export function createTheme(primary: string, surface: string): Record<string, string> {
  // TODO: 返回 --color-primary / --color-surface / --radius-card / --space-4
  return {};
}
`,
      solution: `export function createTheme(primary: string, surface: string): Record<string, string> {
  return {
    '--color-primary': primary,
    '--color-surface': surface,
    '--radius-card': '14px',
    '--space-4': '16px',
  };
}
`,
      grader: `import { describe, expect, test } from 'vitest';
import { createTheme } from './lesson';

describe('createTheme', () => {
  test('生成可被组件消费的主题变量', () => {
    expect(createTheme('#059669', '#ffffff')).toEqual({
      '--color-primary': '#059669',
      '--color-surface': '#ffffff',
      '--radius-card': '14px',
      '--space-4': '16px',
    });
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { createTheme } from './lesson';

describe('createTheme 隐藏校验', () => {
  test('不同主题得到不同变量值', () => {
    const dark = createTheme('#10b981', '#0b1220');
    expect(dark['--color-surface']).toBe('#0b1220');
    expect(dark['--color-primary']).toBe('#10b981');
  });
});
`,
      tips: [
        'CSS 变量让运行时换主题不需要重新编译样式',
        '颜色、间距、圆角都应该有语义化命名，而不是一堆魔法数字',
        '组件只消费 token，品牌升级时不需要逐个改页面',
      ],
      quiz: [
        {
          question: 'CSS 自定义属性通常以什么前缀声明？',
          options: ['$', '--', '@', '::'],
          answer: 1,
        },
      ],
    },
  ],
};
