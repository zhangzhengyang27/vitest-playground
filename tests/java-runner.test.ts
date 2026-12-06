import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildJavaLessonFiles, parseSurefireXml, sanitizeJavaFileName, JAVA_POM, JAVA_PROJECT_POM } from '../server/runner/javaRunner';
import { getTrackChapters } from '../src/pages/vitest-learn/tracks.server';

const javaChapters = getTrackChapters('java');
const javaLessons = javaChapters.flatMap((chapter) => chapter.lessons);
const ALL = process.env.JAVA_CURRICULUM_CHECK === '1';
const SAMPLE_KEYS = ['hello', 'arrays', 'exception-test', 'stream-map', 'mockito', 'spring-boot-start'];
const sampleLessons = javaLessons.filter((lesson) => SAMPLE_KEYS.includes(lesson.key));

describe('Java 课程与装配', () => {
  it('40 节、7 章，全部为 JUnit TDD 课时', () => {
    expect(javaChapters).toHaveLength(7);
    expect(javaLessons).toHaveLength(40);
    for (const lesson of javaLessons) {
      expect(lesson.grader).toBeTruthy();
      expect(lesson.hiddenGrader).toBeTruthy();
      expect(lesson.solution).toBeTruthy();
      expect(lesson.code).toBeTruthy();
    }
  });

  it('装配 Maven 工程与可见/隐藏测试', () => {
    const lesson = javaLessons.find((item) => item.key === 'hello')!;
    const files = buildJavaLessonFiles(lesson, lesson.code);
    expect(files['pom.xml']).toContain('junit-jupiter');
    expect(files['pom.xml']).toContain('mockito-junit-jupiter');
    expect(files['src/main/java/Lesson.java']).toContain('class Lesson');
    expect(files['src/test/java/LessonTest.java']).toContain('class LessonTest');
    expect(files['src/test/java/LessonHiddenTest.java']).toContain('class LessonHiddenTest');
  });

  it('Docker 预热 POM 与运行时 POM 一致', () => {
    const dockerPom = fs
      .readFileSync(path.join(process.cwd(), 'docker', 'java-runner', 'pom.xml'), 'utf-8')
      .replace(/\r\n/g, '\n')
      .trim();
    expect(dockerPom).toBe(JAVA_POM.trim());
    const springPom = fs
      .readFileSync(path.join(process.cwd(), 'docker', 'java-runner', 'spring-pom.xml'), 'utf-8')
      .replace(/\r\n/g, '\n')
      .trim();
    expect(springPom).toBe(JAVA_PROJECT_POM.trim());
    expect(fs.existsSync(path.join(process.cwd(), 'docker', 'Dockerfile.java-runner'))).toBe(true);
  });

  it('拒绝路径穿越和非 Java 文件名', () => {
    expect(() => sanitizeJavaFileName('../Lesson.java')).toThrow();
    expect(() => sanitizeJavaFileName('Lesson.kt')).toThrow();
    expect(sanitizeJavaFileName('Calculator.java')).toBe('Calculator.java');
  });

  it('解析 Surefire 通过/失败用例与行号', () => {
    const xml = `<?xml version="1.0"?>
<testsuite name="LessonTest" tests="2" failures="1">
  <testcase name="ok" classname="LessonTest" time="0.01" />
  <testcase name="bad" classname="LessonTest" time="0.02">
    <failure message="expected 3 but was 0">java.lang.AssertionError: expected 3 but was 0
    at LessonTest.bad(LessonTest.java:12)
    at Lesson.add(Lesson.java:5)</failure>
  </testcase>
</testsuite>`;
    const parsed = parseSurefireXml(xml, 'Lesson.java');
    expect(parsed.tests).toHaveLength(2);
    expect(parsed.tests[0].status).toBe('passed');
    expect(parsed.tests[1].status).toBe('failed');
    expect(parsed.markers[0].line).toBe(5);
    expect(parsed.markers[0].file).toBe('Lesson.java');
  });
});

describe('Java 真实 Maven + JUnit 运行', () => {
  const lessons = ALL ? javaLessons : sampleLessons;
  for (const lesson of lessons) {
    it(`参考答案通过：${lesson.key}`, async () => {
      const result = await junitAdapterRun(lesson);
      expect(result.success, result.output).toBe(true);
      expect(result.passed).toBeGreaterThan(0);
      expect(result.failed).toBe(0);
    }, 150_000);
  }
});

async function junitAdapterRun(lesson: (typeof javaLessons)[number]) {
  const { junitAdapter } = await import('../server/runner/javaRunner');
  return junitAdapter.run({ lesson, userCode: lesson.solution ?? '' });
}
