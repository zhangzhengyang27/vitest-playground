import type { Chapter } from '../../../pages/vitest-learn/types';

export const reactChapter: Chapter = {
  key: 'react-foundations',
  title: '第七章：React 开发基础',
  description: '从组件、状态、受控表单到列表渲染，建立 React 应用最核心的心智模型。',
  lessons: [
    {
      key: 'react-badge-props',
      title: '7.1 组件与 props',
      description:
        '组件把 UI 拆成可复用的函数。实现 Badge，接收 tone 和 children，输出带语义类名与 data 属性的标签。',
      environment: 'jsdom',
      code: `import type { FC, ReactNode } from 'react';

export type BadgeTone = 'success' | 'warning' | 'danger';

export const Badge: FC<{ tone?: BadgeTone; children: ReactNode }> = ({ children }) => {
  // TODO: 渲染带 badge badge-{tone} 类名和 data-tone 的 span
  return <span>{children}</span>;
};
`,
      solution: `import type { FC, ReactNode } from 'react';

export type BadgeTone = 'success' | 'warning' | 'danger';

export const Badge: FC<{ tone?: BadgeTone; children: ReactNode }> = ({ tone = 'success', children }) => {
  return (
    <span className={'badge badge-' + tone} data-tone={tone}>
      {children}
    </span>
  );
};
`,
      grader: `import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './lesson';

describe('Badge', () => {
  test('渲染默认 tone 与文本', () => {
    render(<Badge>稳定</Badge>);
    const badge = screen.getByText('稳定');
    expect(badge.className).toContain('badge-success');
    expect(badge.getAttribute('data-tone')).toBe('success');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './lesson';

describe('Badge 隐藏校验', () => {
  test('danger tone 会反映到类名', () => {
    render(<Badge tone="danger">失败</Badge>);
    expect(screen.getByText('失败').className).toContain('badge-danger');
  });
});
`,
      tips: [
        'props 是组件的输入，children 表示标签包裹的内容',
        '给 tone 提供默认值，调用方不传也能得到合理样式',
        '样式类名和 data 属性都可以作为测试与样式系统的稳定接口',
      ],
      quiz: [
        {
          question: 'React 组件接收的属性对象通常叫什么？',
          options: ['state', 'props', 'context', 'ref'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-toggle-state',
      title: '7.2 状态与事件',
      description:
        '状态驱动 UI，而不是直接改 DOM。实现 Toggle，用 useState 保存开关状态，并通过 aria-pressed 暴露给辅助技术。',
      environment: 'jsdom',
      code: `import { useState, type FC } from 'react';

export const Toggle: FC<{ label: string }> = ({ label }) => {
  const [, setOn] = useState(false);
  // TODO: 渲染按钮，显示开启/关闭状态，点击切换
  return <button type="button">{label}</button>;
};
`,
      solution: `import { useState, type FC } from 'react';

export const Toggle: FC<{ label: string }> = ({ label }) => {
  const [on, setOn] = useState(false);
  return (
    <button type="button" aria-pressed={on} onClick={() => setOn((value) => !value)}>
      {label}：{on ? '开' : '关'}
    </button>
  );
};
`,
      grader: `import { describe, expect, test } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Toggle } from './lesson';

describe('Toggle', () => {
  test('点击后状态切换并更新 aria-pressed', () => {
    render(<Toggle label="通知" />);
    const button = screen.getByRole('button', { name: /通知/ });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('开');
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Toggle } from './lesson';

describe('Toggle 隐藏校验', () => {
  test('连续点击可以来回切换', () => {
    render(<Toggle label="同步" />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('关');
  });
});
`,
      tips: [
        '状态更新函数可以接收旧值，避免闭包拿到过期状态',
        'aria-pressed 让屏幕阅读器知道这是一个可切换按钮',
        '测试用户可见结果，不要断言组件内部的 state 变量',
      ],
      quiz: [
        {
          question: 'React 中触发重新渲染通常靠？',
          options: ['直接改 DOM', '更新 state', '修改全局变量', '刷新页面'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-search-form',
      title: '7.3 受控表单',
      description:
        '受控输入的值来自 state，用户输入通过 onChange 写回。实现 SearchBox，提交时把去掉首尾空格的关键词交给 onSearch。',
      environment: 'jsdom',
      code: `import { useState, type FC } from 'react';

export const SearchBox: FC<{ onSearch: (value: string) => void }> = ({ onSearch }) => {
  const [value, setValue] = useState('');
  // TODO: 绑定受控 input，提交表单时调用 onSearch(value.trim())
  return <form><input value={value} onChange={(event) => setValue(event.target.value)} /></form>;
};
`,
      solution: `import { useState, type FC } from 'react';

export const SearchBox: FC<{ onSearch: (value: string) => void }> = ({ onSearch }) => {
  const [value, setValue] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value.trim());
      }}
    >
      <label htmlFor="search">搜索课程</label>
      <input
        id="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="输入关键词"
      />
      <button type="submit">搜索</button>
    </form>
  );
};
`,
      grader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBox } from './lesson';

describe('SearchBox', () => {
  test('输入并提交时回传去空格的关键词', () => {
    const onSearch = vi.fn();
    render(<SearchBox onSearch={onSearch} />);
    const input = screen.getByRole('textbox', { name: '搜索课程' });
    fireEvent.change(input, { target: { value: '  React  ' } });
    fireEvent.click(screen.getByRole('button', { name: '搜索' }));
    expect(onSearch).toHaveBeenCalledWith('React');
  });
});
`,
      hiddenGrader: `import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SearchBox } from './lesson';

describe('SearchBox 隐藏校验', () => {
  test('空输入也会触发一次搜索回调', () => {
    const onSearch = vi.fn();
    render(<SearchBox onSearch={onSearch} />);
    const form = screen.getByRole('textbox').closest('form');
    expect(form).toBeTruthy();
    fireEvent.submit(form as HTMLFormElement);
    expect(onSearch).toHaveBeenCalledWith('');
  });
});
`,
      tips: [
        '受控组件：value 来自 state，onChange 负责把新值写回',
        '表单提交要 preventDefault，否则浏览器会刷新页面',
        '搜索前 trim，避免用户误输入空格导致空结果',
      ],
      quiz: [
        {
          question: '受控 input 的 value 应该来自？',
          options: ['DOM 自身', '组件 state 或 props', '随机数', 'URL 自动生成'],
          answer: 1,
        },
      ],
    },
    {
      key: 'react-todo-list',
      title: '7.4 列表与条件渲染',
      description:
        '列表渲染需要稳定的 key，空状态需要单独处理。实现 TodoList，有数据时渲染列表，没有数据时显示“暂无任务”。',
      environment: 'jsdom',
      code: `import type { FC } from 'react';

export interface Todo {
  id: string;
  text: string;
  done: boolean;
}

export const TodoList: FC<{ todos: Todo[] }> = ({ todos }) => {
  // TODO: 空数组显示“暂无任务”，否则渲染带 key 的列表
  return null;
};
`,
      solution: `import type { FC } from 'react';

export interface Todo {
  id: string;
  text: string;
  done: boolean;
}

export const TodoList: FC<{ todos: Todo[] }> = ({ todos }) => {
  if (todos.length === 0) return <p>暂无任务</p>;
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id} data-done={todo.done}>
          {todo.text}
        </li>
      ))}
    </ul>
  );
};
`,
      grader: `import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TodoList } from './lesson';

describe('TodoList', () => {
  test('渲染任务列表并保留完成状态', () => {
    render(
      <TodoList
        todos={[
          { id: '1', text: '写测试', done: false },
          { id: '2', text: '写实现', done: true },
        ]}
      />,
    );
    expect(screen.getByText('写测试')).toBeTruthy();
    expect(screen.getByText('写实现').getAttribute('data-done')).toBe('true');
  });

  test('空列表显示空状态', () => {
    render(<TodoList todos={[]} />);
    expect(screen.getByText('暂无任务')).toBeTruthy();
  });
});
`,
      hiddenGrader: `import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TodoList } from './lesson';

describe('TodoList 隐藏校验', () => {
  test('列表项顺序与输入一致', () => {
    render(
      <TodoList
        todos={[
          { id: 'a', text: '第一项', done: false },
          { id: 'b', text: '第二项', done: false },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['第一项', '第二项']);
  });
});
`,
      tips: [
        'key 应该使用数据里的稳定 id，不要用数组下标',
        '空状态是产品体验的一部分，不要只渲染空白',
        '列表项上的 data 属性可以同时服务样式和测试',
      ],
      quiz: [
        {
          question: 'React 列表 key 最推荐使用？',
          options: ['数组下标', '稳定且唯一的数据 id', '随机数', '组件名'],
          answer: 1,
        },
      ],
    },
  ],
};
