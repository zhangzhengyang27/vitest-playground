/**
 * Spring Boot 课时的「运行代码」装配。
 *
 * 与普通 Java Preview 不同，这里启动一个真实的 Spring Boot 应用：
 * - 通用 Runner 打印应用上下文/Bean 数量；
 * - Controller / Advice / CORS 课时启动后由服务端发真实 HTTP 请求；
 * - Service / JPA / 配置课时使用 ApplicationRunner 调用课时公开 API。
 *
 * 应用仍只在一次性 Docker 容器里运行，使用独立 MySQL 库，跑完即删。
 */
import type { Lesson } from '../../src/pages/vitest-learn/types';
import { JAVA_SPRING_POM, sanitizeJavaFileName } from './javaRunner';

export interface JavaSpringPreviewConfig {
  /** 启动后请求的真实路径，例如 /hello?name=Ada。 */
  path?: string;
  method?: 'GET' | 'POST' | 'OPTIONS';
  headers?: Record<string, string>;
  body?: string;
  /** 直接把用户入口类当作 @SpringBootApplication 启动（spring-boot-start）。 */
  lessonApplication?: boolean;
  /** 自定义 ApplicationRunner 源码，必须位于 com.stackgym.lesson 包。 */
  runner?: string;
  /** 额外 application.properties。 */
  properties?: string;
  /** 非 HTTP 课时：等待 ApplicationRunner 打出这行输出后再返回。 */
  outputMarker?: string;
}

const previewPackage = 'com/stackgym/lesson';

export const JAVA_SPRING_PREVIEWS: Record<string, JavaSpringPreviewConfig> = {
  'spring-boot-start': { lessonApplication: true, outputMarker: 'Spring 应用已启动' },
  'spring-rest-controller': { path: '/hello?name=Ada' },
  'spring-service-di': {
    outputMarker: 'lesson.greet("Ada") =',
    runner: `package com.stackgym.lesson;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final Lesson lesson;

    public PreviewRunner(Lesson lesson) {
        this.lesson = lesson;
    }

    @Override
    public void run(ApplicationArguments args) {
        System.out.println("lesson.greet(\\"Ada\\") = " + lesson.greet("Ada"));
    }
}
`,
  },
  'spring-validation': {
    outputMarker: '合法输入错误数',
    runner: `package com.stackgym.lesson;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    @Override
    public void run(ApplicationArguments args) {
        Validator validator = Validation.buildDefaultValidatorFactory().getValidator();
        var valid = validator.validate(new Lesson("Ada", 36));
        var invalid = validator.validate(new Lesson("", 200));
        System.out.println("合法输入错误数: " + valid.size());
        System.out.println("非法输入: " + invalid.stream()
            .map(v -> v.getPropertyPath() + "=" + v.getMessage())
            .sorted()
            .toList());
    }
}
`,
  },
  'spring-jpa-entity': {
    outputMarker: '保存成功: id=',
    runner: `package com.stackgym.lesson;

import jakarta.persistence.EntityManager;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final EntityManager entityManager;
    private final TransactionTemplate transactionTemplate;

    public PreviewRunner(EntityManager entityManager, PlatformTransactionManager transactionManager) {
        this.entityManager = entityManager;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    @Override
    public void run(ApplicationArguments args) {
        transactionTemplate.executeWithoutResult(status -> {
            Lesson saved = new Lesson("Spring Boot");
            entityManager.persist(saved);
            entityManager.flush();
            System.out.println("保存成功: id=" + saved.getId() + ", title=" + saved.getTitle());
        });
    }
}
`,
  },
  'spring-jpa-repository': {
    outputMarker: 'findByTitle("Spring") =',
    runner: `package com.stackgym.lesson;

import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final LessonRepository repository;

    public PreviewRunner(LessonRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        repository.save(new Book("Spring"));
        repository.save(new Book("JPA"));
        List<String> titles = repository.findByTitle("Spring").stream().map(Book::getTitle).toList();
        System.out.println("findByTitle(\\"Spring\\") = " + titles);
        System.out.println("count = " + repository.count());
    }
}
`,
  },
  'spring-transaction': {
    outputMarker: '捕获异常: rollback',
    runner: `package com.stackgym.lesson;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final Lesson lesson;
    private final BookRepository repository;

    public PreviewRunner(Lesson lesson, BookRepository repository) {
        this.lesson = lesson;
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            lesson.createThenFail("Preview");
            System.out.println("未抛出异常，事务不会回滚");
        } catch (IllegalStateException error) {
            System.out.println("捕获异常: " + error.getMessage());
        }
        System.out.println("count = " + repository.count());
    }
}
`,
  },
  'spring-exception-handler': { path: '/boom' },
  'spring-config-properties': {
    properties: 'app.name=StackGym\napp.retries=3\n',
    outputMarker: 'app.name =',
    runner: `package com.stackgym.lesson;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.bind.Bindable;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final Environment environment;

    public PreviewRunner(Environment environment) {
        this.environment = environment;
    }

    @Override
    public void run(ApplicationArguments args) {
        Lesson props = Binder.get(environment)
            .bind("app", Bindable.of(Lesson.class))
            .orElseGet(Lesson::new);
        System.out.println("app.name = " + props.getName());
        System.out.println("app.retries = " + props.getRetries());
    }
}
`,
  },
  'spring-cors': {
    path: '/api/hello',
    method: 'OPTIONS',
    headers: {
      Origin: 'https://example.com',
      'Access-Control-Request-Method': 'GET',
    },
  },
};

