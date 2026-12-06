import { describe, expect, it } from 'vitest';
import {
  runFrontendAppProject,
  vitestFrontendAppProjectServer,
} from '../server/projects/frontendAppProject';

describe('前端应用 Capstone', () => {
  it('参考实现通过 6/6 验收且代码审查 ≥ 80', async () => {
    const result = await runFrontendAppProject(vitestFrontendAppProjectServer.referenceFiles);
    expect(result.success, result.output).toBe(true);
    expect(result.report?.passed, JSON.stringify(result.report, null, 2)).toBe(6);
    expect(result.report?.review?.score).toBeGreaterThanOrEqual(80);
  }, 30_000);

  it(' starter 不能通过隐藏验收', async () => {
    const result = await runFrontendAppProject({});
    expect(result.success, result.output).toBe(false);
    expect(result.report?.passed ?? 0).toBeLessThan(6);
  }, 30_000);
});
