/**
 * 把统一作品集里已经核验通过的项目整理成可投递的 Markdown。
 * 纯函数，不读 localStorage / DOM，方便测试和复用。
 */
export interface ResumeProject {
  track: string;
  title: string;
  summary: string;
  stack: string;
  accepted: boolean;
  passed: number;
  total: number;
  reviewScore: number | null;
  submittedAt: number | null;
  certificateId?: string | null;
}

export interface ResumeCertificate {
  title: string;
  certificateId: string | null;
  issuedAt?: number | null;
}

export interface PortfolioResumeInput {
  learnerName?: string | null;
  generatedAt: number;
  projects: ResumeProject[];
  certificates: ResumeCertificate[];
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function formatDate(value: number | null | undefined): string {
  if (!value) return '未记录';
  return new Date(value).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

function formatScore(score: number | null): string {
  return typeof score === 'number' ? `${score}/100` : '—';
}

export function buildPortfolioResume(input: PortfolioResumeInput): string {
  const name = oneLine(input.learnerName || 'StackGym 学员');
  const projects = input.projects.filter((item) => item.accepted);
  const scores = projects
    .map((item) => item.reviewScore)
    .filter((score): score is number => typeof score === 'number');
  const average = scores.length
    ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    : null;

  const lines: string[] = [
    `# ${name} · 全栈开发与测试工程作品集`,
    '',
    `> 生成时间：${formatDate(input.generatedAt)} · 数据来自 StackGym 服务端提交记录`,
    '',
    '## 概览',
    '',
    `- 已收录项目：${projects.length} 个`,
    `- 平均代码审查：${average === null ? '—' : `${average}/100`}`,
    `- 已获证书：${input.certificates.length} 个`,
    '',
    '## 项目经历',
    '',
  ];

  if (!projects.length) {
    lines.push(
      '暂无已收录项目。完成 Capstone 并通过服务端验收后，可重新生成求职材料。',
      '',
    );
  } else {
    for (const project of projects) {
      const title = oneLine(project.title);
      const acceptance = project.total > 0
        ? `${project.passed}/${project.total} 通过`
        : '—';
      lines.push(`### ${oneLine(project.track)} · ${title}`);
      lines.push(`- 技术栈：${oneLine(project.stack)}`);
      lines.push(`- 项目描述：${oneLine(project.summary)}`);
      lines.push(`- 服务端验收：${acceptance}`);
      lines.push(`- 代码审查：${formatScore(project.reviewScore)}`);
      lines.push(`- 提交时间：${formatDate(project.submittedAt)}`);
      if (project.certificateId) {
        lines.push(`- 项目证书：${project.certificateId}`);
      }
      lines.push('');
    }
  }

  if (input.certificates.length) {
    lines.push('## 已获证书', '');
    for (const certificate of input.certificates) {
      const suffix = certificate.certificateId
        ? `：${certificate.certificateId}`
        : '';
      lines.push(`- ${oneLine(certificate.title)}${suffix}（${formatDate(certificate.issuedAt)}）`);
    }
    lines.push('');
  }

  lines.push(
    '## 核验说明',
    '',
    '- 验收结果与代码审查分由 StackGym 服务端在项目提交时重新运行生成。',
    '- 登录 StackGym 的就业作品集页面，可以查看原始记录与证书状态。',
  );

  return `${lines.join('\n').trim()}\n`;
}