function genericRunner(): string {
  return `package com.stackgym.lesson;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

@Component
public class PreviewRunner implements ApplicationRunner {
    private final ApplicationContext context;

    public PreviewRunner(ApplicationContext context) {
        this.context = context;
    }

    @Override
    public void run(ApplicationArguments args) {
        System.out.println("Spring 应用已启动");
        System.out.println("Bean 数量: " + context.getBeanDefinitionCount());
    }
}
`;
}

/** Spring 课时是否是独立运行代码的候选。 */
export function canPreviewJavaSpringLesson(lesson: Lesson): boolean {
  return (
    lesson.runtime === 'java-spring' &&
    lesson.springPreview === true &&
    Boolean(lesson.grader?.trim()) &&
    Boolean(JAVA_SPRING_PREVIEWS[lesson.key])
  );
}

export function buildJavaSpringPreviewFiles(lesson: Lesson, userCode: string): Record<string, string> {
  if (!canPreviewJavaSpringLesson(lesson)) {
    throw new Error('Spring 课时缺少可运行配置');
  }
  const config = JAVA_SPRING_PREVIEWS[lesson.key];
  const entry = sanitizeJavaFileName(lesson.entry?.trim() || 'Lesson.java');
  const files: Record<string, string> = {
    'pom.xml': JAVA_SPRING_POM,
    [`src/main/java/${previewPackage}/${entry}`]: userCode,
    'src/main/resources/application.properties': `spring.main.banner-mode=off
server.address=0.0.0.0
server.port=8080
spring.datasource.url=\${DB_URL}
spring.datasource.username=\${DB_USERNAME}
spring.datasource.password=\${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.open-in-view=false
spring.datasource.hikari.maximum-pool-size=2
${config.properties ?? ''}`,
  };

  if (!config.lessonApplication) {
    files[`src/main/java/${previewPackage}/PreviewApplication.java`] = `package com.stackgym.lesson;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PreviewApplication {
    public static void main(String[] args) {
        SpringApplication.run(PreviewApplication.class, args);
    }
}
`;
  }

  files[`src/main/java/${previewPackage}/PreviewRunner.java`] = config.runner ?? genericRunner();

  for (const [name, content] of Object.entries(lesson.extraFiles ?? {})) {
    if (name.startsWith('test:')) continue;
    const safe = sanitizeJavaFileName(name);
    if (safe === entry) throw new Error('额外文件不能覆盖入口类');
    files[`src/main/java/${previewPackage}/${safe}`] = content;
  }

  return files;
}
