import type { Chapter, Lesson } from '../../../pages/vitest-learn/types';

type LessonSeed = Omit<Lesson, 'grader' | 'hiddenGrader'> & {
  visible: string;
  hidden: string;
  imports?: string;
};

function makeLesson({ visible, hidden, imports = '', ...seed }: LessonSeed): Lesson {
  const header = `import { describe, expect, test } from 'vitest';\n${imports}\n`;
  return {
    ...seed,
    grader: `${header}${visible}`,
    hiddenGrader: `${header}${hidden}`,
  };
}

const responsiveChapter: Chapter = {
  key: 'responsive-ui',
  title: '应用篇 1：响应式界面',
  description: '从断点、流式字号、响应式网格到容器查询，把页面做成真正适配手机与桌面的界面。',
  lessons: [
    makeLesson({
      key: 'responsive-breakpoint',
      title: '响应式断点',
      description: '实现 toBreakpoint：手机 < 640、平板 < 1024、其余为桌面，并覆盖边界值。',
      code: `export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export function toBreakpoint(width: number): Breakpoint {
  // TODO: 按 640 / 1024 两个断点返回设备类型
  return 'mobile';
}
`,
      solution: `export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export function toBreakpoint(width: number): Breakpoint {
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}
`,
      visible: `import { toBreakpoint } from './lesson';

describe('toBreakpoint', () => {
  test('在断点边界返回正确设备类型', () => {
    expect(toBreakpoint(390)).toBe('mobile');
    expect(toBreakpoint(639)).toBe('mobile');
    expect(toBreakpoint(640)).toBe('tablet');
    expect(toBreakpoint(1023)).toBe('tablet');
    expect(toBreakpoint(1024)).toBe('desktop');
  });
});
`,
      hidden: `import { toBreakpoint } from './lesson';

describe('toBreakpoint 隐藏校验', () => {
  test('超小屏和超宽屏也不越界', () => {
    expect(toBreakpoint(0)).toBe('mobile');
    expect(toBreakpoint(2560)).toBe('desktop');
  });
});
`,
      tips: [
        '断点边界要用 639/640 这类相邻值测试，避免“刚好差一像素”回归。',
        '移动优先时先写小屏样式，再用 min-width 逐级增强。',
        '断点应由内容决定，不要机械照抄某个设备的固定宽度。',
      ],
    }),
    makeLesson({
      key: 'responsive-fluid-type',
      title: '流式字号 clamp()',
      description: '实现 fluidType，把最小字号、视口单位和最大字号组合成 clamp() 表达式。',
      code: `export function fluidType(min: number, preferredVw: number, max: number): string {
  // TODO: 校验范围并返回 clamp(minpx, preferredvw, maxpx)
  return '';
}
`,
      solution: `export function fluidType(min: number, preferredVw: number, max: number): string {
  if (![min, preferredVw, max].every(Number.isFinite) || min > max) {
    throw new Error('invalid fluid type range');
  }
  return \`clamp(\${min}px, \${preferredVw}vw, \${max}px)\`;
}
`,
      visible: `import { fluidType } from './lesson';

describe('fluidType', () => {
  test('生成 clamp 表达式', () => {
    expect(fluidType(16, 4, 24)).toBe('clamp(16px, 4vw, 24px)');
    expect(fluidType(14, 2.5, 18)).toBe('clamp(14px, 2.5vw, 18px)');
  });
  test('最小字号大于最大字号时抛错', () => {
    expect(() => fluidType(24, 4, 16)).toThrow();
  });
});
`,
      hidden: `import { fluidType } from './lesson';

describe('fluidType 隐藏校验', () => {
  test('拒绝 NaN 与 Infinity', () => {
    expect(() => fluidType(Number.NaN, 4, 24)).toThrow();
    expect(() => fluidType(16, Number.POSITIVE_INFINITY, 24)).toThrow();
  });
});
`,
      tips: [
        'clamp() 的三个参数依次是最小值、首选值、最大值。',
        '字号用 rem/px 做上下限，中间值用 vw，兼顾可读性与缩放。',
        '把非法范围尽早抛错，比生成坏 CSS 更容易排查。',
      ],
    }),
    makeLesson({
      key: 'responsive-grid-columns',
      title: '响应式网格列数',
      description: '实现 gridColumns：手机 1 列、平板 2 列、桌面 3 列，供 CSS Grid 的 repeat() 使用。',
      code: `export function gridColumns(width: number): number {
  // TODO: 返回 1 / 2 / 3
  return 1;
}
`,
      solution: `export function gridColumns(width: number): number {
  if (width < 640) return 1;
  if (width < 1024) return 2;
  return 3;
}
`,
      visible: `import { gridColumns } from './lesson';

describe('gridColumns', () => {
  test('窄屏单列，中屏两列，宽屏三列', () => {
    expect(gridColumns(390)).toBe(1);
    expect(gridColumns(768)).toBe(2);
    expect(gridColumns(1440)).toBe(3);
  });
});
`,
      hidden: `import { gridColumns } from './lesson';

describe('gridColumns 隐藏校验', () => {
  test('断点边界稳定', () => {
    expect(gridColumns(639)).toBe(1);
    expect(gridColumns(640)).toBe(2);
    expect(gridColumns(1024)).toBe(3);
  });
});
`,
      tips: [
        '列数变化要配合 gap 和 minmax()，避免卡片被挤扁。',
        '响应式网格优先用 auto-fit/minmax，不一定需要 JS 计算列数。',
        '本课用 JS 返回列数，是为了让你能对断点逻辑写快速单测。',
      ],
    }),
    makeLesson({
      key: 'responsive-container-rule',
      title: '容器查询规则',
      description: '实现 containerRule，生成带容器名和最小宽度的 @container 规则，并校验非法名称。',
      code: `export function containerRule(name: string, minWidth: number, declarations: string): string {
  // TODO: 生成 @container 规则；name 只允许字母、数字和短横线
  return '';
}
`,
      solution: `export function containerRule(name: string, minWidth: number, declarations: string): string {
  if (!/^[a-z][a-z0-9-]*$/i.test(name)) throw new Error('invalid container name');
  if (!Number.isFinite(minWidth) || minWidth <= 0) throw new Error('invalid container width');
  return \`@container \${name} (min-width: \${minWidth}px) {\\n  \${declarations}\\n}\`;
}
`,
      visible: `import { containerRule } from './lesson';

describe('containerRule', () => {
  test('生成容器查询规则', () => {
    expect(containerRule('card', 420, 'display: grid;')).toBe(
      '@container card (min-width: 420px) {\\n  display: grid;\\n}',
    );
  });
  test('非法容器名抛错', () => {
    expect(() => containerRule('card; body', 420, 'display: grid;')).toThrow();
  });
});
`,
      hidden: `import { containerRule } from './lesson';

describe('containerRule 隐藏校验', () => {
  test('拒绝非正宽度', () => {
    expect(() => containerRule('card', 0, 'display: grid;')).toThrow();
    expect(() => containerRule('card', Number.NaN, 'display: grid;')).toThrow();
  });
});
`,
      tips: [
        '容器查询让组件按父容器宽度响应，而不是只看整个视口。',
        '容器名要符合 CSS 标识符规则，拼接前先校验。',
        '组件库里的卡片、侧栏特别适合容器查询。',
      ],
    }),
  ],
};

