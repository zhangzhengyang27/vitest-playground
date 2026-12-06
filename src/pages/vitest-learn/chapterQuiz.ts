import type { Quiz } from './types';

/**
 * Python / Java 章节检查点。
 *
 * 现有 QuizCard 按课时渲染；这两条轨道暂不把题库散落到每一节，
 * 先在每章首节给一组 2 题的章节检查，避免同一套题在每节重复出现。
 */
const CHAPTER_QUIZZES: Record<string, Quiz[]> = {
  'python-basics': [
    {
      question: '下列哪种 Python 内置类型是不可变的？',
      options: ['list', 'dict', 'tuple', 'set'],
      answer: 2,
    },
    {
      question: '`{"a": 1}.get("b", 0)` 的结果是什么？',
      options: ['None', '0', 'KeyError', '1'],
      answer: 1,
    },
  ],
  'python-pytest': [
    {
      question: 'pytest fixture 默认的作用域是？',
      options: ['session', 'module', 'function', 'class'],
      answer: 2,
    },
    {
      question: '断言 `parse("")` 抛出 ValueError，正确的 pytest 写法是？',
      options: [
        'with pytest.raises(ValueError): parse("")',
        'assert parse("") == ValueError',
        'pytest.raises(parse, "")',
        'with pytest.error(ValueError): parse("")',
      ],
      answer: 0,
    },
  ],
  'python-fastapi': [
    {
      question: '路由声明 `item_id: int` 后，客户端传入 `abc`，FastAPI 默认返回？',
      options: ['200 和 None', '400', '422 校验错误', '500'],
      answer: 2,
    },
    {
      question: 'Pydantic 请求体缺少必填字段时，FastAPI 默认响应状态码是？',
      options: ['200', '400', '422', '500'],
      answer: 2,
    },
  ],
  'python-engineering': [
    {
      question: '把数据库连接串放在环境变量里，最重要的原因是？',
      options: [
        '让代码更短',
        '避免把密码等秘密提交到仓库',
        '提高 Python 运行速度',
        '让测试不需要数据库',
      ],
      answer: 1,
    },
    {
      question: '一条合理的 Python CI 流水线顺序是？',
      options: [
        '部署 → 安装依赖 → 测试',
        '安装依赖 → 静态检查 → 测试 → 构建镜像',
        '测试 → 安装依赖 → 静态检查',
        '构建镜像 → 测试 → 安装依赖',
      ],
      answer: 1,
    },
  ],
  'python-advanced': [
    {
      question: '`@dataclass` 主要帮你生成什么？',
      options: [
        '__init__、__repr__ 等样板方法',
        '自动连接数据库',
        '自动启动 FastAPI',
        '自动生成 pytest 用例',
      ],
      answer: 0,
    },
    {
      question: '上下文管理器（with 语句）最适合管理什么？',
      options: [
        '需要成对获取/释放的资源',
        '所有字符串常量',
        'Python 的缩进层级',
        'Git 分支',
      ],
      answer: 0,
    },
  ],
  'python-fastapi-advanced': [
    {
      question: '`APIRouter(prefix="/items")` 的主要作用是？',
      options: [
        '给一组路由统一加路径前缀',
        '自动生成数据库表',
        '替代 Pydantic 模型',
        '开启多线程',
      ],
      answer: 0,
    },
    {
      question: 'FastAPI 的依赖注入最适合复用哪类逻辑？',
      options: [
        '数据库会话、鉴权、公共查询参数',
        'HTML 样式',
        'Python 解释器启动参数',
        'Docker 镜像层',
      ],
      answer: 0,
    },
  ],
  'python-pytest-advanced': [
    {
      question: '给同一个测试函数传入多组参数，应使用哪个标记？',
      options: ['@pytest.mark.parametrize', '@pytest.mark.skip', '@pytest.fixture', '@pytest.mark.usefixtures'],
      answer: 0,
    },
    {
      question: '把 fixture 设为 `scope="session"` 意味着什么？',
      options: [
        '每个测试函数重建一次',
        '整个测试会话只创建一次',
        '只在 CI 中创建',
        '测试结束后才创建',
      ],
      answer: 1,
    },
  ],
  'python-database-advanced': [
    {
      question: 'SQL 的 `GROUP BY` 主要用来做什么？',
      options: [
        '按列分组后聚合',
        '给表加索引',
        '删除重复数据库',
        '开启事务',
      ],
      answer: 0,
    },
    {
      question: 'SQLAlchemy ORM 中，新增对象后通常要做什么才会真正写入数据库？',
      options: ['调用 commit()', '调用 close()', '重新 import 模型', '调用 print()'],
      answer: 0,
    },
  ],
  'python-stdlib': [
    {
      question: '`pathlib.Path` 相比手写字符串拼接路径，主要优势是？',
      options: [
        '跨平台处理路径分隔符',
        '自动压缩文件',
        '自动启动 HTTP 服务',
        '替代所有正则表达式',
      ],
      answer: 0,
    },
    {
      question: '处理带时区的时间时，优先使用哪个标准库模块？',
      options: ['datetime（配合 timezone）', 'math', 'random', 'csv'],
      answer: 0,
    },
  ],
  'python-docker': [
    {
      question: 'Dockerfile 中 `CMD` 与 `ENTRYPOINT` 的主要区别是？',
      options: [
        'CMD 提供默认命令，ENTRYPOINT 定义固定入口',
        '两者完全一样',
        'CMD 只能用于 Python',
        'ENTRYPOINT 只能写一条 RUN',
      ],
      answer: 0,
    },
    {
      question: '多阶段构建（multi-stage build）的主要好处是？',
      options: [
        '把构建依赖留在构建阶段，减小运行镜像',
        '让容器必须联网',
        '自动生成单元测试',
        '替代 Docker Compose',
      ],
      answer: 0,
    },
  ],
  'python-ci': [
    {
      question: 'CI 中缓存依赖的主要目的是？',
      options: [
        '缩短重复安装依赖的时间',
        '让测试不再需要断言',
        '自动修复代码',
        '替代版本控制',
      ],
      answer: 0,
    },
    {
      question: '质量门禁最适合放在流水线的哪个位置？',
      options: [
        '部署之后',
        '合并前，基于测试、覆盖率和静态检查结果',
        '只在本地手动执行',
        '删除测试之后',
      ],
      answer: 1,
    },
  ],
  'java-basics': [
    {
      question: '`"a" == new String("a")` 与 `"a".equals(new String("a"))` 的结果分别是？',
      options: ['true / true', 'false / true', 'true / false', 'false / false'],
      answer: 1,
    },
    {
      question: '需要长度可动态增长的整数列表，优先选择哪个类型？',
      options: ['int[]', 'ArrayList<Integer>', 'HashMap<Integer, Integer>', 'String'],
      answer: 1,
    },
  ],
  'java-junit': [
    {
      question: 'JUnit 5 的 `@BeforeEach` 什么时候执行？',
      options: ['每个测试方法前', '所有测试方法后', '只在类加载时', '只在测试失败时'],
      answer: 0,
    },
    {
      question: 'JUnit 5 中比较两个值是否相等，常用哪个断言？',
      options: ['assertEquals', 'assertSame', 'assertTrue', 'assertNull'],
      answer: 0,
    },
  ],
  'java-collections': [
    {
      question: '自定义对象作为 HashMap 的 key 时，最关键的实现要求是？',
      options: [
        '正确实现 equals 和 hashCode',
        '实现 Comparable 即可',
        '字段必须是 public',
        '必须是 record',
      ],
      answer: 0,
    },
    {
      question: '需要保存不重复元素时，优先选择哪个集合？',
      options: ['List', 'Set', 'Map', '数组'],
      answer: 1,
    },
  ],
  'java-oop': [
    {
      question: '父类引用指向子类对象时，运行时调用子类重写的方法，这体现了？',
      options: ['多态', '封装', '反射', '序列化'],
      answer: 0,
    },
    {
      question: '接口中的 `default` 方法主要用于什么场景？',
      options: [
        '给接口提供默认实现，避免破坏已有实现类',
        '声明抽象字段',
        '替代构造函数',
        '让接口只能被一个类实现',
      ],
      answer: 0,
    },
  ],
  'java-functional': [
    {
      question: '一个接口要能被 lambda 表达式实现，必须满足什么条件？',
      options: [
        '只有一个抽象方法（函数式接口）',
        '必须有两个 default 方法',
        '必须继承 Runnable',
        '必须是 final class',
      ],
      answer: 0,
    },
    {
      question: 'Stream 的 `filter`、`map` 等中间操作什么时候真正执行？',
      options: ['调用时立即执行', '遇到终端操作时', '编译时', '只在并行流中执行'],
      answer: 1,
    },
  ],
  'java-junit-advanced': [
    {
      question: 'JUnit 5 中给同一个测试方法传多组参数，使用哪个注解？',
      options: ['@ParameterizedTest', '@BeforeEach', '@Disabled', '@TestFactory'],
      answer: 0,
    },
    {
      question: 'Mockito 中 `verify(repository).findName("u1")` 的作用是？',
      options: [
        '确认 findName("u1") 被调用过',
        '让 findName 返回 u1',
        '删除 repository',
        '启动 Spring 容器',
      ],
      answer: 0,
    },
  ],
};

export function getChapterQuiz(chapterKey: string): Quiz[] {
  return CHAPTER_QUIZZES[chapterKey] ?? [];
}
