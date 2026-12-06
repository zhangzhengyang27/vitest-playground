import { describe, expect, it } from 'vitest';
import { pythonTaskApiProject } from '../src/content/projects/python-task-api';
import { pythonMiniProjectTemplates } from '../src/content/projects/python-mini-projects';
import { PYTHON_MINI_PROJECTS } from '../server/projects/pythonMiniProjects';
import {
  buildProjectFiles,
  buildProjectReport,
  buildProjectReview,
  pythonProjectFilesHash,
  pythonTaskApiProjectServer,
  runProject,
} from '../server/projects/taskApiProject';
import { evaluatePythonProjectCertificate } from '../server/pythonProjectCertificate';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';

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

describe('Phase 5 三个无数据库项目', () => {
  it('项目中心包含 Capstone 之外的三个模板，且都有 8 项验收', () => {
    expect(pythonMiniProjectTemplates.map((project) => project.key)).toEqual([
      'python-cli-expense',
      'python-rest-library',
      'python-fullstack-board',
    ]);
    expect(Object.keys(PYTHON_MINI_PROJECTS)).toHaveLength(3);
    for (const project of Object.values(PYTHON_MINI_PROJECTS)) {
      expect(project.acceptanceCriteria).toHaveLength(8);
      expect(project.database).toBeUndefined();
      expect(project.acceptance).toContain('def test_');
    }
  });

  it('服务端拒绝项目路径穿越，并保留公开 starter', () => {
    const project = PYTHON_MINI_PROJECTS['python-cli-expense'];
    expect(() => buildProjectFiles(project.key, { '../evil.py': 'x' })).toThrow();
    const { files } = buildProjectFiles(project.key, {});
    expect(files['expense.py']).toContain('def add_expense');
    expect(files['test_acceptance.py']).toContain('def test_add_expense');
  });
});

const enabled = process.env.PYTHON_PROJECT_CHECK === '1';

describe('Python 后端项目证书', () => {
  const ids = getTrackChapters('python').flatMap((chapter) =>
    chapter.lessons.map((lesson) => `python:${chapter.key}:${lesson.key}`),
  );
  const progress = Object.fromEntries(ids.map((id) => [id, { status: 'passed' }]));
  const record = {
    projectKey: pythonTaskApiProjectServer.key,
    title: pythonTaskApiProjectServer.title,
    submittedAt: Date.now(),
    filesHash: pythonProjectFilesHash(pythonTaskApiProjectServer.referenceFiles),
    fileNames: Object.keys(pythonTaskApiProjectServer.referenceFiles).sort(),
    report: {
      projectKey: pythonTaskApiProjectServer.key,
      title: pythonTaskApiProjectServer.title,
      status: 'passed' as const,
      passed: 8,
      failed: 0,
      total: 8,
      generatedAt: Date.now(),
      database: true,
      environment: ['Python 3.13', 'pytest 8.4', 'PostgreSQL 16 隔离库'],
      criteria: [],
      review: { score: 85, issues: [] },
    },
  };

  it('30 节 + 考试 80 + 项目审查 80 才可签发', () => {
    const cert = evaluatePythonProjectCertificate('u_test', progress, { score: 90, at: Date.now() }, record);
    expect(cert.eligible).toBe(true);
    expect(cert.total).toBe(30);
    expect(cert.passed).toBe(30);
    expect(cert.certificateId).toMatch(/^VP-PY-\d{4}-[A-F0-9]{10}$/);
    expect(cert.project.status).toBe('accepted');
  });

  it('代码审查低于 80 时标记 review-low 且不签发', () => {
    const low = {
      ...record,
      report: { ...record.report, review: { score: 70, issues: [] } },
    };
    const cert = evaluatePythonProjectCertificate('u_test', progress, { score: 90, at: Date.now() }, low);
    expect(cert.eligible).toBe(false);
    expect(cert.project.status).toBe('review-low');
    expect(cert.certificateId).toBeNull();
  });
});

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