const domChapter: Chapter = {
  key: 'dom-rendering',
  title: '应用篇 2：DOM 与浏览器渲染',
  description: '用真实 DOM API 查询、渲染列表、做事件委托，并理解浏览器如何安全地更新界面。',
  lessons: [
    makeLesson({
      environment: 'jsdom',
      key: 'dom-read-title',
      title: '查询与读取 DOM',
      description: '实现 readTitle：从根节点查询 [data-testid="title"]，返回去空格后的文本。',
      code: `export function readTitle(root: ParentNode): string {
  // TODO: 查询 [data-testid="title"] 并读取 textContent
  return '';
}
`,
      solution: `export function readTitle(root: ParentNode): string {
  const node = root.querySelector('[data-testid="title"]');
  return node?.textContent?.trim() ?? '';
}
`,
      visible: `import { readTitle } from './lesson';

describe('readTitle', () => {
  test('读取并去掉首尾空格', () => {
    const root = document.createElement('section');
    root.innerHTML = '<h1 data-testid="title">  StackGym  </h1>';
    expect(readTitle(root)).toBe('StackGym');
  });
});
`,
      hidden: `import { readTitle } from './lesson';

describe('readTitle 隐藏校验', () => {
  test('缺少目标节点时返回空字符串', () => {
    expect(readTitle(document.createElement('div'))).toBe('');
  });
});
`,
      tips: [
        '优先用 data-testid 或语义角色查询，避免依赖脆弱的样式类名。',
        'textContent 可能包含空白，展示前要 trim。',
        '查询结果可能为 null，类型上要显式处理。',
      ],
    }),
    makeLesson({
      environment: 'jsdom',
      key: 'dom-render-list',
      title: '渲染列表',
      description: '实现 renderList：清空容器，把字符串数组渲染成 li，并保留顺序。',
      code: `export function renderList(root: HTMLElement, items: string[]): void {
  // TODO: 清空 root，并为每个 item 创建 li
}
`,
      solution: `export function renderList(root: HTMLElement, items: string[]): void {
  root.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      return li;
    }),
  );
}
`,
      visible: `import { renderList } from './lesson';

describe('renderList', () => {
  test('渲染数量、顺序和文本', () => {
    const root = document.createElement('ul');
    renderList(root, ['HTML', 'CSS', 'JavaScript']);
    const items = [...root.querySelectorAll('li')];
    expect(items).toHaveLength(3);
    expect(items.map((item) => item.textContent)).toEqual(['HTML', 'CSS', 'JavaScript']);
  });
});
`,
      hidden: `import { renderList } from './lesson';

describe('renderList 隐藏校验', () => {
  test('再次渲染会替换旧内容', () => {
    const root = document.createElement('ul');
    renderList(root, ['旧']);
    renderList(root, ['新一', '新二']);
    expect([...root.querySelectorAll('li')].map((item) => item.textContent)).toEqual(['新一', '新二']);
  });
});
`,
      tips: [
        'replaceChildren 一次替换全部子节点，比先 innerHTML="" 再逐个 append 更清晰。',
        '列表项文本用 textContent，天然避免 HTML 注入。',
        '真实 React/Vue 会做 diff，但理解手动 DOM 更新有助于排查渲染问题。',
      ],
    }),
    makeLesson({
      environment: 'jsdom',
      key: 'dom-event-delegation',
      title: '事件委托',
      description: '实现 bindDelete：在列表根节点监听 click，通过 closest 找到 data-id，并返回解绑函数。',
      code: `export function bindDelete(root: HTMLElement, onDelete: (id: string) => void): () => void {
  // TODO: 事件委托 + 返回清理函数
  return () => {};
}
`,
      solution: `export function bindDelete(root: HTMLElement, onDelete: (id: string) => void): () => void {
  const handler = (event: Event) => {
    const target = event.target as HTMLElement | null;
    const item = target?.closest<HTMLElement>('[data-id]');
    if (item && root.contains(item)) onDelete(item.dataset.id ?? '');
  };
  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}
`,
      visible: `import { bindDelete } from './lesson';

describe('bindDelete', () => {
  test('点击子按钮时把对应 id 传给回调', () => {
    const root = document.createElement('ul');
    root.innerHTML = '<li data-id="a"><button>删除</button></li><li data-id="b"><button>删除</button></li>';
    const seen: string[] = [];
    bindDelete(root, (id) => seen.push(id));
    (root.querySelector('li[data-id="b"] button') as HTMLButtonElement).click();
    expect(seen).toEqual(['b']);
  });
});
`,
      hidden: `import { bindDelete } from './lesson';

describe('bindDelete 隐藏校验', () => {
  test('解绑后不再触发', () => {
    const root = document.createElement('ul');
    root.innerHTML = '<li data-id="a"><button>删除</button></li>';
    let count = 0;
    const unbind = bindDelete(root, () => count++);
    unbind();
    (root.querySelector('button') as HTMLButtonElement).click();
    expect(count).toBe(0);
  });
});
`,
      tips: [
        '事件委托把监听器放在父节点，列表增删时不用反复绑定。',
        'closest 要确认命中的元素仍在 root 内，避免外部节点冒泡误伤。',
        '组件卸载时一定要移除监听器，否则会泄漏。',
      ],
    }),
    makeLesson({
      environment: 'jsdom',
      key: 'dom-safe-html',
      title: '安全写入文本',
      description: '实现 renderMessage：用 textContent 写入用户消息，保证 HTML 标签不会被浏览器执行。',
      code: `export function renderMessage(root: HTMLElement, message: string): void {
  // TODO: 安全地把 message 写入 root
}
`,
      solution: `export function renderMessage(root: HTMLElement, message: string): void {
  root.textContent = message;
}
`,
      visible: `import { renderMessage } from './lesson';

describe('renderMessage', () => {
  test('HTML 被当作纯文本而不是元素', () => {
    const root = document.createElement('div');
    renderMessage(root, '<img src=x onerror=alert(1)>你好');
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toBe('<img src=x onerror=alert(1)>你好');
  });
});
`,
      hidden: `import { renderMessage } from './lesson';

describe('renderMessage 隐藏校验', () => {
  test('不会清空为 HTML 实体转义文本', () => {
    const root = document.createElement('div');
    renderMessage(root, 'A & B');
    expect(root.textContent).toBe('A & B');
    expect(root.innerHTML).toBe('A &amp; B');
  });
});
`,
      tips: [
        'textContent 把输入当纯文本，是展示用户内容最安全的默认选择。',
        'innerHTML 只在内容可信或已经过严格 sanitize 时使用。',
        '安全测试要断言“没有生成元素”，而不只是检查文本包含。',
      ],
    }),
  ],
};

