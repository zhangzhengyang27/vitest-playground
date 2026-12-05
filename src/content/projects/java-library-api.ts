/**
 * Java Capstone 项目模板（公开部分）。
 *
 * 只包含 starter 文件与项目说明；服务端隐藏验收测试、参考实现和固定 POM
 * 放在 server/projects/javaProject.ts，不会进入客户端 bundle。
 *
 * 项目使用 Spring Boot 3 + Spring Data JPA + MySQL 8.4。数据库由服务端在
 * 运行时创建，连接串与账号只通过容器环境变量注入。
 */
export interface JavaProjectTemplate {
  key: string;
  title: string;
  description: string;
  entry: string;
  acceptancePath: string;
  files: Record<string, string>;
  allowedFiles: string[];
}

const applications = `package com.example.library;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}
`;

const book = `package com.example.library.book;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "books",
    uniqueConstraints = @UniqueConstraint(name = "uk_books_isbn", columnNames = "isbn")
)
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 80)
    private String author;

    @Column(nullable = false, length = 20, unique = true)
    private String isbn;

    @Column(name = "published_year", nullable = false)
    private Integer publishedYear;

    protected Book() {
        // JPA 需要的无参构造器
    }

    public Book(String title, String author, String isbn, Integer publishedYear) {
        this.title = title;
        this.author = author;
        this.isbn = isbn;
        this.publishedYear = publishedYear;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public Integer getPublishedYear() {
        return publishedYear;
    }

    public void setPublishedYear(Integer publishedYear) {
        this.publishedYear = publishedYear;
    }
}
`;

const repository = `package com.example.library.book;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {
    Page<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
        String title,
        String author,
        Pageable pageable
    );

    boolean existsByIsbn(String isbn);

    boolean existsByIsbnAndIdNot(String isbn, Long id);
}
`;

const dtos = `package com.example.library.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class BookDtos {
    private BookDtos() {
    }

    public record BookRequest(
        @NotBlank(message = "title 不能为空")
        @Size(max = 120, message = "title 最长 120 个字符")
        String title,

        @NotBlank(message = "author 不能为空")
        @Size(max = 80, message = "author 最长 80 个字符")
        String author,

        @NotBlank(message = "isbn 不能为空")
        @Pattern(regexp = "[0-9-]{10,17}", message = "isbn 只允许 10-17 位数字或连字符")
        String isbn,

        @NotNull(message = "publishedYear 不能为空")
        @Min(value = 1000, message = "publishedYear 不能早于 1000")
        @Max(value = 2100, message = "publishedYear 不能晚于 2100")
        Integer publishedYear
    ) {
    }

    public record BookResponse(
        Long id,
        String title,
        String author,
        String isbn,
        Integer publishedYear
    ) {
    }

    public record PageResponse(
        List<BookResponse> items,
        long total,
        int page,
        int size
    ) {
    }

    public record ApiError(String code, String message) {
    }
}
`;

const service = `package com.example.library.book;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 图书业务层。
 *
 * TODO：实现分页/搜索、创建、详情、更新、删除，并处理 ISBN 重复与 404。
 * 验收测试会通过 REST API 调用这些方法，不直接测试本类。
 */
@Service
public class BookService {
    private final BookRepository repository;

    public BookService(BookRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public BookDtos.PageResponse list(String q, int page, int size) {
        // TODO: 页码不能小于 0，size 限制在 1..50；q 为空查全部，否则按 title/author 忽略大小写搜索。
        throw new UnsupportedOperationException("TODO: 实现图书列表");
    }

    @Transactional(readOnly = true)
    public BookDtos.BookResponse get(Long id) {
        // TODO: 找不到时抛出 BookNotFoundException
        throw new UnsupportedOperationException("TODO: 实现图书详情");
    }

    @Transactional
    public BookDtos.BookResponse create(BookDtos.BookRequest request) {
        // TODO: 去除首尾空格，ISBN 重复时抛出 DuplicateIsbnException
        throw new UnsupportedOperationException("TODO: 实现创建图书");
    }

    @Transactional
    public BookDtos.BookResponse update(Long id, BookDtos.BookRequest request) {
        // TODO: 先查再改；ISBN 与其它图书重复时抛出 DuplicateIsbnException
        throw new UnsupportedOperationException("TODO: 实现更新图书");
    }

    @Transactional
    public void delete(Long id) {
        // TODO: 不存在时抛出 BookNotFoundException
        throw new UnsupportedOperationException("TODO: 实现删除图书");
    }

    protected BookDtos.BookResponse toResponse(Book book) {
        return new BookDtos.BookResponse(
            book.getId(),
            book.getTitle(),
            book.getAuthor(),
            book.getIsbn(),
            book.getPublishedYear()
        );
    }

    public static class BookNotFoundException extends RuntimeException {
        public BookNotFoundException(String message) {
            super(message);
        }
    }

    public static class DuplicateIsbnException extends RuntimeException {
        public DuplicateIsbnException(String message) {
            super(message);
        }
    }
}
`;

const controller = `package com.example.library.book;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class BookController {
    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }

    @GetMapping("/api/books")
    public BookDtos.PageResponse list(
        @RequestParam(defaultValue = "") String q,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return service.list(q, page, size);
    }

    @GetMapping("/api/books/{id}")
    public BookDtos.BookResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PostMapping("/api/books")
    @ResponseStatus(HttpStatus.CREATED)
    public BookDtos.BookResponse create(@Valid @RequestBody BookDtos.BookRequest request) {
        return service.create(request);
    }

    @PutMapping("/api/books/{id}")
    public BookDtos.BookResponse update(
        @PathVariable Long id,
        @Valid @RequestBody BookDtos.BookRequest request
    ) {
        return service.update(id, request);
    }

    @DeleteMapping("/api/books/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
`;

