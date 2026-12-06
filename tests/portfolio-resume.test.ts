import { describe, expect, it } from 'vitest';
import { buildPortfolioResume } from '../src/pages/vitest-learn/portfolioResume';

const generatedAt = new Date('2026-12-06T02:00:00Z').getTime();

describe('buildPortfolioResume', () => {
  it('只输出已收录项目与已签发证书', () => {
    const markdown = buildPortfolioResume({
      learnerName: '张三',
      generatedAt,
      projects: [
        {
          track: 'Python 后端',
          title: 'FastAPI 任务管理 API',
          summary: '任务 CRUD 与参数校验。',
          stack: 'Python 3.13、FastAPI、PostgreSQL',
          accepted: true,
          passed: 8,
          total: 8,
          reviewScore: 100,
          submittedAt: generatedAt,
          certificateId: 'VP-PY-2026-ABC',
        },
        {
          track: 'Java 后端',
          title: '未收录项目',
          summary: '不应出现在求职材料里。',
          stack: 'Java',
          accepted: false,
          passed: 3,
          total: 8,
          reviewScore: 60,
          submittedAt: generatedAt,
        },
      ],
      certificates: [
        { title: 'Python 后端项目证书', certificateId: 'VP-PY-2026-ABC', issuedAt: generatedAt },
      ],
    });

    expect(markdown).toContain('# 张三 · 全栈开发与测试工程作品集');
    expect(markdown).toContain('已收录项目：1 个');
    expect(markdown).toContain('### Python 后端 · FastAPI 任务管理 API');
    expect(markdown).toContain('服务端验收：8/8 通过');
    expect(markdown).toContain('代码审查：100/100');
    expect(markdown).toContain('项目证书：VP-PY-2026-ABC');
    expect(markdown).toContain('## 已获证书');
    expect(markdown).toContain('Python 后端项目证书：VP-PY-2026-ABC');
    expect(markdown).not.toContain('未收录项目');
  });

  it('空作品集给出可执行提示且不输出空证书章节', () => {
    const markdown = buildPortfolioResume({
      learnerName: '',
      generatedAt,
      projects: [],
      certificates: [],
    });

    expect(markdown).toContain('# StackGym 学员 · 全栈开发与测试工程作品集');
    expect(markdown).toContain('已收录项目：0 个');
    expect(markdown).toContain('暂无已收录项目');
    expect(markdown).not.toContain('## 已获证书');
  });

  it('平均代码审查分四舍五入，缺失分数不计入', () => {
    const markdown = buildPortfolioResume({
      learnerName: '李四',
      generatedAt,
      projects: [
        {
          track: '测试 / 质量工程',
          title: 'CI 质量门禁',
          summary: '质量门禁。',
          stack: 'Vitest',
          accepted: true,
          passed: 6,
          total: 6,
          reviewScore: 100,
          submittedAt: generatedAt,
        },
        {
          track: '测试 / 质量工程',
          title: '组件库测试',
          summary: '组件测试。',
          stack: 'Vitest',
          accepted: true,
          passed: 0,
          total: 0,
          reviewScore: 85,
          submittedAt: generatedAt,
        },
      ],
      certificates: [],
    });

    expect(markdown).toContain('平均代码审查：93/100');
    expect(markdown).toContain('服务端验收：—');
  });
});
