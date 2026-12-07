/**
 * 测试专项「运行示例」脚本。
 *
 * 这些课时原本只提供「运行测试」，学习者在写断言前看不到被测行为。
 * 每个示例都是自包含的纯 JS/TS，不依赖浏览器、MSW 或 Playwright：
 * 先把行为打印出来，再让学习者回到编辑器写测试。
 *
 * 注意：脚本由服务端执行，不能引用课程数据里的 extraFiles；示例应保持
 * 可独立运行，避免把“示例失败”误判成“用户测试失败”。
 */
export const vitestTestDemos: Record<string, string> = {
  // 第十三章：Vitest 基础入门
  'first-test': `
const add = (a, b) => a + b;
const cases = [[1, 2, 3], [0, 0, 0], [-1, 1, 0], [100, 200, 300]];
for (const [a, b, expected] of cases) {
  console.log('add(' + a + ', ' + b + ') = ' + add(a, b) + '（期望 ' + expected + '）');
}
`,
  'matchers-basic': `
const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log('toBe(2 + 2, 4) =', Object.is(2 + 2, 4));
console.log('toEqual({name:"Vitest"}, {name:"Vitest"}) =', deepEqual({ name: 'Vitest' }, { name: 'Vitest' }));
console.log('null 是 null =', null === null);
console.log('空字符串为假 =', !'');
console.log('字符串包含 Vitest =', 'Hello Vitest'.includes('Vitest'));
console.log('正则匹配 hello =', /hello/.test('hello world'));
console.log('10 > 5 =', 10 > 5);
`,
  'run-mode': `
const commands = ['vitest（watch）', 'vitest run（单次）', 'vitest --ui（界面）', 'vitest -t "add"（按名称筛选）'];
console.log('常用运行方式：');
for (const command of commands) console.log('- ' + command);
const tests = ['add works', 'add handles zero', 'subtract works'];
console.log('按名称筛选 add：', tests.filter((name) => name.includes('add')));
`,

  // 第十四章：测试结构
  'describe-it': `
const suite = {
  name: 'Calculator',
  children: [
    { name: 'add', tests: ['should add two positive numbers', 'should handle negative numbers'] },
    { name: 'subtract', tests: ['should subtract two numbers'] },
  ],
};
console.log(JSON.stringify(suite, null, 2));
`,
  'before-after': `
const log = [];
log.push('beforeAll：连接数据库');
for (const name of ['first operation', 'second operation']) {
  log.push('beforeEach：重置数据');
  log.push('test：' + name);
  log.push('afterEach：清理数据');
}
log.push('afterAll：断开数据库');
console.log(log.join('\\n'));
`,
  'skip-only': `
const tests = [
  { name: 'always run this', status: 'run' },
  { name: 'skip this test', status: 'skip' },
  { name: 'only this test runs', status: 'only' },
  { name: 'implement this later', status: 'todo' },
];
for (const item of tests) console.log(item.status.toUpperCase().padEnd(5), item.name);
console.log('实际执行：always run this + only this test runs');
`,

  // 第十五章：Mock 与 Stub
  'vi-fn': `
function createMock(implementation) {
  const calls = [];
  const fn = (...args) => {
    calls.push(args);
    return implementation ? implementation(...args) : undefined;
  };
  fn.calls = calls;
  return fn;
}
const mockFn = createMock();
mockFn('hello', 123);
console.log('调用参数：', JSON.stringify(mockFn.calls));
const withReturn = createMock(() => 'mocked');
console.log('mockReturnValue 后：', withReturn());
`,
  'vi-mock': `
const realApi = {
  fetchUser: async (id) => ({ id, name: 'User ' + id }),
};
const mockedApi = {
  fetchUser: async () => ({ id: 1, name: 'Test' }),
};
(async () => {
  console.log('真实模块：', await realApi.fetchUser(7));
  console.log('替换后的模块：', await mockedApi.fetchUser(7));
})();
`,
  'vi-spy': `
const obj = { getName: () => 'original' };
const original = obj.getName;
let calls = 0;
obj.getName = function () {
  calls += 1;
  return original();
};
console.log('监控后调用：', obj.getName(), '；调用次数：', calls);
obj.getName = () => 'mocked';
console.log('替换实现：', obj.getName());
obj.getName = original;
console.log('恢复后：', obj.getName());
`,
  'vi-clear': `
function createMock() {
  let calls = 0;
  const fn = () => {
    calls += 1;
    return 'value';
  };
  fn.count = () => calls;
  fn.clear = () => { calls = 0; };
  return fn;
}
const mock = createMock();
mock();
mock();
console.log('清除前调用次数：', mock.count());
mock.clear();
console.log('清除后调用次数：', mock.count());
`,

  // 第十六章：异步测试
  'async-await': `
async function fetchData() {
  await new Promise((resolve) => setTimeout(resolve, 10));
  return { status: 'ok', items: 3 };
}
(async () => {
  const data = await fetchData();
  console.log('await 结果：', JSON.stringify(data));
})();
`,
  'promise-test': `
Promise.resolve(21)
  .then((value) => value * 2)
  .then((value) => console.log('链式结果：', value));
Promise.reject(new Error('boom')).catch((error) => console.log('捕获错误：', error.message));
`,
  'error-handling': `
function parseAge(text) {
  const age = Number(text);
  if (Number.isNaN(age)) throw new Error('not a number');
  if (age < 0) throw new Error('negative age');
  return age;
}
for (const input of ['18', 'abc', '-1']) {
  try {
    console.log('parseAge(' + input + ') =', parseAge(input));
  } catch (error) {
    console.log('parseAge(' + input + ') 抛出：', error.message);
  }
}
`,

  // 第十七章：数组和对象测试
  'deep-equal': `
const a = { user: { name: 'Ada' }, roles: ['admin'] };
const b = { user: { name: 'Ada' }, roles: ['admin'] };
console.log('toBe 引用相等：', a === b);
console.log('TODO 深度相等：', JSON.stringify(a) === JSON.stringify(b));
`,
  'array-matchers': `
const items = [
  { id: 1, done: false },
  { id: 2, done: true },
  { id: 3, done: false },
];
console.log('数组长度：', items.length);
console.log('包含 id=2：', items.some((item) => item.id === 2));
console.log('有未完成项：', items.some((item) => !item.done));
console.log('全部都有 id：', items.every((item) => typeof item.id === 'number'));
`,
  'object-matchers': `
const user = { id: 1, name: 'Ada', role: 'admin' };
console.log('部分字段匹配：', user.id === 1 && user.name === 'Ada');
console.log('扩展后对象：', JSON.stringify({ ...user, active: true }));
console.log('嵌套对象：', JSON.stringify({ profile: { city: 'Yangzhou' } }));
`,
  'combined-matchers': `
const order = {
  id: 'A1',
  items: [
    { name: 'keyboard', price: 199 },
    { name: 'mouse', price: 99 },
  ],
  total: 298,
};
console.log('有商品：', order.items.length > 0);
console.log('包含 keyboard：', order.items.some((item) => item.name === 'keyboard'));
console.log('总价等于各项之和：', order.total === order.items.reduce((sum, item) => sum + item.price, 0));
`,

  // 第十八章：Timer 和 Fake Timers
  'fake-timers': `
(async () => {
  const events = [];
  setTimeout(() => events.push('timer 20ms'), 20);
  events.push('同步代码');
  await new Promise((resolve) => setTimeout(resolve, 50));
  console.log(events.join(' -> '));
})();
`,
  'setinterval': `
(async () => {
  let count = 0;
  const timer = setInterval(() => {
    count += 1;
    console.log('tick', count);
    if (count === 3) clearInterval(timer);
  }, 10);
  await new Promise((resolve) => setTimeout(resolve, 60));
  console.log('最终次数：', count);
})();
`,
  'date-fake': `
const fixed = new Date('2026-01-01T00:00:00.000Z').getTime();
console.log('固定时间：', new Date(fixed).toISOString());
console.log('一天后：', new Date(fixed + 24 * 60 * 60 * 1000).toISOString());
console.log('当前年份：', new Date(fixed).getUTCFullYear());
`,

  // 第十九章：Snapshot 测试
  'snapshot-basic': `
const user = { id: 1, name: 'Ada', roles: ['admin', 'editor'] };
const snapshot = JSON.stringify(user, null, 2);
console.log('首次生成的快照：');
console.log(snapshot);
`,
  'snapshot-update': `
const oldSnapshot = JSON.stringify({ name: 'Ada', role: 'admin' }, null, 2);
const nextValue = { name: 'Ada', role: 'owner' };
console.log('旧快照：');
console.log(oldSnapshot);
console.log('新值：');
console.log(JSON.stringify(nextValue, null, 2));
console.log('需要更新快照：', oldSnapshot !== JSON.stringify(nextValue, null, 2));
`,

  // 第二十章：高级测试技巧
  'test-each': `
const cases = [
  ['Ada', 3],
  ['Grace', 5],
  ['Lin', 3],
];
for (const [name, expectedLength] of cases) {
  console.log('name=' + name + '，期望长度=' + expectedLength + '，实际=' + name.length);
}
`,
  'custom-matchers': `
function toBeWithin(actual, expected, tolerance) {
  return Math.abs(actual - expected) <= tolerance;
}
console.log('3.14 在 3.1 ± 0.05 内：', toBeWithin(3.14, 3.1, 0.05));
console.log('3.2 在 3.1 ± 0.05 内：', toBeWithin(3.2, 3.1, 0.05));
`,
  'setup-teardown': `
const log = [];
const setup = () => log.push('setup：创建临时目录');
const teardown = () => log.push('teardown：删除临时目录');
log.push('beforeAll');
for (const name of ['test 1', 'test 2']) {
  setup();
  log.push('run：' + name);
  teardown();
}
log.push('afterAll');
console.log(log.join('\\n'));
`,

  // 第二十一章：覆盖率与高级技巧
  'coverage-basics': `
function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}
for (const year of [2024, 2023, 1900, 2000]) {
  console.log(year + ' 是闰年：' + isLeapYear(year));
}
`,
  'test-tags': `
const tests = [
  { name: '快速用例', tag: 'run' },
  { name: '暂时跳过', tag: 'skip' },
  { name: '只跑这一个', tag: 'only' },
  { name: '以后再写', tag: 'todo' },
];
for (const test of tests) console.log('[' + test.tag + '] ' + test.name);
console.log('本次实际执行 run 与 only 的用例');
`,
  concurrent: `
(async () => {
  const started = Date.now();
  const tasks = [60, 20, 40].map((ms) => new Promise((resolve) => setTimeout(() => resolve(ms), ms)));
  const values = await Promise.all(tasks);
  console.log('完成值：', values);
  console.log('总耗时约：', Date.now() - started, 'ms（不是 120ms）');
})();
`,
  'retry-flaky': `
let attempts = 0;
function flaky() {
  attempts += 1;
  if (attempts < 3) throw new Error('flaky failure');
  return 'ok';
}
function retry(fn, times) {
  let lastError;
  for (let i = 0; i < times; i += 1) {
    try {
      return fn();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}
console.log('重试结果：', retry(flaky, 3), '；实际尝试：', attempts);
`,
  organization: `
const log = [];
log.push('describe Calculator');
log.push('beforeEach：重置计算器');
log.push('test add');
log.push('afterEach：清理状态');
log.push('describe subtract');
log.push('beforeEach：重置计算器');
log.push('test subtract');
log.push('afterEach：清理状态');
console.log(log.join('\\n'));
`,
  'mock-advanced': `
let call = 0;
const mock = () => {
  call += 1;
  return call === 1 ? 'first' : 'second';
};
console.log('第一次：', mock());
console.log('第二次：', mock());
console.log('固定时间：', new Date(1704067200000).toISOString());
`,
  benchmark: `
function work(n) {
  let sum = 0;
  for (let i = 0; i < n; i += 1) sum += i;
  return sum;
}
const samples = [];
for (let i = 0; i < 5; i += 1) {
  const started = performance.now();
  work(100000);
  samples.push(performance.now() - started);
}
const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
console.log('5 次采样耗时：', samples.map((value) => value.toFixed(2) + 'ms').join(', '));
console.log('平均耗时：', average.toFixed(2) + 'ms');
`,

  // 第二十二章：测试替身
  dummy: `
function createReport(logger) {
  logger.log('生成报表');
  return 'report-ready';
}
const dummyLogger = { log() {} };
console.log('Dummy 只是占位：', createReport(dummyLogger));
`,
  stub: `
function loadUser(repo) {
  return repo.findById(1);
}
const stubRepo = { findById: () => ({ id: 1, name: 'Stub User' }) };
console.log('Stub 固定返回：', loadUser(stubRepo));
`,
  spy: `
const service = {
  save(value) {
    return 'saved:' + value;
  },
};
const calls = [];
const original = service.save;
service.save = function (value) {
  calls.push(value);
  return original(value);
};
service.save('Ada');
console.log('Spy 记录调用：', calls);
console.log('原行为仍在：', service.save('Lin'));
`,
  fake: `
function createFakeRepo() {
  const rows = new Map();
  return {
    save(user) { rows.set(user.id, user); },
    findById(id) { return rows.get(id) ?? null; },
  };
}
const repo = createFakeRepo();
repo.save({ id: 1, name: 'Ada' });
console.log('Fake 保存后读取：', repo.findById(1));
console.log('Fake 未命中：', repo.findById(2));
`,
  'test-doubles-summary': `
const rows = [
  ['Dummy', '只填充参数，不参与逻辑', 'logger = { log() {} }'],
  ['Stub', '固定返回值', 'repo.findById = () => user'],
  ['Spy', '记录调用，保留原行为', 'spyOn(service, "save")'],
  ['Fake', '简化但可工作的实现', '内存 Map 仓库'],
];
for (const row of rows) console.log(row[0].padEnd(6), row[1], '| 例：' + row[2]);
`,

  // 第二十三章：测试数据构建
  'implicit-inline': `
const inlineUser = { name: 'Ada', role: 'admin' };
function makeUser() {
  return { name: 'Ada', role: 'admin' };
}
console.log('内联数据：', inlineUser);
console.log('工厂数据：', makeUser());
console.log('两者字段一致：', JSON.stringify(inlineUser) === JSON.stringify(makeUser()));
`,
  'factory-function': `
function makeUser(overrides = {}) {
  return { name: 'Ada', role: 'student', active: true, ...overrides };
}
console.log('默认用户：', makeUser());
console.log('管理员：', makeUser({ role: 'admin' }));
console.log('未激活：', makeUser({ active: false }));
`,
  'factory-sequence': `
let sequence = 0;
function makeUser() {
  sequence += 1;
  return { id: sequence, name: 'User ' + sequence };
}
console.log(makeUser());
console.log(makeUser());
console.log(makeUser());
`,

  // 第二十四章：Vitest 与 Jest 对比
  'syntax-comparison': `
const rows = [
  ['定义测试', 'test() / it()', 'test() / it()'],
  ['分组', 'describe()', 'describe()'],
  ['断言', 'expect()', 'expect()'],
  ['mock 函数', 'vi.fn()', 'jest.fn()'],
];
for (const row of rows) console.log(row[0].padEnd(8), 'Vitest: ' + row[1].padEnd(14), 'Jest: ' + row[2]);
`,
  'migration-guide': `
const mapping = [
  ['jest.fn()', 'vi.fn()'],
  ['jest.mock()', 'vi.mock()'],
  ['jest.spyOn()', 'vi.spyOn()'],
  ['jest.useFakeTimers()', 'vi.useFakeTimers()'],
];
for (const [from, to] of mapping) console.log(from + ' -> ' + to);
`,
  'why-vitest': `
console.log('Vitest 与 Vite 共享配置和转换链路');
console.log('原生 ESM、TypeScript、JSX 开箱即用');
console.log('与 Jest API 高度兼容，迁移成本低');
console.log('浏览器与 Node 环境可切换，覆盖率集成简单');
`,

  // 第二十五章：测试策略
  'state-vs-behavior': `
const account = { balance: 100 };
const audit = [];
function transfer(amount) {
  account.balance -= amount;
  audit.push('transfer:' + amount);
}
transfer(30);
console.log('状态验证：余额 =', account.balance);
console.log('行为验证：审计记录 =', audit);
`,
  'solitary-sociable': `
function priceWithTax(rateProvider) {
  return 100 * (1 + rateProvider());
}
const fixedRate = () => 0.1;
const realRate = () => 0.06;
console.log('独居测试（stub 税率）：', priceWithTax(fixedRate));
console.log('群居测试（真实依赖）：', priceWithTax(realRate));
`,
  'what-not-to-test': `
const examples = [
  ['普通 getter', '框架已经保证，重复测试价值低'],
  ['第三方库内部实现', '应测自己的集成边界'],
  ['业务规则', '必须测，且要覆盖边界'],
  ['纯样式细节', '优先用可访问性/行为断言'],
];
for (const [example, reason] of examples) console.log(example.padEnd(12), reason);
`,

  // 第二十九章：测试质量实验室
  'mutation-basics': `
function add(a, b) { return a + b; }
function isAdult(age) { return age >= 18; }
function isPositive(n) { return n > 0; }
console.log('add(1, 2) =', add(1, 2));
console.log('isAdult(20) =', isAdult(20), '；isAdult(17) =', isAdult(17));
console.log('isPositive(1) =', isPositive(1), '；isPositive(0) =', isPositive(0));
console.log('若把 >= 改成 >，isAdult(18) 会从 true 变成 false；只测 20 杀不死这个变异体');
`,
  'mutation-boundaries': `
function discount(price, isMember) {
  if (price < 0) throw new Error('price must be >= 0');
  if (price >= 100 && isMember) return price * 0.8;
  if (price >= 100) return price * 0.9;
  return price;
}
for (const [price, member] of [[99, true], [100, true], [100, false]]) {
  console.log('discount(' + price + ', ' + member + ') =', discount(price, member));
}
console.log('边界 100 与非会员组合，分别对应 >= 和 && 两个变异点');
`,
  'mutation-branches': `
function validatePassword(password) {
  if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) return true;
  return false;
}
for (const password of ['Abcdef12', 'Abc1', 'abcdef12', 'Abcdefgh']) {
  console.log(password.padEnd(10), '=>', validatePassword(password));
}
console.log('只测 Abcdef12，会漏掉太短、没有大写、没有数字三个失败分支');
`,
  'review-happy-path': `
function divide(a, b) {
  if (b === 0) throw new Error('cannot divide by zero');
  return a / b;
}
console.log('happy path：divide(10, 2) =', divide(10, 2));
try {
  divide(1, 0);
} catch (error) {
  console.log('除数为 0：', error.message);
}
console.log('只用 toBeDefined 断言，5、0、NaN 都能通过');
`,
  'review-overmock': `
const repo = { findById: async () => ({ id: 1, name: 'Ada' }) };
class UserService {
  constructor(repository) { this.repo = repository; }
  async getUser(id) {
    const user = await this.repo.findById(id);
    if (!user) throw new Error('not found');
    return user;
  }
}
(async () => {
  const service = new UserService(repo);
  console.log('真实映射结果：', await service.getUser(1));
  const missing = new UserService({ findById: async () => null });
  try {
    await missing.getUser(999);
  } catch (error) {
    console.log('not found 分支：', error.message);
  }
})();
`,
  'review-snapshot': `
const userCard = { name: 'Ada', role: 'admin', className: 'user-card' };
console.log('大快照会锁死整段结构：', JSON.stringify({ div: { className: userCard.className, children: ['h2:Ada', 'p:admin'] } }, null, 2));
console.log('语义断言只关心用户可见行为：', userCard.name === 'Ada' && userCard.role === 'admin');
`,

  // 第三十一章：测试出口与质量门禁
  'contract-fetch': `
async function fetchUser(fetchImpl, id) {
  const response = await fetchImpl('/api/users/' + id);
  return { status: response.status, body: await response.json() };
}
const fakeFetch = async (url) => ({
  status: 200,
  json: async () => ({ id: 1, path: url }),
});
(async () => {
  console.log('请求结果：', await fetchUser(fakeFetch, 1));
})();
`,
  'flaky-clock': `
function isExpired(createdAt, ttlMs, now = Date.now()) {
  return now - createdAt > ttlMs;
}
const createdAt = new Date('2026-01-01T00:00:00Z').getTime();
console.log('刚好过期边界：', isExpired(createdAt, 1000, createdAt + 1000));
console.log('超过 1ms：', isExpired(createdAt, 1000, createdAt + 1001));
`,
  'a11y-role': `
const button = { role: 'button', name: '保存' };
console.log('按角色查找：', button.role === 'button');
console.log('按可访问名称查找：', button.name === '保存');
console.log('即使按钮内部结构变化，角色和名称仍是用户意图');
`,
  'msw-fetch': `
async function getUser(fetchImpl) {
  const response = await fetchImpl('/api/users/1');
  return response.json();
}
const handler = async (url) => ({ json: async () => ({ url, id: 1, name: 'Ada' }) });
(async () => {
  console.log('MSW 风格 handler 返回：', await getUser(handler));
})();
`,
  'msw-errors': `
async function safeGetUser(fetchImpl) {
  try {
    const response = await fetchImpl('/api/users/1');
    if (response.status >= 500) throw new Error('server error');
    return await response.json();
  } catch (error) {
    return { error: error.message };
  }
}
(async () => {
  console.log('500 响应：', await safeGetUser(async () => ({ status: 500, json: async () => ({}) })));
  console.log('网络错误：', await safeGetUser(async () => { throw new Error('network down'); }));
})();
`,
  'msw-request': `
async function createUser(fetchImpl, payload) {
  return fetchImpl('/api/users', {
    method: 'POST',
    headers: { Authorization: 'Bearer token-1' },
    body: JSON.stringify(payload),
  });
}
const handler = async (url, init) => ({
  status: 201,
  body: JSON.parse(init.body),
  auth: init.headers.Authorization,
});
(async () => {
  console.log('请求体与鉴权头：', await createUser(handler, { name: 'Ada' }));
})();
`,
  'ci-gate': `
function shouldBlock({ failed, coverage, retries }) {
  if (failed > 0) return '阻断：存在失败用例';
  if (coverage < 80) return '阻断：覆盖率低于 80%';
  if (retries > 0) return '警告：存在 flaky，需要修复';
  return '通过';
}
console.log(shouldBlock({ failed: 0, coverage: 90, retries: 0 }));
console.log(shouldBlock({ failed: 1, coverage: 90, retries: 0 }));
console.log(shouldBlock({ failed: 0, coverage: 72, retries: 0 }));
console.log(shouldBlock({ failed: 0, coverage: 90, retries: 2 }));
`,

  // 第三十二章：Playwright E2E
  'e2e-first': `
const page = {
  url: '',
  async goto(url) { this.url = url; },
  getByRole(role, options) {
    return { role, name: options.name, exists: role === 'button' && options.name === '添加任务' };
  },
};
(async () => {
  await page.goto('http://localhost:4173/');
  const button = page.getByRole('button', { name: '添加任务' });
  console.log('打开页面：', page.url);
  console.log('找到按钮：', button.exists);
})();
`,
  'e2e-form': `
const state = { tasks: [], input: '' };
function addTask(title) {
  state.tasks.push(title);
  state.input = '';
}
addTask('写测试');
console.log('列表数量：', state.tasks.length);
console.log('统计文案：', state.tasks.length + ' 项任务');
console.log('输入框已清空：', state.input === '');
`,
  'e2e-filter': `
const tasks = [
  { title: '写测试', done: false },
  { title: '运行测试', done: true },
  { title: '提交代码', done: false },
];
for (const filter of ['all', 'active', 'done']) {
  const visible = tasks.filter((task) => filter === 'all' || (filter === 'done' ? task.done : !task.done));
  console.log(filter.padEnd(6), '数量：', visible.length, '；按钮 aria-pressed：', filter === 'all');
}
`,
  'e2e-network': `
async function loadTasks(route) {
  try {
    const response = await route();
    if (response.status === 500) throw new Error('加载失败');
    return response.body;
  } catch (error) {
    return { error: error.message };
  }
}
(async () => {
  console.log('成功响应：', await loadTasks(async () => ({ status: 200, body: ['任务 A'] })));
  console.log('500 响应：', await loadTasks(async () => ({ status: 500, body: [] })));
})();
`,
};
