import { describe, expect, it } from 'vitest';
import { pythonTaskApiProject } from '../src/content/projects/python-task-api';
import {
  buildProjectFiles,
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
});

const enabled = process.env.PYTHON_PROJECT_CHECK === '1';

describe.skipIf(!enabled).sequential('Capstone 项目真实验收', () => {
  it('starter 不通过，参考实现通过隐藏验收', async () => {
    const starter = await runProject(pythonTaskApiProject.key, pythonTaskApiProject.files);
    expect(starter.success, `starter 不应通过:\n${starter.output}`).toBe(false);

    const reference = await runProject(pythonTaskApiProject.key, pythonTaskApiProjectServer.referenceFiles);
    expect(reference.success, `参考实现应通过:\n${reference.output}`).toBe(true);
    expect(reference.failed).toBe(0);
  }, 180_000);
});