const formsChapter: Chapter = {
  key: 'forms-auth',
  title: '应用篇 3：表单与鉴权',
  description: '从表单校验、FormData 取值到 token 过期判断和路由守卫，完成真实应用的输入与访问控制。',
  lessons: [
    makeLesson({
      key: 'form-validate-signup',
      title: '注册表单校验',
      description: '实现 validateSignup，返回 email/password 字段错误；邮箱格式错误或密码少于 8 位都要报错。',
      code: `export type SignupInput = { email: string; password: string };

export function validateSignup(input: SignupInput): Record<string, string> {
  // TODO: 返回字段错误对象
  return {};
}
`,
      solution: `export type SignupInput = { email: string; password: string };

export function validateSignup(input: SignupInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(input.email)) errors.email = '请输入有效邮箱';
  if (input.password.length < 8) errors.password = '密码至少 8 位';
  return errors;
}
`,
      visible: `import { validateSignup } from './lesson';

describe('validateSignup', () => {
  test('返回具体字段错误', () => {
    expect(validateSignup({ email: 'bad', password: '123' })).toEqual({
      email: '请输入有效邮箱',
      password: '密码至少 8 位',
    });
  });
  test('合法输入没有错误', () => {
    expect(validateSignup({ email: 'a@b.com', password: '12345678' })).toEqual({});
  });
});
`,
      hidden: `import { validateSignup } from './lesson';

describe('validateSignup 隐藏校验', () => {
  test('拒绝缺少点号的邮箱和空密码', () => {
    expect(validateSignup({ email: 'a@b', password: '' })).toEqual({
      email: '请输入有效邮箱',
      password: '密码至少 8 位',
    });
  });
});
`,
      tips: [
        '校验函数返回字段错误对象，UI 才能把错误显示在对应输入框下。',
        '前端校验是体验优化，服务端仍必须重复校验。',
        '错误文案要具体，避免只返回一个布尔值。',
      ],
    }),
    makeLesson({
      environment: 'jsdom',
      key: 'form-read-values',
      title: '读取 FormData',
      description: '实现 readForm，把原生表单的 name/value 读成普通对象，供提交前校验或请求体使用。',
      code: `export function readForm(form: HTMLFormElement): Record<string, string> {
  // TODO: 用 FormData 读取表单值
  return {};
}
`,
      solution: `export function readForm(form: HTMLFormElement): Record<string, string> {
  return Object.fromEntries(
    [...new FormData(form).entries()].map(([key, value]) => [key, String(value)]),
  );
}
`,
      visible: `import { readForm } from './lesson';

describe('readForm', () => {
  test('读取 input 的 name 和 value', () => {
    const form = document.createElement('form');
    form.innerHTML = '<input name="email" value="a@b.com"><input name="plan" value="pro">';
    expect(readForm(form)).toEqual({ email: 'a@b.com', plan: 'pro' });
  });
});
`,
      hidden: `import { readForm } from './lesson';

describe('readForm 隐藏校验', () => {
  test('没有 name 的输入不会进入结果', () => {
    const form = document.createElement('form');
    form.innerHTML = '<input value="ignored"><input name="ok" value="yes">';
    expect(readForm(form)).toEqual({ ok: 'yes' });
  });
});
`,
      tips: [
        'FormData 只会收集有 name 的控件，这是很多“表单值丢失”问题的根因。',
        '多选框和文件字段的值类型不同，真实项目要按字段单独处理。',
        '把读取和校验拆开，提交逻辑更容易测试。',
      ],
    }),
    makeLesson({
      key: 'auth-token-expiry',
      title: '判断 Token 过期',
      description: '实现 isTokenExpired：解析 JWT 的 payload.exp，与当前时间比较；格式错误按过期处理。',
      code: `export function isTokenExpired(token: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  // TODO: 解析 JWT 第二段 payload，比较 exp
  return true;
}
`,
      solution: `export function isTokenExpired(token: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return true;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const data = JSON.parse(atob(padded)) as { exp?: number };
    return typeof data.exp !== 'number' || data.exp <= nowSeconds;
  } catch {
    return true;
  }
}
`,
      visible: `import { isTokenExpired } from './lesson';

function tokenWith(exp: number): string {
  return \`x.\${btoa(JSON.stringify({ exp }))}.y\`;
}

describe('isTokenExpired', () => {
  test('比较 exp 与当前时间', () => {
    expect(isTokenExpired(tokenWith(200), 100)).toBe(false);
    expect(isTokenExpired(tokenWith(100), 100)).toBe(true);
    expect(isTokenExpired(tokenWith(50), 100)).toBe(true);
  });
  test('格式错误按过期处理', () => {
    expect(isTokenExpired('not-a-jwt', 100)).toBe(true);
  });
});
`,
      hidden: `import { isTokenExpired } from './lesson';

describe('isTokenExpired 隐藏校验', () => {
  test('缺少 exp 也按过期处理', () => {
    const token = \`x.\${btoa(JSON.stringify({ sub: 'u1' }))}.y\`;
    expect(isTokenExpired(token, 100)).toBe(true);
  });
});
`,
      tips: [
        '这里只解析 payload 做前端体验判断，绝不能替代服务端签名校验。',
        'JWT 使用 base64url，解析前要把 -/_ 换回 +// 并补 padding。',
        '过期或格式错误都应保守地视为不可用。',
      ],
    }),
    makeLesson({
      key: 'auth-route-guard',
      title: '路由访问守卫',
      description: '实现 canAccess：token 未过期且用户角色包含目标角色时放行，否则拒绝。',
      code: `export type Session = { tokenExpired: boolean; roles: string[] };

export function canAccess(session: Session | null, requiredRole: string): boolean {
  // TODO: 未登录、过期、角色不足都返回 false
  return false;
}
`,
      solution: `export type Session = { tokenExpired: boolean; roles: string[] };

export function canAccess(session: Session | null, requiredRole: string): boolean {
  if (!session || session.tokenExpired) return false;
  return session.roles.includes(requiredRole);
}
`,
      visible: `import { canAccess } from './lesson';

describe('canAccess', () => {
  test('登录、未过期且角色匹配才放行', () => {
    expect(canAccess({ tokenExpired: false, roles: ['admin'] }, 'admin')).toBe(true);
    expect(canAccess({ tokenExpired: false, roles: ['user'] }, 'admin')).toBe(false);
  });
});
`,
      hidden: `import { canAccess } from './lesson';

describe('canAccess 隐藏校验', () => {
  test('未登录或 token 过期一律拒绝', () => {
    expect(canAccess(null, 'user')).toBe(false);
    expect(canAccess({ tokenExpired: true, roles: ['admin'] }, 'admin')).toBe(false);
  });
});
`,
      tips: [
        '前端守卫只负责跳转和隐藏入口，真正的权限必须在服务端校验。',
        '把 session 建模为可空，强迫调用方处理未登录分支。',
        '角色判断用 includes，不要用字符串包含（admin 不应匹配 superadmin）。',
      ],
    }),
  ],
};

