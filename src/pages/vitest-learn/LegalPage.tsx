import { Breadcrumb, Card, Space, Typography } from 'antd';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import { usePageMeta } from '../../usePageMeta';
import { BRAND_FULL_NAME } from '../../brand';
import styles from './legal.module.css';

const { Title, Paragraph, Text } = Typography;

interface LegalSection {
  heading: string;
  paragraphs: string[];
}

function LegalPage({
  title,
  description,
  updatedAt,
  sections,
}: {
  title: string;
  description: string;
  updatedAt: string;
  sections: LegalSection[];
}) {
  usePageMeta(`${title} | ${BRAND_FULL_NAME}`, description);

  return (
    <AppLayout>
      <div className={styles.page}>
        <Breadcrumb items={[{ title: <Link to="/">课程中心</Link> }, { title }]} />
        <Title level={1} className={styles.title}>
          {title}
        </Title>
        <Paragraph className={styles.lead}>{description}</Paragraph>
        <Text type="secondary" className={styles.updated}>
          最后更新：{updatedAt}
        </Text>

        <Space orientation="vertical" size={16} className={styles.sections}>
          {sections.map((section) => (
            <Card key={section.heading} className={styles.card} title={section.heading}>
              {section.paragraphs.map((paragraph) => (
                <Paragraph key={paragraph} className={styles.paragraph}>
                  {paragraph}
                </Paragraph>
              ))}
            </Card>
          ))}
        </Space>
      </div>
    </AppLayout>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="隐私政策"
      description="说明 StackGym 全栈训练场会收集哪些数据、为什么收集、保存在哪里，以及你可以如何联系维护者。"
      updatedAt="2026-12-06"
      sections={[
        {
          heading: '1. 我们会处理的数据',
          paragraphs: [
            '账号数据：注册时提供的用户名与邮箱；密码只以哈希形式保存，服务端不会保存明文密码。',
            '学习数据：课时进度、XP、连续学习天数、考试结果、项目提交与证书记录。',
            '社区数据：你主动发布的帖子、评论、点赞、举报与申诉内容。',
            '运行数据：你在编辑器中提交的代码、测试输出与运行耗时，用于返回结果、排查失败和展示学习记录。',
            '安全与限流：服务端会处理请求的必要信息（如时间、路径、会话标识），用于防止滥用和保障服务稳定。',
          ],
        },
        {
          heading: '2. 我们不会做什么',
          paragraphs: [
            '内测分析事件只记录账号 id、课时或项目 key、通过状态与时间戳；不记录代码、邮箱、IP 或自由文本。',
            '不会把你的代码或项目内容用于训练第三方模型；只有你主动点击“AI 助教”时，当前课时公开信息、代码和失败输出才会发送给配置的模型服务。',
            '不会把账号数据出售给第三方。',
          ],
        },
        {
          heading: '3. 保存位置与期限',
          paragraphs: [
            '账号、进度、项目、证书与社区数据保存在本服务实例的数据目录中；具体部署位置由站点维护者决定。',
            '内测分析事件默认保留 90 天；社区内容保留到你删除或管理员按社区规则处理为止；账号数据保留到账号删除或服务停止。',
            '备份可能在一定周期内保留旧副本，用于故障恢复；备份不会用于其他目的。',
          ],
        },
        {
          heading: '4. 你的选择',
          paragraphs: [
            '你可以在账号页查看当前登录状态与云同步状态，在社区删除自己发布的内容。',
            '如需访问、更正或删除账号数据，请通过项目仓库 Issues 联系维护者，并说明要处理的账号。',
            '如果未来接入邮箱验证、找回密码或第三方登录，本政策会同步更新。',
          ],
        },
        {
          heading: '5. 联系',
          paragraphs: [
            '项目仓库：https://github.com/zhangzhengyang27/vitest-playground/issues',
            '本页是产品数据说明，不构成法律意见；公开运营前应由站点维护者按实际部署地区补充合规条款。',
          ],
        },
      ]}
    />
  );
}

