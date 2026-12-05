/**
 * 服务端考试题库。只在 Node 端使用，不进入浏览器 bundle。
 * 题目覆盖 Vitest 基础、异步、mock、覆盖率、TDD、隔离与测试质量。
 */
import type { TrackKey } from './src/pages/vitest-learn/types';

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export const EXAM_BANK: ExamQuestion[] = [
  {
    id: 'q-basic-matcher',
    prompt: '哪个断言最适合检查数组 `[1, 2, 3]` 是否包含元素 `2`？',
    options: ['expect(arr).toBe(2)', 'expect(arr).toContain(2)', 'expect(arr).toEqual(2)', 'expect(arr).toHaveProperty(2)'],
    answer: 1,
    explanation: 'toContain 用于数组/字符串包含判断；toBe 是 Object.is 严格相等，toEqual 比较整个结构。',
  },
  {
    id: 'q-isolation',
    prompt: '多个测试共享同一个可变对象时，最稳妥的隔离方式是什么？',
    options: [
      '在文件顶层创建一次，所有测试复用',
      '每个测试前用 beforeEach 重建，或使用 vi.resetModules',
      '把测试改成串行执行',
      '只保留一个测试',
    ],
    answer: 1,
    explanation: '测试应彼此独立。beforeEach 重建状态或重置模块，避免执行顺序影响结果。',
  },
  {
    id: 'q-async-reject',
    prompt: '如何断言一个 async 函数会抛出错误？',
    options: [
      'expect(fn()).toThrow()',
      'await expect(fn()).rejects.toThrow()',
      'expect(await fn()).rejects()',
      'try { await fn() } catch {}',
    ],
    answer: 1,
    explanation: 'rejects 用于 Promise 拒绝；toThrow 用于同步函数。必须 await，否则断言可能来不及执行。',
  },
  {
    id: 'q-fake-timers',
    prompt: '使用 `vi.useFakeTimers()` 后，推进 1000ms 应调用哪个方法？',
    options: ['vi.runAllTicks()', 'vi.advanceTimersByTime(1000)', 'await new Promise(r => setTimeout(r, 1000))', 'vi.setSystemTime(1000)'],
    answer: 1,
    explanation: 'advanceTimersByTime 推进假定时器并触发到期回调；真实等待会绕过假定时器。',
  },
  {
    id: 'q-mock-return',
    prompt: '`const fn = vi.fn().mockReturnValue(42)` 后，`fn()` 返回什么？',
    options: ['undefined', '42', 'Promise<42>', '抛出错误'],
    answer: 1,
    explanation: 'mockReturnValue 为每次调用设置固定返回值；异步场景应使用 mockResolvedValue。',
  },
  {
    id: 'q-coverage-branch',
    prompt: '覆盖率报告中的 branch 指标主要衡量什么？',
    options: ['文件行数', 'if/else、三元、逻辑运算等分支是否都被执行', '函数数量', '测试文件数量'],
    answer: 1,
    explanation: 'branch 覆盖率关注条件分支的命中情况；100% 行覆盖不代表分支都覆盖。',
  },
  {
    id: 'q-tdd-cycle',
    prompt: 'TDD 的经典循环顺序是？',
    options: ['Green → Red → Refactor', 'Red → Green → Refactor', 'Refactor → Red → Green', 'Write → Run → Ship'],
    answer: 1,
    explanation: '先写失败测试（Red），再写最小实现通过（Green），最后重构（Refactor）。',
  },
  {
    id: 'q-test-pollution',
    prompt: '一个测试修改了全局 `process.env.NODE_ENV`，最应该怎么处理？',
    options: [
      '不用处理，Node 会自动恢复',
      '在 afterEach 恢复原值，或使用 vi.stubEnv + vi.unstubAllEnvs',
      '把该测试放到最后',
      '改成只在本地运行',
    ],
    answer: 1,
    explanation: '环境变量是全局状态，测试后必须恢复，否则会污染后续测试。',
  },
  {
    id: 'q-snapshot-risk',
    prompt: '关于过大范围的 snapshot 测试，哪种说法更准确？',
    options: [
      '快照越大越好，能覆盖更多细节',
      '快照应聚焦稳定、语义明确的结构；过大快照容易“无脑更新”而失去校验意义',
      '快照测试不需要 review',
      '快照只能用于 React',
    ],
    answer: 1,
    explanation: '过宽快照会把无关变化都变成失败，团队容易直接 -u 更新，从而掩盖真实回归。',
  },
  {
    id: 'q-vi-mock-hoist',
    prompt: "`vi.mock('./api')` 在模块中被提升（hoist）意味着什么？",
    options: [
      '它会在所有 import 之后执行',
      '它会在被测模块 import 之前生效，因此能替换其依赖',
      '它只能 mock 默认导出',
      '它需要手动调用 vi.runMocks()',
    ],
    answer: 1,
    explanation: 'vi.mock 会被提升到文件顶部，确保被测模块加载时拿到的是 mock 版本。',
  },
  {
    id: 'q-browser-mode',
    prompt: 'Vitest Browser Mode 与 jsdom/happy-dom 的核心区别是？',
    options: [
      'Browser Mode 只能跑 Node 测试',
      'Browser Mode 在真实浏览器中运行，能验证真实布局、事件与浏览器 API',
      'jsdom 比 Browser Mode 更接近真实浏览器',
      '两者完全等价',
    ],
    answer: 1,
    explanation: 'jsdom 是模拟 DOM；Browser Mode 使用 Playwright 等驱动真实浏览器，适合视觉/交互/浏览器 API 测试。',
  },
  {
    id: 'q-mutation-score',
    prompt: '变异测试的 mutation score 高，说明什么？',
    options: [
      '测试代码行数多',
      '测试能杀死大部分人为注入的缺陷，检测能力较强',
      '覆盖率一定是 100%',
      '生产代码没有 bug',
    ],
    answer: 1,
    explanation: 'mutation score = killed / total mutants。它衡量测试发现缺陷的能力，不等同于覆盖率或零 bug。',
  },
  {
    id: 'q-to-strict',
    prompt: '`toEqual` 与 `toStrictEqual` 的关键差异是？',
    options: [
      '没有差异',
      'toStrictEqual 还会检查 undefined 属性、原型与类实例等更严格的细节',
      'toStrictEqual 只支持原始值',
      'toEqual 只能比较数组',
    ],
    answer: 1,
    explanation: 'toStrictEqual 更严格，会区分 undefined 属性、稀疏数组和对象原型，适合需要精确结构的断言。',
  },
  {
    id: 'q-test-double',
    prompt: '对一个只读依赖使用 stub 的主要目的是？',
    options: [
      '让测试变慢',
      '用可控的返回值替代真实依赖，隔离外部网络/时间/随机性',
      '提高生产代码覆盖率数字',
      '替代所有集成测试',
    ],
    answer: 1,
    explanation: 'stub 提供预设响应，让测试稳定、快速、可重复；它不验证调用行为，那是 spy/mock 的职责。',
  },
];

/** 按轨道组织题库；Python/Java 题库在内容落地后追加。 */
export const EXAM_BANKS: Record<TrackKey, ExamQuestion[]> = {
  vitest: EXAM_BANK,
  python: [],
  java: [],
};

/** 随机抽题，默认 10 题；不修改原题库顺序。 */
export function pickExamQuestions(count = 10, trackKey: TrackKey = 'vitest'): ExamQuestion[] {
  const shuffled = [...(EXAM_BANKS[trackKey] ?? [])];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
