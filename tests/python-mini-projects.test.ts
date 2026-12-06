import { describe, expect, it } from 'vitest';
import { PYTHON_MINI_PROJECTS } from '../server/projects/pythonMiniProjects';
import { runProject } from '../server/projects/taskApiProject';

/**
 * 真实容器校验三个 Phase 5 项目。默认跳过，避免每次 pnpm test 启动 6 个容器。
 *
 * PowerShell:
 *   $env:PYTHON_PROJECT_CHECK='1'; pnpm vitest run tests/python-mini-projects.test.ts
 */
const enabled = process.env.PYTHON_PROJECT_CHECK === '1';
const projects = Object.values(PYTHON_MINI_PROJECTS);

describe.skipIf(!enabled).sequential('Phase 5 三个 Python 项目真实验收', () => {
  for (const project of projects) {
    it(`${project.key} starter 必须失败、参考实现必须通过`, async () => {
      const starter = await runProject(project.key, project.files);
      expect(starter.report?.status, `starter 不应通过:\n${starter.output}`).toBe('failed');

      const reference = await runProject(project.key, project.referenceFiles);
      expect(reference.success, `参考实现应通过:\n${reference.output}`).toBe(true);
      expect(reference.report?.status).toBe('passed');
      expect(reference.report?.passed).toBe(reference.report?.total);
    }, 180_000);
  }
});
