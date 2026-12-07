/**
 * jsdom / React 课时的运行示例。
 *
 * 每个片段在 `server/runner/jsdomPreview.ts` 生成的 harness 里执行：
 * - 可直接使用 `lesson`（用户代码的导出）、`React`、`renderToStaticMarkup`；
 * - 已注入 happy-dom 的 `window` / `document` / `localStorage` 等全局对象；
 * - 只做一次渲染或调用，交互边界仍由「运行测试」验证。
 */
export const jsdomPreviews: Record<string, string> = {
  'browser-storage': `const storage = lesson.createStorage('demo');
storage.set('profile', { name: 'Ada' });
console.log(JSON.stringify({
  value: storage.get('profile'),
  raw: localStorage.getItem('demo:profile'),
}));`,

  'browser-event-delegate': `const root = document.createElement('div');
root.innerHTML = '<button data-id="42">删除</button>';
const hits: string[] = [];
const off = lesson.delegate(root, 'button', 'click', (element) => hits.push(element.getAttribute('data-id') || ''));
root.querySelector('button').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
off();
console.log(JSON.stringify({ hits }));`,

  'react-badge-props': `const { Badge } = lesson;
console.log(renderToStaticMarkup(<Badge tone="success">已通过</Badge>));`,

  'react-toggle-state': `const { Toggle } = lesson;
console.log(renderToStaticMarkup(<Toggle label="通知" />));`,

  'react-search-form': `const { SearchBox } = lesson;
console.log(renderToStaticMarkup(<SearchBox onSearch={() => undefined} />));`,

  'react-todo-list': `const { TodoList } = lesson;
console.log(renderToStaticMarkup(<TodoList todos={[
  { id: '1', text: '写作业', done: false },
  { id: '2', text: '跑步', done: true },
]} />));`,

  'react-debounced-value': `const { useDebouncedValue } = lesson;
function Demo() {
  const value = useDebouncedValue('初始值', 10);
  return <p>{value}</p>;
}
console.log(renderToStaticMarkup(<Demo />));`,

  'react-effect-fetch': `const { UserCard } = lesson;
console.log(renderToStaticMarkup(
  <UserCard userId="1" load={async () => 'Ada'} />,
));`,

  'react-context-reducer': `const { cartReducer } = lesson;
let state = cartReducer([], { type: 'add', item: { id: 'book', name: '书', price: 39 } });
state = cartReducer(state, { type: 'add', item: { id: 'book', name: '书', price: 39 } });
state = cartReducer(state, { type: 'add', item: { id: 'pen', name: '笔', price: 5 } });
console.log(JSON.stringify(state));`,

  'react-error-boundary': `const { ErrorBoundary } = lesson;
const boundary = new ErrorBoundary({ fallback: <p>已捕获</p>, children: null });
boundary.state = ErrorBoundary.getDerivedStateFromError();
console.log(renderToStaticMarkup(boundary.render()));`,

  'dom-read-title': `const root = document.createElement('div');
root.innerHTML = '<h1 data-testid="title">你好，DOM</h1>';
console.log(lesson.readTitle(root));`,

  'dom-render-list': `const root = document.createElement('div');
lesson.renderList(root, ['HTML', 'CSS', 'JavaScript']);
console.log(root.innerHTML);`,

  'dom-event-delegation': `const root = document.createElement('div');
root.innerHTML = '<button data-id="7" class="delete">删除</button>';
const hits: string[] = [];
const off = lesson.bindDelete(root, (id) => hits.push(id));
root.querySelector('.delete').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
off();
console.log(JSON.stringify({ hits }));`,

  'dom-safe-html': `const root = document.createElement('div');
lesson.renderMessage(root, '<img src=x onerror="alert(1)">安全内容');
console.log(root.innerHTML);`,

  'form-read-values': `const form = document.createElement('form');
form.innerHTML = '<input name="email" value="ada@example.com"><input name="role" value="admin">';
console.log(JSON.stringify(lesson.readForm(form)));`,

  'rt-greeting': `const { Greeting } = lesson;
console.log(renderToStaticMarkup(<Greeting name="Ada" />));`,

  'rt-counter': `const { Counter } = lesson;
console.log(renderToStaticMarkup(<Counter />));`,

  'rt-mirror': `const { Mirror } = lesson;
console.log(renderToStaticMarkup(<Mirror />));`,

  'project-react': `const { TodoList } = lesson;
console.log(renderToStaticMarkup(<TodoList initial={[
  { id: '1', text: '写作业', done: false },
  { id: '2', text: '跑步', done: true },
]} />));`,
};
