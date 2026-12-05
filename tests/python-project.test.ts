import { describe, expect, it } from 'vitest';
import { pythonTaskApiProject } from '../src/content/projects/python-task-api';
import {
  buildProjectFiles,
  buildProjectReport,
  buildProjectReview,
  pythonTaskApiProjectServer,
  runProject,
} from '../server/projects/taskApiProject';

describe('Capstone 项目文件装配', () => {
  it('只接受 allowlist 文件，并强制注入服务端验收测试', () => {
    const { files } = buildProjectFiles(pythonTaskApiProject.key, {
      'app.py': 'from app import app\n',
      'test_app.py': 'def test_todo():\n    assert True\n',
    });
    expect(files['test_acceptance.py']).toContain('def test_health');
    expect(files['app.py']).toContain('from app import app');
  });

  it('拒绝路径穿越与未知文件', () => {
    expect(() => buildProjectFiles(pythonTaskApiProject.key, { '../evil.py': 'x' })).toThrow();
    expect(() => buildProjectFiles(pythonTaskApiProject.key, { 'other.py': 'x' })).toThrow();
    expect(() => buildProjectFiles(pythonTaskApiProject.key, { 'test_acceptance.py': 'x' })).toThrow();
  });

  it('未知项目被拒绝', () => {
    expect(() => buildProjectFiles('unknown', {})).toThrow();
  });

  it('生成面向学习者的验收报告，不暴露隐藏测试代码', () => {
    const report = buildProjectReport(pythonTaskApiProjectServer, {
      success: false,
      output: '',
      passed: 6,
      failed: 2,
      tests: [
        ...pythonTaskApiProjectServer.acceptanceCriteria.map((criterion) => ({
          name: criterion.name,
          file: 'test_acceptance.py',
          status: criterion.name === 'test_health' || criterion.name === 'test_delete_task' ? ('failed' as const) : ('passed' as const),
        })),
        // 用户自己的同名测试不能覆盖隐藏验收结果。
        { name: 'test_health', file: 'test_app.py', status: 'passed' as const },
      ],
    });
    expect(report.total).toBe(8);
    expect(report.passed).toBe(6);
    expect(report.failed).toBe(2);
    expect(report.status).toBe('failed');
    expect(report.database).toBe(true);
    expect(report.environment).toContain('PostgreSQL 16 隔离库');
    expect(report.criteria.find((item) => item.name === 'test_health')?.status).toBe('failed');
    expect(report.criteria.find((item) => item.name === 'test_delete_task')?.status).toBe('failed');
    expect(JSON.stringify(report)).not.toContain('def test_');
  });

  it('代码审查能识别硬编码连接串与缺失测试', () => {
    const reference = buildProjectReview(pythonTaskApiProjectServer.referenceFiles);
    expect(reference.score).toBe(100);
    expect(reference.issues).toEqual([]);

    const unsafe = buildProjectReview({
      'app.py': 'from fastapi import FastAPI\nimport os\nDATABASE_URL = "postgresql://user:pass@db/app"\napp = FastAPI()\n',
      'test_app.py': 'def test_only_one():\n    assert True\n',
      'README.md': 'short',
    });
    expect(unsafe.score).toBeLessThan(100);
    expect(unsafe.issues.some((issue) => issue.severity === 'high' && issue.message.includes('硬编码'))).toBe(true);
    expect(unsafe.issues.some((issue) => issue.file === 'test_app.py')).toBe(true);
  });
});

const enabled = process.env.PYTHON_PROJECT_CHECK === '1';

describe.skipIf(!enabled).sequential('Capstone 项目真实验收', () => {
  it('starter 不通过，参考实现通过隐藏验收', async () => {
    const starter = await runProject(pythonTaskApiProject.key, pythonTaskApiProject.files);
    expect(starter.success, `starter 不应通过:\n${starter.output}`).toBe(false);

    const reference = await runProject(pythonTaskApiProject.key, pythonTaskApiProjectServer.referenceFiles);
    expect(reference.success, `参考实现应通过:\n${reference.output}`).toBe(true);
    expect(reference.failed).toBe(0);
    expect(reference.report?.status).toBe('passed');
    expect(reference.report?.passed).toBe(8);
    expect(reference.report?.criteria).toHaveLength(8);
  }, 180_000);
});