const exceptionHandler = `package com.example.library.book;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 统一错误响应（已给出基础实现）。
 *
 * 如果修改，请保持验收契约：
 * - BookNotFoundException -> 404，code = BOOK_NOT_FOUND
 * - DuplicateIsbnException -> 409，code = DUPLICATE_ISBN
 * - MethodArgumentNotValidException -> 400，code = VALIDATION_ERROR
 */
@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(BookService.BookNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public BookDtos.ApiError handleNotFound(BookService.BookNotFoundException exception) {
        return new BookDtos.ApiError("BOOK_NOT_FOUND", exception.getMessage());
    }

    @ExceptionHandler(BookService.DuplicateIsbnException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public BookDtos.ApiError handleDuplicate(BookService.DuplicateIsbnException exception) {
        return new BookDtos.ApiError("DUPLICATE_ISBN", exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public BookDtos.ApiError handleValidation(MethodArgumentNotValidException exception) {
        String message = exception.getBindingResult().getFieldErrors().stream()
            .findFirst()
            .map(error -> error.getField() + ": " + error.getDefaultMessage())
            .orElse("请求参数不合法");
        return new BookDtos.ApiError("VALIDATION_ERROR", message);
    }
}
`;

const applicationYml = `server:
  port: \${SERVER_PORT:8080}

spring:
  datasource:
    url: \${DB_URL:}
    username: \${DB_USERNAME:}
    password: \${DB_PASSWORD:}
  jpa:
    hibernate:
      ddl-auto: update
    open-in-view: false
  jackson:
    default-property-inclusion: non_null
`;

const readme = `# 图书管理 API（Java Capstone）

目标：用 Spring Boot 3 + Spring Data JPA + MySQL 8 完成一个可运行的图书管理 REST API，
并通过服务端隐藏验收测试。平台会为每个用户创建独立的 MySQL database 与账号，
连接信息只通过环境变量注入容器，不要写进代码。

## 接口

- ~~~GET /health~~~
- ~~~GET /api/books?q=clean&page=0&size=10~~~
- ~~~POST /api/books~~~
- ~~~GET /api/books/{id}~~~
- ~~~PUT /api/books/{id}~~~
- ~~~DELETE /api/books/{id}~~~

请求体：

~~~json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "publishedYear": 2008
}
~~~

成功响应：

~~~json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "9780132350884",
  "publishedYear": 2008
}
~~~

列表响应：

~~~json
{
  "items": [],
  "total": 0,
  "page": 0,
  "size": 10
}
~~~

错误响应：

~~~json
{ "code": "BOOK_NOT_FOUND", "message": "图书不存在: 99" }
~~~

## 验收要求

- GET /health 返回 {"status":"ok"}
- POST /api/books 返回 201 与完整图书；title/author 去掉首尾空格
- title 为空、publishedYear 越界等非法输入返回 400，code = VALIDATION_ERROR
- ISBN 重复返回 409，code = DUPLICATE_ISBN
- 列表支持 q 搜索（title 或 author，忽略大小写）与 page/size 分页
- 不存在的图书 GET/PUT/DELETE 返回 404，code = BOOK_NOT_FOUND
- DELETE 成功返回 204；删除后再次查询返回 404
- 至少补 2 个自己的 JUnit 测试；README 说明运行方式与接口

## 运行

平台会在项目运行时创建 MySQL database 与专用账号，并注入：

- DB_URL
- DB_USERNAME
- DB_PASSWORD

不要修改 pom.xml（由平台固定），也不要提交数据库密码。
`;

const testStarter = `package com.example.library.book;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BookApiTest {
    @Autowired
    private TestRestTemplate rest;

    @Test
    void healthReturnsOk() {
        Map<?, ?> body = rest.getForObject("/health", Map.class);
        assertThat(body).containsEntry("status", "ok");
    }

    // TODO: 再补至少 1 个测试，覆盖创建、查询或校验失败。
}
`;

export const javaLibraryProject: JavaProjectTemplate = {
  key: 'java-library-api',
  title: 'Capstone：图书管理 API',
  description:
    '在文件树里完成 Spring Boot 3 + Spring Data JPA + MySQL 的图书 CRUD、分页搜索、校验与错误处理，运行服务端隐藏验收，并启动独立预览。',
  entry: 'src/main/java/com/example/library/book/BookService.java',
  acceptancePath: 'src/test/java/com/example/library/book/AcceptanceTest.java',
  files: {
    'src/main/java/com/example/library/LibraryApplication.java': applications,
    'src/main/java/com/example/library/book/Book.java': book,
    'src/main/java/com/example/library/book/BookRepository.java': repository,
    'src/main/java/com/example/library/book/BookDtos.java': dtos,
    'src/main/java/com/example/library/book/BookService.java': service,
    'src/main/java/com/example/library/book/BookController.java': controller,
    'src/main/java/com/example/library/book/ApiExceptionHandler.java': exceptionHandler,
    'src/main/resources/application.yml': applicationYml,
    'src/test/java/com/example/library/book/BookApiTest.java': testStarter,
    'README.md': readme,
  },
  allowedFiles: [
    'src/main/java/com/example/library/LibraryApplication.java',
    'src/main/java/com/example/library/book/Book.java',
    'src/main/java/com/example/library/book/BookRepository.java',
    'src/main/java/com/example/library/book/BookDtos.java',
    'src/main/java/com/example/library/book/BookService.java',
    'src/main/java/com/example/library/book/BookController.java',
    'src/main/java/com/example/library/book/ApiExceptionHandler.java',
    'src/main/resources/application.yml',
    'src/test/java/com/example/library/book/BookApiTest.java',
    'README.md',
  ],
};
