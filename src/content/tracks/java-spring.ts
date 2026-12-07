import type { Chapter } from '../../pages/vitest-learn/types';

/**
 * Java Spring Boot 实战章：全部课时在真实 Spring Boot 3.4 + JUnit 5 环境中运行。
 *
 * POM 由服务端固定为 JAVA_SPRING_POM（Web + Validation + JPA + MySQL），
 * 用户只编辑入口类，可见/隐藏测试由服务端装配。Spring 课时与 Capstone
 * 共用同一套 MySQL 实例，每次运行使用独立临时库。
 */
export const javaSpringChapter: Chapter = {
  key: 'java-spring',
  title: 'Spring Boot 与 JPA 实战',
  description: '从启动类、REST Controller、依赖注入到 JPA、事务、异常处理与 CORS，先运行真实 Spring Boot 应用看接口与 Bean 输出，再用测试验证每一层。',
  lessons: [
    {
      key: 'spring-boot-start',
      title: 'Spring Boot 启动类',
      description: '写一个 @SpringBootApplication 启动类，并让 Spring 上下文真正加载。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

public class Lesson {
    public static void main(String[] args) {
        // TODO: 给 Lesson 加上 @SpringBootApplication，并启动 SpringApplication
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Lesson {
    public static void main(String[] args) {
        SpringApplication.run(Lesson.class, args);
    }
}
`,
      tips: [
        '@SpringBootApplication 组合了配置、自动配置与组件扫描。',
        '启动类通常放在业务包的最外层，才能扫描到子包。',
      ],
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(classes = Lesson.class)
class LessonTest {
    @Test
    void contextLoads() {
        // 能加载上下文就说明启动类与自动配置有效
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LessonHiddenTest {
    @Test
    void isSpringBootApplication() {
        assertTrue(Lesson.class.isAnnotationPresent(SpringBootApplication.class));
    }
}
`,
    },
    {
      key: 'spring-rest-controller',
      title: 'REST Controller 与 MockMvc',
      description: '用 @RestController / @GetMapping 暴露 /hello，并用 MockMvc 验证状态码与响应体。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Lesson {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "world") String name) {
        // TODO: 返回 "Hello, 名字!"
        return "";
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Lesson {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "world") String name) {
        return "Hello, " + name + "!";
    }
}
`,
      tips: [
        '@RestController 等于 @Controller + @ResponseBody，返回值直接写响应体。',
        '用 MockMvc 验证 HTTP 契约，不要只调用方法本身。',
      ],
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(Lesson.class)
class LessonTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void greetsByName() throws Exception {
        mockMvc.perform(get("/hello").param("name", "Ada"))
            .andExpect(status().isOk())
            .andExpect(content().string("Hello, Ada!"));
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(Lesson.class)
class LessonHiddenTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void usesDefaultName() throws Exception {
        mockMvc.perform(get("/hello"))
            .andExpect(status().isOk())
            .andExpect(content().string("Hello, world!"));
    }
}
`,
    },
    {
      key: 'spring-service-di',
      title: 'Service 与构造器注入',
      description: '把业务逻辑放进 @Service，通过构造器注入 Repository，并用 Spring 上下文验证装配。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.stereotype.Service;

@Service
public class Lesson {
    private final GreetingRepository repository;

    public Lesson(GreetingRepository repository) {
        this.repository = repository;
    }

    public String greet(String name) {
        // TODO: 用 repository.prefix() 拼接姓名
        return "";
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.stereotype.Service;

@Service
public class Lesson {
    private final GreetingRepository repository;

    public Lesson(GreetingRepository repository) {
        this.repository = repository;
    }

    public String greet(String name) {
        return repository.prefix() + name + "!";
    }
}
`,
      tips: [
        '构造器注入让依赖显式、可测试，也避免字段注入的可变性问题。',
        'Service 不应该自己 new Repository，而应由容器装配。',
      ],
      extraFiles: {
        'GreetingRepository.java': `package com.stackgym.lesson;

import org.springframework.stereotype.Repository;

@Repository
public class GreetingRepository {
    public String prefix() {
        return "Hello, ";
    }
}
`,
      },
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class LessonTest {
    @Autowired
    Lesson lesson;

    @Test
    void greetsThroughInjectedRepository() {
        assertEquals("Hello, Ada!", lesson.greet("Ada"));
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class LessonHiddenTest {
    @Autowired
    Lesson lesson;

    @Test
    void preservesName() {
        assertEquals("Hello, Lin!", lesson.greet("Lin"));
    }
}
`,
    },
    {
      key: 'spring-validation',
      title: 'Bean Validation 参数校验',
      description: '用 @NotBlank / @Min / @Max 声明约束，并用 Validator 验证合法与非法输入。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class Lesson {
    private String name;

    @Min(0)
    @Max(150)
    private int age;

    public Lesson() {
    }

    public Lesson(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }
}
`,
      solution: `package com.stackgym.lesson;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class Lesson {
    @NotBlank
    private String name;

    @Min(0)
    @Max(150)
    private int age;

    public Lesson() {
    }

    public Lesson(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }
}
`,
      tips: [
        '约束注解只是声明，必须由 Validator 或 @Valid 触发校验。',
        '先测合法输入，再测空值和边界值，避免只验证正常路径。',
      ],
      grader: `package com.stackgym.lesson;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LessonTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void validProfileHasNoErrors() {
        assertEquals(0, validator.validate(new Lesson("Ada", 36)).size());
    }

    @Test
    void rejectsBlankName() {
        assertTrue(validator.validate(new Lesson("  ", 20)).stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("name")));
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class LessonHiddenTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void rejectsAgeOutOfRange() {
        assertTrue(validator.validate(new Lesson("Ada", 151)).stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("age")));
        assertTrue(validator.validate(new Lesson("Ada", -1)).stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("age")));
    }
}
`,
    },
    {
      key: 'spring-jpa-entity',
      title: 'JPA 实体与 @DataJpaTest',
      description: '把 Lesson 声明为 @Entity，用 TestEntityManager 验证持久化与主键生成。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

public class Lesson {
    private Long id;

    private String title;

    protected Lesson() {
    }

    public Lesson(String title) {
        this.title = title;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }
}
`,
      solution: `package com.stackgym.lesson;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "lessons")
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String title;

    protected Lesson() {
    }

    public Lesson(String title) {
        this.title = title;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }
}
`,
      tips: [
        'JPA 实体需要无参构造器，可以是 protected。',
        '@DataJpaTest 默认会替换成内存数据库；这里显式关闭替换，使用真实 MySQL，并回滚每个测试。',
      ],
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LessonTest {
    @Autowired
    TestEntityManager entityManager;

    @Test
    void persistsAndGeneratesId() {
        Lesson saved = entityManager.persistAndFlush(new Lesson("Spring Boot"));
        assertNotNull(saved.getId());
        assertEquals("Spring Boot", saved.getTitle());
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LessonHiddenTest {
    @Autowired
    TestEntityManager entityManager;

    @Test
    void findsPersistedEntity() {
        Lesson saved = entityManager.persistAndFlush(new Lesson("JPA"));
        assertEquals("JPA", entityManager.find(Lesson.class, saved.getId()).getTitle());
    }
}
`,
    },
    {
      key: 'spring-jpa-repository',
      title: 'Repository 派生查询',
      description: '写一个 JpaRepository 接口与 findByTitle 派生查询，用 MySQL 验证真实 SQL 行为。',
      runtime: 'java-spring',
      springPreview: true,
      entry: 'LessonRepository.java',
      code: `package com.stackgym.lesson;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<Book, Long> {
    // TODO: 声明按 title 查询的派生方法
}
`,
      solution: `package com.stackgym.lesson;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<Book, Long> {
    List<Book> findByTitle(String title);
}
`,
      tips: [
        '派生查询由方法名生成，字段名必须与实体属性一致。',
        '返回 List 适合可能有多条结果的查询；唯一结果可用 Optional。',
      ],
      extraFiles: {
        'Book.java': `package com.stackgym.lesson;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    protected Book() {
    }

    public Book(String title) {
        this.title = title;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }
}
`,
      },
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LessonTest {
    @Autowired
    LessonRepository repository;

    @Test
    void findsByDerivedQuery() {
        repository.save(new Book("Spring"));
        repository.save(new Book("JPA"));
        assertEquals(List.of("Spring"), repository.findByTitle("Spring").stream().map(Book::getTitle).toList());
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class LessonHiddenTest {
    @Autowired
    LessonRepository repository;

    @Test
    void returnsEmptyForUnknownTitle() {
        assertEquals(0, repository.findByTitle("missing").size());
        assertEquals(0L, repository.count());
    }
}
`,
    },
    {
      key: 'spring-transaction',
      title: '事务边界与回滚',
      description: '在 @Transactional 方法里先写入再抛异常，验证整个事务回滚。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Lesson {
    private final BookRepository repository;

    public Lesson(BookRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void createThenFail(String title) {
        repository.save(new Book(title));
        // TODO: 抛出 IllegalStateException 触发回滚
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Lesson {
    private final BookRepository repository;

    public Lesson(BookRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public void createThenFail(String title) {
        repository.save(new Book(title));
        throw new IllegalStateException("rollback");
    }
}
`,
      tips: [
        '默认只有 RuntimeException 会触发回滚，受检异常需要 rollbackFor。',
        '测试事务回滚时不要在测试方法上加 @Transactional，否则边界会混在一起。',
      ],
      extraFiles: {
        'Book.java': `package com.stackgym.lesson;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "books")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    protected Book() {
    }

    public Book(String title) {
        this.title = title;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }
}
`,
        'BookRepository.java': `package com.stackgym.lesson;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
}
`,
      },
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
class LessonTest {
    @Autowired
    Lesson lesson;

    @Autowired
    BookRepository repository;

    @Test
    void rollsBackWhenRuntimeExceptionThrown() {
        assertThrows(IllegalStateException.class, () -> lesson.createThenFail("Rollback"));
        assertEquals(0, repository.count());
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
class LessonHiddenTest {
    @Autowired
    Lesson lesson;

    @Autowired
    BookRepository repository;

    @Test
    void leavesNoPartialRows() {
        assertThrows(IllegalStateException.class, () -> lesson.createThenFail("A"));
        assertThrows(IllegalStateException.class, () -> lesson.createThenFail("B"));
        assertEquals(0, repository.count());
    }
}
`,
    },
    {
      key: 'spring-exception-handler',
      title: '全局异常处理',
      description: '用 @RestControllerAdvice 把 IllegalArgumentException 映射为 400 错误信封。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class Lesson {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handle(IllegalArgumentException error) {
        // TODO: 返回 400 与 {"error": 错误信息}
        return null;
    }
}
`,
      solution: `package com.stackgym.lesson;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class Lesson {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handle(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(Map.of("error", error.getMessage()));
    }
}
`,
      tips: [
        '@RestControllerAdvice 让异常处理跨 Controller 复用。',
        '错误响应要有稳定字段，前端和测试才能形成契约。',
      ],
      extraFiles: {
        'DemoController.java': `package com.stackgym.lesson;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DemoController {
    @GetMapping("/boom")
    public String boom() {
        throw new IllegalArgumentException("bad request");
    }
}
`,
      },
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DemoController.class)
class LessonTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void mapsIllegalArgumentToBadRequest() throws Exception {
        mockMvc.perform(get("/boom"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("bad request"));
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DemoController.class)
class LessonHiddenTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void returnsJsonBody() throws Exception {
        mockMvc.perform(get("/boom"))
            .andExpect(status().isBadRequest())
            .andExpect(content().contentTypeCompatibleWith("application/json"));
    }
}
`,
    },
    {
      key: 'spring-config-properties',
      title: '类型安全配置',
      description: '用 @ConfigurationProperties 绑定 app.name / app.retries，并通过 ApplicationContextRunner 验证。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.boot.context.properties.ConfigurationProperties;

public class Lesson {
    private String name;
    private int retries;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getRetries() {
        return retries;
    }

    public void setRetries(int retries) {
        this.retries = retries;
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public class Lesson {
    private String name;
    private int retries;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getRetries() {
        return retries;
    }

    public void setRetries(int retries) {
        this.retries = retries;
    }
}
`,
      tips: [
        '@ConfigurationProperties 需要注册（@EnableConfigurationProperties 或扫描）。',
        '配置类要有 getter/setter 或使用 record/构造器绑定。',
      ],
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LessonTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Config.class);

    @Test
    void bindsProperties() {
        runner.withPropertyValues("app.name=StackGym", "app.retries=3").run(context -> {
            Lesson props = context.getBean(Lesson.class);
            assertEquals("StackGym", props.getName());
            assertEquals(3, props.getRetries());
        });
    }

    @Configuration
    @EnableConfigurationProperties(Lesson.class)
    static class Config {
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Configuration;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LessonHiddenTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
        .withUserConfiguration(Config.class);

    @Test
    void usesDefaultsWhenMissing() {
        runner.run(context -> {
            Lesson props = context.getBean(Lesson.class);
            assertEquals(0, props.getRetries());
        });
    }

    @Configuration
    @EnableConfigurationProperties(Lesson.class)
    static class Config {
    }
}
`,
    },
    {
      key: 'spring-cors',
      title: 'CORS 跨域配置',
      description: '用 WebMvcConfigurer 为 /api/** 放行指定来源，并用预检请求验证响应头。',
      runtime: 'java-spring',
      springPreview: true,
      code: `package com.stackgym.lesson;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class Lesson implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // TODO: 允许 https://example.com 访问 /api/**
    }
}
`,
      solution: `package com.stackgym.lesson;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class Lesson implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://example.com")
            .allowedMethods("GET", "POST");
    }
}
`,
      tips: [
        'CORS 是浏览器策略，服务端要明确 allowedOrigins，不要用 * 搭配凭证。',
        '预检请求是 OPTIONS，测试要带 Origin 和 Access-Control-Request-Method。',
      ],
      extraFiles: {
        'DemoController.java': `package com.stackgym.lesson;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DemoController {
    @GetMapping("/api/hello")
    public String hello() {
        return "ok";
    }
}
`,
      },
      grader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DemoController.class)
@Import(Lesson.class)
class LessonTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void allowsConfiguredOrigin() throws Exception {
        mockMvc.perform(options("/api/hello")
                .header(HttpHeaders.ORIGIN, "https://example.com")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
            .andExpect(status().isOk())
            .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://example.com"));
    }
}
`,
      hiddenGrader: `package com.stackgym.lesson;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DemoController.class)
@Import(Lesson.class)
class LessonHiddenTest {
    @Autowired
    MockMvc mockMvc;

    @Test
    void rejectsOtherOrigin() throws Exception {
        mockMvc.perform(options("/api/hello")
                .header(HttpHeaders.ORIGIN, "https://evil.example")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
            .andExpect(status().isForbidden());
    }
}
`,
    },
  ],
};