export function AboutPage() {
  return (
    <LegalPage
      title="关于 StackGym"
      description="StackGym 全栈训练场把课程、真实测试运行、项目验收、考试与证书放进同一个浏览器工作台。"
      updatedAt="2026-12-07"
      sections={[
        {
          heading: '1. 这是什么',
          paragraphs: [
            'StackGym 是一个面向转行与进阶开发者的全栈训练场。你可以在浏览器里写代码，由本机 Node 服务真实运行 Vitest、pytest、JUnit 5、Playwright 与 Next.js，而不是只做选择题。',
            '平台目前有三条学习轨道：前端开发 37 章 / 150 课、Python 全栈 11 章 / 100 课、Java 全栈 7 章 / 40 课。前端轨道包含 74 节基础与 76 节测试专项。',
          ],
        },
        {
          heading: '2. 一条完整的练习闭环',
          paragraphs: [
            '每章有导读，帮助你先建立知识地图；课时提供可运行 starter、可见测试与服务端隐藏验收，参考答案和隐藏测试不会下发到浏览器。',
            '完成课时后可以做章节检查、结业考试；前端应用、Python、Java 与测试出口项目通过服务端复验后进入作品集；证书按服务端进度与成绩核验，前端不能伪造。',
          ],
        },
        {
          heading: '3. 三条轨道怎么选',
          paragraphs: [
            '想转前端：HTML/CSS/JavaScript/TypeScript → React → Next.js → 响应式、Web 安全与部署 → Vitest/Playwright。',
            '想转测试：前端基础 → Vitest 76 节测试专项 → 质量门禁、组件库、API 契约三个测试出口项目 → 测试工程师证书。',
            '想转后端：Python 30 节核心 → FastAPI/PostgreSQL Capstone；或 Java 40 节 → Spring Boot 10 节 → MySQL 图书管理项目。',
          ],
        },
        {
          heading: '4. 技术边界',
          paragraphs: [
            '课时运行器会在本机执行用户代码，因此本站只适合本地或受信学习环境，不应直接暴露到不可信公网。需要更强隔离时，Python、Java 与项目验收会使用一次性 Docker 容器。',
            '课程与项目证书用于记录学习过程与验收结果，不等同于国家职业资格、学历或雇主认证。',
          ],
        },
        {
          heading: '5. 内容原则',
          paragraphs: [
            '测试装配在服务端完成：客户端只能提交课时 key 和当前代码，不能注入 grader、hiddenGrader 或运行环境。',
            '内测分析只记录账号 id、课时/项目 key、通过状态与时间戳，不记录代码、邮箱、IP 或自由文本。',
            '课程会持续修订；如果发现题目、文案或运行环境问题，欢迎通过项目仓库反馈。',
          ],
        },
        {
          heading: '6. 联系',
          paragraphs: [
            '项目仓库：https://github.com/zhangzhengyang27/vitest-playground/issues',
            '站点域名：https://vitest-playground.zhangzhengyang.com',
          ],
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <LegalPage
      title="用户协议"
      description="使用 StackGym 全栈训练场前，请了解服务边界、账号责任、内容规则与代码运行的安全约束。"
      updatedAt="2026-12-06"
      sections={[
        {
          heading: '1. 服务内容',
          paragraphs: [
            'StackGym 提供前端、Python、Java 学习课时、测试运行、项目工作区、考试、证书与社区功能。',
            '课时与项目运行依赖本机或部署环境的测试运行器；不同环境的可用功能可能不同，站点会尽量在页面上标明。',
            '证书用于记录学习进度与项目验收结果，不等同于国家职业资格、学历或雇主认证。',
          ],
        },
        {
          heading: '2. 账号与安全',
          paragraphs: [
            '你应妥善保管账号与密码，不要与他人共享登录凭证。',
            '你对自己账号下发布的社区内容、提交的代码和项目负责。',
            '发现账号异常或安全问题时，请通过项目仓库 Issues 联系维护者。',
          ],
        },
        {
          heading: '3. 可接受使用',
          paragraphs: [
            '不得利用本服务攻击、扫描、绕过或破坏运行器、服务器、网络或其他用户的数据。',
            '不得提交恶意代码、违法内容、侵犯他人知识产权的内容，或大量自动化请求影响服务稳定。',
            '社区内容应遵守基本交流礼仪；垃圾信息、骚扰、歧视、冒充他人和与学习无关的广告会被处理。',
          ],
        },
        {
          heading: '4. 代码与内容权利',
          paragraphs: [
            '课程、题目、项目模板、界面与站点文案的权利归站点维护者或相应权利人所有。',
            '你保留自己编写的代码与项目内容的权利；为了让服务运行、展示学习记录和生成证书，你授权服务在必要范围内存储、执行和展示这些内容。',
            '引用第三方代码或素材时，请遵守对应许可证。',
          ],
        },
        {
          heading: '5. 服务变更与免责',
          paragraphs: [
            '站点可能因维护、升级、运行器限制或第三方服务变化而调整功能；会尽量提前在页面或仓库说明。',
            '学习结果、考试分数、项目验收与证书不构成就业、收入或能力保证。',
            '因网络、设备、第三方模型服务或不可抗力导致的中断，站点会尽力恢复，但不承担超出法律允许范围的责任。',
          ],
        },
        {
          heading: '6. 联系',
          paragraphs: [
            '项目仓库：https://github.com/zhangzhengyang27/vitest-playground/issues',
            '继续使用本服务即表示你理解并同意以上边界；如不同意，请停止使用账号与社区功能。',
          ],
        },
      ]}
    />
  );
}