const securityChapter: Chapter = {
  key: 'web-security',
  title: '应用篇 4：Web 安全',
  description: '覆盖 XSS 转义、危险 URL、CSRF 请求头和 CORS 决策，建立前端安全边界。',
  lessons: [
    makeLesson({
      key: 'security-escape-html',
      title: 'HTML 转义',
      description: '实现 escapeHtml，转义 & < > " \'，让用户输入可以安全地放进 HTML 模板。',
      code: `export function escapeHtml(input: string): string {
  // TODO: 转义 5 个 HTML 特殊字符
  return input;
}
`,
      solution: `const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}
`,
      visible: `import { escapeHtml } from './lesson';

describe('escapeHtml', () => {
  test('转义所有关键字符', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
  });
  test('保留普通文本', () => {
    expect(escapeHtml('A & B')).toBe('A &amp; B');
  });
});
`,
      hidden: `import { escapeHtml } from './lesson';

describe('escapeHtml 隐藏校验', () => {
  test('单引号也转义，且不会二次转义', () => {
    expect(escapeHtml("it's")).toBe('it&#39;s');
    expect(escapeHtml('&lt;')).toBe('&amp;lt;');
  });
});
`,
      tips: [
        '转义顺序要先处理 &，否则会把已经生成的实体再转义一次。',
        '现代框架默认转义插值，危险的是 v-html、dangerouslySetInnerHTML 等逃生口。',
        '能用 textContent 就不要手写 HTML 拼接。',
      ],
    }),
    makeLesson({
      key: 'security-safe-url',
      title: '安全跳转 URL',
      description: '实现 safeUrl：只允许 http/https 和站内相对路径，拦截 javascript:、data: 等危险协议。',
      code: `export function safeUrl(raw: string, base = 'https://example.com'): string {
  // TODO: 解析 URL，只放行 http/https，否则返回 '#'
  return raw;
}
`,
      solution: `export function safeUrl(raw: string, base = 'https://example.com'): string {
  try {
    const url = new URL(raw, base);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '#';
  } catch {
    return '#';
  }
}
`,
      visible: `import { safeUrl } from './lesson';

describe('safeUrl', () => {
  test('允许 https 和站内相对路径', () => {
    expect(safeUrl('https://stackgym.dev')).toBe('https://stackgym.dev/');
    expect(safeUrl('/account')).toBe('https://example.com/account');
  });
  test('拦截 javascript: 协议', () => {
    expect(safeUrl('javascript:alert(1)')).toBe('#');
  });
});
`,
      hidden: `import { safeUrl } from './lesson';

describe('safeUrl 隐藏校验', () => {
  test('拦截 data: 和无法解析的值', () => {
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBe('#');
    expect(safeUrl('http://[bad')).toBe('#');
  });
});
`,
      tips: [
        '用 URL 解析而不是字符串 startsWith，协议判断才可靠。',
        '跳转地址来自用户输入时，还要防开放重定向。',
        '相对路径会基于 base 解析，部署到子路径时要传对 base。',
      ],
    }),
    makeLesson({
      key: 'security-csrf-header',
      title: 'CSRF 请求头',
      description: '实现 withCsrf，把 token 加进请求头且不修改原对象；空 token 直接抛错。',
      code: `export function withCsrf(headers: Record<string, string>, token: string): Record<string, string> {
  // TODO: 返回带 X-CSRF-Token 的新对象
  return headers;
}
`,
      solution: `export function withCsrf(headers: Record<string, string>, token: string): Record<string, string> {
  if (!token.trim()) throw new Error('missing csrf token');
  return { ...headers, 'X-CSRF-Token': token };
}
`,
      visible: `import { withCsrf } from './lesson';

describe('withCsrf', () => {
  test('添加请求头且不修改原对象', () => {
    const original = { Accept: 'application/json' };
    const next = withCsrf(original, 'abc123');
    expect(next).toEqual({ Accept: 'application/json', 'X-CSRF-Token': 'abc123' });
    expect(original).toEqual({ Accept: 'application/json' });
  });
  test('空 token 抛错', () => {
    expect(() => withCsrf({}, '  ')).toThrow();
  });
});
`,
      hidden: `import { withCsrf } from './lesson';

describe('withCsrf 隐藏校验', () => {
  test('不会覆盖原对象里的其他安全头', () => {
    const next = withCsrf({ 'X-Requested-With': 'fetch' }, 't');
    expect(next['X-Requested-With']).toBe('fetch');
  });
});
`,
      tips: [
        'CSRF token 要放在服务端校验的自定义头里，不要只放在 Cookie。',
        '返回新对象能避免多个请求共享同一个 headers 对象时互相污染。',
        'SameSite Cookie 能降低风险，但不能完全替代 CSRF token。',
      ],
    }),
    makeLesson({
      key: 'security-cors-decision',
      title: 'CORS 响应决策',
      description: '实现 corsHeaders：origin 在白名单内时返回允许头，否则返回 null，供服务端拒绝跨域。',
      code: `export function corsHeaders(origin: string, allowedOrigins: string[]): Record<string, string> | null {
  // TODO: 精确匹配白名单，返回 ACAO/ACAC
  return null;
}
`,
      solution: `export function corsHeaders(origin: string, allowedOrigins: string[]): Record<string, string> | null {
  if (!allowedOrigins.includes(origin)) return null;
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
  };
}
`,
      visible: `import { corsHeaders } from './lesson';

describe('corsHeaders', () => {
  test('白名单 origin 返回允许头', () => {
    expect(corsHeaders('https://app.example.com', ['https://app.example.com'])).toEqual({
      'Access-Control-Allow-Origin': 'https://app.example.com',
      'Access-Control-Allow-Credentials': 'true',
    });
  });
  test('非白名单返回 null', () => {
    expect(corsHeaders('https://evil.example', ['https://app.example.com'])).toBeNull();
  });
});
`,
      hidden: `import { corsHeaders } from './lesson';

describe('corsHeaders 隐藏校验', () => {
  test('不做前缀或通配匹配', () => {
    expect(corsHeaders('https://app.example.com.evil', ['https://app.example.com'])).toBeNull();
  });
});
`,
      tips: [
        '带 credentials 的 CORS 不能用 Access-Control-Allow-Origin: *。',
        'origin 必须精确匹配，不要用 startsWith 做白名单。',
        'CORS 是浏览器读取响应的规则，不是服务端鉴权。',
      ],
    }),
  ],
};

const deliveryChapter: Chapter = {
  key: 'frontend-delivery',
  title: '应用篇 5：部署与持续交付',
  description: '把环境变量、构建缓存、健康检查和版本发布串成一条可验证的前端交付链路。',
  lessons: [
    makeLesson({
      key: 'delivery-client-env',
      title: '校验构建环境变量',
      description: '实现 readClientEnv：读取 VITE_API_URL 和 VITE_APP_ENV，缺失或 URL 非法时抛错。',
      code: `export type ClientEnv = { apiUrl: string; appEnv: string };

export function readClientEnv(env: Record<string, string | undefined>): ClientEnv {
  // TODO: 校验必填项与 URL
  return { apiUrl: '', appEnv: '' };
}
`,
      solution: `export type ClientEnv = { apiUrl: string; appEnv: string };

export function readClientEnv(env: Record<string, string | undefined>): ClientEnv {
  const apiUrl = env.VITE_API_URL?.trim();
  const appEnv = env.VITE_APP_ENV?.trim();
  if (!apiUrl || !appEnv) throw new Error('missing client env');
  try {
    new URL(apiUrl);
  } catch {
    throw new Error('invalid VITE_API_URL');
  }
  return { apiUrl, appEnv };
}
`,
      visible: `import { readClientEnv } from './lesson';

describe('readClientEnv', () => {
  test('读取并去掉空格', () => {
    expect(readClientEnv({ VITE_API_URL: ' https://api.example.com ', VITE_APP_ENV: ' production ' })).toEqual({
      apiUrl: 'https://api.example.com',
      appEnv: 'production',
    });
  });
  test('缺少变量抛错', () => {
    expect(() => readClientEnv({ VITE_API_URL: 'https://api.example.com' })).toThrow();
  });
});
`,
      hidden: `import { readClientEnv } from './lesson';

describe('readClientEnv 隐藏校验', () => {
  test('非法 URL 抛错', () => {
    expect(() => readClientEnv({ VITE_API_URL: 'not-a-url', VITE_APP_ENV: 'prod' })).toThrow();
  });
});
`,
      tips: [
        'Vite 只暴露 VITE_ 前缀变量给浏览器，别把服务端密钥放进去。',
        '构建时缺失变量应尽早失败，不要等到运行时白屏。',
        '环境变量文件不要提交真实密钥，用 .env.example 记录字段。',
      ],
    }),
    makeLesson({
      key: 'delivery-cache-key',
      title: 'CI 缓存键',
      description: '实现 cacheKey：用 Node 主版本和 lockfile 哈希生成稳定缓存键，哈希只取前 12 位。',
      code: `export function cacheKey(lockHash: string, nodeVersion: string): string {
  // TODO: 生成 node-<major>-<hash12>
  return '';
}
`,
      solution: `export function cacheKey(lockHash: string, nodeVersion: string): string {
  const major = nodeVersion.replace(/^v/, '').split('.')[0];
  if (!major || !lockHash) throw new Error('missing cache input');
  return \`node-\${major}-\${lockHash.slice(0, 12)}\`;
}
`,
      visible: `import { cacheKey } from './lesson';

describe('cacheKey', () => {
  test('组合主版本和哈希前缀', () => {
    expect(cacheKey('abcdef1234567890', 'v22.12.0')).toBe('node-22-abcdef123456');
    expect(cacheKey('abcdef1234567890', '20.1.0')).toBe('node-20-abcdef123456');
  });
});
`,
      hidden: `import { cacheKey } from './lesson';

describe('cacheKey 隐藏校验', () => {
  test('缺少输入抛错', () => {
    expect(() => cacheKey('', '22')).toThrow();
  });
});
`,
      tips: [
        '缓存键要同时包含运行时版本和依赖锁文件哈希。',
        '哈希截断到 12 位通常足够区分，又能保持键短。',
        '缓存键变了要能自动失效，不要把随机数放进去。',
      ],
    }),
    makeLesson({
      key: 'delivery-health-check',
      title: '部署健康检查',
      description: '实现 isDeployHealthy：状态码 2xx 且延迟不超过预算才视为健康。',
      code: `export type Health = { status: number; latencyMs: number };

export function isDeployHealthy(health: Health, budgetMs: number): boolean {
  // TODO: 2xx 且 latencyMs <= budgetMs
  return false;
}
`,
      solution: `export type Health = { status: number; latencyMs: number };

export function isDeployHealthy(health: Health, budgetMs: number): boolean {
  return health.status >= 200 && health.status < 300 && health.latencyMs <= budgetMs;
}
`,
      visible: `import { isDeployHealthy } from './lesson';

describe('isDeployHealthy', () => {
  test('2xx 且延迟在预算内才健康', () => {
    expect(isDeployHealthy({ status: 200, latencyMs: 120 }, 300)).toBe(true);
    expect(isDeployHealthy({ status: 500, latencyMs: 120 }, 300)).toBe(false);
    expect(isDeployHealthy({ status: 200, latencyMs: 301 }, 300)).toBe(false);
  });
});
`,
      hidden: `import { isDeployHealthy } from './lesson';

describe('isDeployHealthy 隐藏校验', () => {
  test('204 和边界延迟也通过', () => {
    expect(isDeployHealthy({ status: 204, latencyMs: 300 }, 300)).toBe(true);
  });
});
`,
      tips: [
        '健康检查要同时看状态码和延迟，避免“能返回但慢到不可用”。',
        '部署后先跑 smoke test，再切流量。',
        '健康端点不要依赖过多下游，否则会把局部故障放大成整体不可用。',
      ],
    }),
    makeLesson({
      key: 'delivery-bump-version',
      title: '发布版本号',
      description: '实现 bumpVersion：支持 patch/minor/major 三种语义化版本递增，非法输入抛错。',
      code: `export type Bump = 'patch' | 'minor' | 'major';

export function bumpVersion(current: string, bump: Bump): string {
  // TODO: 解析 x.y.z 并递增对应位
  return current;
}
`,
      solution: `export type Bump = 'patch' | 'minor' | 'major';

export function bumpVersion(current: string, bump: Bump): string {
  const match = /^(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(current);
  if (!match) throw new Error('invalid semver');
  let [, major, minor, patch] = match.map(Number);
  if (bump === 'major') return \`\${major + 1}.0.0\`;
  if (bump === 'minor') return \`\${major}.\${minor + 1}.0\`;
  if (bump === 'patch') return \`\${major}.\${minor}.\${patch + 1}\`;
  throw new Error('invalid bump');
}
`,
      visible: `import { bumpVersion } from './lesson';

describe('bumpVersion', () => {
  test('按语义化版本递增并清零低位', () => {
    expect(bumpVersion('1.2.3', 'patch')).toBe('1.2.4');
    expect(bumpVersion('1.2.3', 'minor')).toBe('1.3.0');
    expect(bumpVersion('1.2.3', 'major')).toBe('2.0.0');
  });
  test('非法版本抛错', () => {
    expect(() => bumpVersion('1.2', 'patch')).toThrow();
  });
});
`,
      hidden: `import { bumpVersion } from './lesson';

describe('bumpVersion 隐藏校验', () => {
  test('多位数版本也正确', () => {
    expect(bumpVersion('10.9.99', 'patch')).toBe('10.9.100');
    expect(bumpVersion('10.9.99', 'minor')).toBe('10.10.0');
  });
});
`,
      tips: [
        '语义化版本的主版本用于不兼容变更，次版本用于向后兼容的新功能。',
        '发版脚本要拒绝非法版本，不要静默返回原值。',
        '版本号通常由 CI 根据提交类型自动计算，避免手改漏改。',
      ],
    }),
  ],
};

export const frontendApplicationChapters: Chapter[] = [
  responsiveChapter,
  domChapter,
  formsChapter,
  securityChapter,
  deliveryChapter,
];
