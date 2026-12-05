/**
 * Java Capstone：Spring Boot 3 + Spring Data JPA + MySQL 图书管理 API。
 *
 * 公开 starter 在 src/content/projects；本文件保存服务端隐藏验收、参考实现
 * 与固定 POM。客户端只能提交 allowlist 文件，验收测试服务端强制覆盖。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ProjectAcceptanceReport, ProjectCodeReview, RunResult } from '../../src/pages/vitest-learn/types';
import { javaLibraryProject, type JavaProjectTemplate } from '../../src/content/projects/java-library-api';
import {
  JAVA_PROJECT_POM,
  parseSurefireReports,
  runMavenDockerProject,
  type MavenRun,
} from '../runner/javaRunner';
import { ensureJavaProjectDatabase, javaProjectDatabaseError, JAVA_PROJECT_DB_NETWORK } from './javaDatabase';

export interface JavaProjectDefinition extends JavaProjectTemplate {
  acceptance: string;
  referenceFiles: Record<string, string>;
  acceptanceCriteria: Array<{ name: string; label: string }>;
}

const acceptance = `package com.example.library.book;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AcceptanceTest {
    @Autowired
    private TestRestTemplate rest;

    @Autowired
    private BookRepository repository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll();
    }

    @Test
    void healthCheck() {
        ResponseEntity<JsonNode> response = rest.getForEntity("/health", JsonNode.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("ok", response.getBody().path("status").asText());
    }

    @Test
    void createBook() throws Exception {
        ResponseEntity<JsonNode> response = postBook("  Clean Code  ", "  Robert C. Martin  ", "9780132350884", 2008);
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        JsonNode body = response.getBody();
        assertNotNull(body);
        assertTrue(body.path("id").asLong() > 0);
        assertEquals("Clean Code", body.path("title").asText());
        assertEquals("Robert C. Martin", body.path("author").asText());
        assertEquals("9780132350884", body.path("isbn").asText());
        assertEquals(2008, body.path("publishedYear").asInt());
    }

    @Test
    void rejectInvalidBook() throws Exception {
        ResponseEntity<JsonNode> response = postBook(" ", "Robert C. Martin", "9780132350884", 2008);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("VALIDATION_ERROR", response.getBody().path("code").asText());

        ResponseEntity<JsonNode> badYear = postBook("Clean Code", "Robert C. Martin", "9780132350884", 999);
        assertEquals(HttpStatus.BAD_REQUEST, badYear.getStatusCode());
        assertEquals("VALIDATION_ERROR", badYear.getBody().path("code").asText());
    }

    @Test
    void rejectDuplicateIsbn() throws Exception {
        assertEquals(HttpStatus.CREATED, postBook("Clean Code", "Robert C. Martin", "9780132350884", 2008).getStatusCode());
        ResponseEntity<JsonNode> duplicate = postBook("Clean Architecture", "Robert C. Martin", "9780132350884", 2017);
        assertEquals(HttpStatus.CONFLICT, duplicate.getStatusCode());
        assertEquals("DUPLICATE_ISBN", duplicate.getBody().path("code").asText());
    }

    @Test
    void listSearchAndPaginate() throws Exception {
        assertEquals(HttpStatus.CREATED, postBook("Clean Code", "Robert C. Martin", "9780132350884", 2008).getStatusCode());
        assertEquals(HttpStatus.CREATED, postBook("Clean Architecture", "Robert C. Martin", "9780134494166", 2017).getStatusCode());
        assertEquals(HttpStatus.CREATED, postBook("Refactoring", "Martin Fowler", "9780134757599", 2018).getStatusCode());

        ResponseEntity<JsonNode> response = rest.getForEntity("/api/books?q=clean&page=0&size=1", JsonNode.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        JsonNode body = response.getBody();
        assertNotNull(body);
        assertEquals(2, body.path("total").asInt());
        assertEquals(1, body.path("items").size());
        assertEquals(0, body.path("page").asInt());
        assertEquals(1, body.path("size").asInt());
        assertTrue(body.path("items").get(0).path("title").asText().startsWith("Clean"));
    }

    @Test
    void getBookAndMissingBook() throws Exception {
        JsonNode created = postBook("Refactoring", "Martin Fowler", "9780134757599", 2018).getBody();
        long id = created.path("id").asLong();

        ResponseEntity<JsonNode> found = rest.getForEntity("/api/books/" + id, JsonNode.class);
        assertEquals(HttpStatus.OK, found.getStatusCode());
        assertEquals("Refactoring", found.getBody().path("title").asText());

        ResponseEntity<JsonNode> missing = rest.getForEntity("/api/books/999999", JsonNode.class);
        assertEquals(HttpStatus.NOT_FOUND, missing.getStatusCode());
        assertEquals("BOOK_NOT_FOUND", missing.getBody().path("code").asText());
    }

    @Test
    void updateBook() throws Exception {
        JsonNode created = postBook("Refactoring", "Martin Fowler", "9780134757599", 2018).getBody();
        long id = created.path("id").asLong();

        ResponseEntity<JsonNode> updated = exchangeBook(
            "/api/books/" + id,
            HttpMethod.PUT,
            "Refactoring 2nd",
            "Martin Fowler",
            "9780134757599",
            2019
        );
        assertEquals(HttpStatus.OK, updated.getStatusCode());
        assertEquals("Refactoring 2nd", updated.getBody().path("title").asText());
        assertEquals(2019, updated.getBody().path("publishedYear").asInt());

        ResponseEntity<JsonNode> missing = exchangeBook(
            "/api/books/999999",
            HttpMethod.PUT,
            "Missing",
            "Nobody",
            "9780134757590",
            2020
        );
        assertEquals(HttpStatus.NOT_FOUND, missing.getStatusCode());
        assertEquals("BOOK_NOT_FOUND", missing.getBody().path("code").asText());
    }

    @Test
    void deleteBook() throws Exception {
        JsonNode created = postBook("Delete Me", "Nobody", "9780134757591", 2020).getBody();
        long id = created.path("id").asLong();

        ResponseEntity<Void> deleted = rest.exchange("/api/books/" + id, HttpMethod.DELETE, null, Void.class);
        assertEquals(HttpStatus.NO_CONTENT, deleted.getStatusCode());
        assertEquals(HttpStatus.NOT_FOUND, rest.getForEntity("/api/books/" + id, JsonNode.class).getStatusCode());

        ResponseEntity<JsonNode> missing = rest.exchange(
            "/api/books/999999",
            HttpMethod.DELETE,
            null,
            JsonNode.class
        );
        assertEquals(HttpStatus.NOT_FOUND, missing.getStatusCode());
    }

    private ResponseEntity<JsonNode> postBook(String title, String author, String isbn, int year) throws Exception {
        return exchangeBook("/api/books", HttpMethod.POST, title, author, isbn, year);
    }

    private ResponseEntity<JsonNode> exchangeBook(
        String path,
        HttpMethod method,
        String title,
        String author,
        String isbn,
        int year
    ) throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("title", title);
        payload.put("author", author);
        payload.put("isbn", isbn);
        payload.put("publishedYear", year);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        String json = objectMapper.writeValueAsString(payload);
        return rest.exchange(path, method, new HttpEntity<>(json, headers), JsonNode.class);
    }
}
`;

const acceptanceCriteria = [
  { name: 'healthCheck', label: 'GET /health 返回 {"status":"ok"}' },
  { name: 'createBook', label: 'POST /api/books 返回 201，字段去除首尾空格' },
  { name: 'rejectInvalidBook', label: '空标题与非法年份返回 400 VALIDATION_ERROR' },
  { name: 'rejectDuplicateIsbn', label: '重复 ISBN 返回 409 DUPLICATE_ISBN' },
  { name: 'listSearchAndPaginate', label: '列表支持 q 搜索与 page/size 分页' },
  { name: 'getBookAndMissingBook', label: '详情查询正常，缺失图书返回 404 BOOK_NOT_FOUND' },
  { name: 'updateBook', label: 'PUT 更新图书，缺失图书返回 404' },
  { name: 'deleteBook', label: 'DELETE 返回 204，删除后查询 404' },
];

const referenceService = `package com.example.library.book;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {
    private static final int MAX_PAGE_SIZE = 50;

    private final BookRepository repository;

    public BookService(BookRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public BookDtos.PageResponse list(String q, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(MAX_PAGE_SIZE, Math.max(1, size));
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("id").ascending());
        String keyword = q == null ? "" : q.trim();
        Page<Book> result = keyword.isEmpty()
            ? repository.findAll(pageable)
            : repository.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(
                keyword,
                keyword,
                pageable
            );
        return new BookDtos.PageResponse(
            result.getContent().stream().map(this::toResponse).toList(),
            result.getTotalElements(),
            safePage,
            safeSize
        );
    }

    @Transactional(readOnly = true)
    public BookDtos.BookResponse get(Long id) {
        return toResponse(find(id));
    }

    @Transactional
    public BookDtos.BookResponse create(BookDtos.BookRequest request) {
        String isbn = normalizeIsbn(request.isbn());
        if (repository.existsByIsbn(isbn)) {
            throw new DuplicateIsbnException("ISBN 已存在: " + isbn);
        }
        Book book = new Book(
            request.title().trim(),
            request.author().trim(),
            isbn,
            request.publishedYear()
        );
        return toResponse(repository.save(book));
    }

    @Transactional
    public BookDtos.BookResponse update(Long id, BookDtos.BookRequest request) {
        Book book = find(id);
        String isbn = normalizeIsbn(request.isbn());
        if (repository.existsByIsbnAndIdNot(isbn, id)) {
            throw new DuplicateIsbnException("ISBN 已存在: " + isbn);
        }
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setIsbn(isbn);
        book.setPublishedYear(request.publishedYear());
        return toResponse(repository.save(book));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(find(id));
    }

    private Book find(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new BookNotFoundException("图书不存在: " + id));
    }

    private String normalizeIsbn(String isbn) {
        return isbn == null ? "" : isbn.trim();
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

const referenceTest = `package com.example.library.book;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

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

    @Test
    void createsAndReadsBook() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        String json = "{\\"title\\":\\"Domain-Driven Design\\",\\"author\\":\\"Eric Evans\\",\\"isbn\\":\\"9780321125217\\",\\"publishedYear\\":2003}";
        ResponseEntity<JsonNode> created = rest.exchange(
            "/api/books",
            HttpMethod.POST,
            new HttpEntity<>(json, headers),
            JsonNode.class
        );
        assertThat(created.getStatusCode().value()).isEqualTo(201);
        long id = created.getBody().path("id").asLong();
        assertThat(rest.getForObject("/api/books/" + id, JsonNode.class).path("title").asText())
            .isEqualTo("Domain-Driven Design");
    }
}
`;

const referenceReadme = `${javaLibraryProject.files['README.md']}\n\n## 参考实现说明\n\n服务端参考实现已完成 BookService 的分页、搜索、创建、更新、删除与 ISBN 去重，\n并用 README 中的错误码约定保持 REST 契约一致。\n`;

export const javaLibraryProjectServer: JavaProjectDefinition = {
  ...javaLibraryProject,
  acceptance,
  acceptanceCriteria,
  referenceFiles: {
    ...javaLibraryProject.files,
    'src/main/java/com/example/library/book/BookService.java': referenceService,
    'src/test/java/com/example/library/book/BookApiTest.java': referenceTest,
    'README.md': referenceReadme,
  },
};

export const JAVA_PROJECTS: Record<string, JavaProjectDefinition> = {
  [javaLibraryProject.key]: javaLibraryProjectServer,
};

export function isJavaProject(projectKey: string): boolean {
  return Object.hasOwn(JAVA_PROJECTS, projectKey);
}

const MAX_FILE_BYTES = 200_000;

/** 只允许项目文件树里的相对路径；禁止 ..、绝对路径与反斜杠。 */
export function sanitizeJavaProjectPath(name: unknown): string {
  if (typeof name !== 'string' || !name || name.length > 240) {
    throw new Error('非法项目文件名');
  }
  if (name.includes('\\') || name.startsWith('/') || name.includes('\0')) {
    throw new Error(`非法项目文件路径: ${name}`);
  }
  const parts = name.split('/');
  if (parts.some((part) => !part || part === '.' || part === '..')) {
    throw new Error(`非法项目文件路径: ${name}`);
  }
  if (!/^[A-Za-z0-9_./-]+$/.test(name)) {
    throw new Error(`项目文件名包含非法字符: ${name}`);
  }
  return name;
}

export function buildJavaProjectFiles(
  projectKey: string,
  incoming: Record<string, string>,
): { project: JavaProjectDefinition; files: Record<string, string>; runtimeFiles: Record<string, string> } {
  const project = JAVA_PROJECTS[projectKey];
  if (!project) throw new Error('未知项目');
  const files: Record<string, string> = { ...project.files };
  for (const [name, content] of Object.entries(incoming)) {
    const safe = sanitizeJavaProjectPath(name);
    if (!project.allowedFiles.includes(safe)) throw new Error(`项目不允许文件: ${safe}`);
    if (safe === project.acceptancePath) throw new Error('验收测试由服务端提供');
    if (typeof content !== 'string') throw new Error(`文件内容必须是字符串: ${safe}`);
    if (Buffer.byteLength(content, 'utf-8') > MAX_FILE_BYTES) throw new Error(`文件过大: ${safe}`);
    files[safe] = content;
  }
  if (!files[project.entry]) throw new Error(`缺少入口文件: ${project.entry}`);

  // 用户自己的测试只参与代码审查，不进入验收运行，避免同名类或编译错误干扰验收。
  const runtimeFiles: Record<string, string> = { ...files };
  for (const name of Object.keys(runtimeFiles)) {
    if (name.startsWith('src/test/java/')) delete runtimeFiles[name];
  }
  runtimeFiles[project.acceptancePath] = project.acceptance;
  runtimeFiles['pom.xml'] = JAVA_PROJECT_POM;
  return { project, files, runtimeFiles };
}

export function buildJavaProjectReview(files: Record<string, string>): ProjectCodeReview {
  const issues: ProjectCodeReview['issues'] = [];
  const app = files['src/main/java/com/example/library/LibraryApplication.java'] ?? '';
  const book = files['src/main/java/com/example/library/book/Book.java'] ?? '';
  const repository = files['src/main/java/com/example/library/book/BookRepository.java'] ?? '';
  const service = files['src/main/java/com/example/library/book/BookService.java'] ?? '';
  const controller = files['src/main/java/com/example/library/book/BookController.java'] ?? '';
  const handler = files['src/main/java/com/example/library/book/ApiExceptionHandler.java'] ?? '';
  const config = files['src/main/resources/application.yml'] ?? '';
  const tests = files['src/test/java/com/example/library/book/BookApiTest.java'] ?? '';
  const readme = files['README.md'] ?? '';
  const add = (severity: ProjectCodeReview['issues'][number]['severity'], file: string, message: string) => {
    issues.push({ severity, file, message });
  };

  if (!/@SpringBootApplication/.test(app)) {
    add('high', 'LibraryApplication.java', '未声明 @SpringBootApplication');
  }
  if (!/@Entity/.test(book)) add('high', 'Book.java', 'Book 未声明为 JPA 实体');
  if (!/extends\s+JpaRepository\s*</.test(repository)) {
    add('high', 'BookRepository.java', 'BookRepository 未继承 JpaRepository');
  }
  if (!/@Service/.test(service)) add('high', 'BookService.java', 'BookService 缺少 @Service');
  if (!/repository\.save\s*\(/.test(service)) {
    add('high', 'BookService.java', 'BookService 未通过 repository.save 持久化图书');
  }
  if (!/PageRequest\.of\s*\(/.test(service)) {
    add('medium', 'BookService.java', '分页查询建议使用 PageRequest.of 并限制 size');
  }
  if (!/@RestController/.test(controller)) {
    add('high', 'BookController.java', 'BookController 缺少 @RestController');
  }
  if (!/@PostMapping\s*\(\s*"\/api\/books"/.test(controller)) {
    add('medium', 'BookController.java', '未声明 POST /api/books');
  }
  if (!/@RestControllerAdvice/.test(handler) || !/@ExceptionHandler/.test(handler)) {
    add('high', 'ApiExceptionHandler.java', '缺少统一异常处理，404/409/400 响应会不稳定');
  }
  if (!/DB_URL/.test(config)) {
    add('high', 'application.yml', '未从 DB_URL 读取数据库地址');
  }
  if (/^\s*password:\s*(?!\$\{)[^\s#]+/im.test(config)) {
    add('high', 'application.yml', '疑似硬编码数据库密码，应使用 DB_PASSWORD 环境变量');
  }
  const testCount = (tests.match(/@Test\b/g) ?? []).length;
  if (testCount < 2) {
    add('medium', 'BookApiTest.java', `自有测试只有 ${testCount} 个，建议至少 2 个覆盖成功与失败路径`);
  }
  if (readme.trim().length < 80) {
    add('low', 'README.md', '项目说明过短，建议补充接口与运行方式');
  }

  const penalty = { high: 20, medium: 8, low: 3 } as const;
  const score = Math.max(0, 100 - issues.reduce((sum, issue) => sum + penalty[issue.severity], 0));
  return { score, issues };
}

function buildJavaProjectReport(
  project: JavaProjectDefinition,
  result: RunResult,
  files: Record<string, string>,
): ProjectAcceptanceReport {
  const tests = new Map(
    (result.tests ?? [])
      .filter((test) => test.file === project.acceptancePath.split('/').pop())
      .map((test) => [test.name, test]),
  );
  const criteria = project.acceptanceCriteria.map((criterion) => {
    const test = tests.get(criterion.name);
    return {
      ...criterion,
      status: test?.status === 'passed' ? ('passed' as const) : ('failed' as const),
      duration: test?.duration,
    };
  });
  const passed = criteria.filter((criterion) => criterion.status === 'passed').length;
  const failed = criteria.length - passed;
  const durationMs = criteria.reduce((sum, criterion) => sum + (criterion.duration ?? 0), 0);
  return {
    projectKey: project.key,
    title: project.title,
    status: result.success && failed === 0 ? 'passed' : 'failed',
    passed,
    failed,
    total: criteria.length,
    generatedAt: Date.now(),
    durationMs: durationMs || undefined,
    database: true,
    environment: ['Java 21', 'Spring Boot 3.4', 'Maven 3.9', 'MySQL 8.4 隔离库', 'Docker 隔离容器'],
    criteria,
    review: buildJavaProjectReview(files),
  };
}

function failedResult(message: string): RunResult {
  return { success: false, output: message, passed: 0, failed: 1, tests: [], markers: [] };
}

function formatResult(parsed: ReturnType<typeof parseSurefireReports>, raw: MavenRun): RunResult {
  let passed = 0;
  let failed = 0;
  const lines = ['Spring Boot + JPA 验收', '====================', '', '运行环境: Docker 隔离容器', ''];
  for (const test of parsed.tests) {
    if (test.status === 'passed') passed += 1;
    else if (test.status === 'failed') failed += 1;
    const icon = test.status === 'passed' ? '✓' : test.status === 'failed' ? '✗' : '○';
    lines.push(`  ${icon} ${test.name}${test.duration !== undefined ? ` (${test.duration}ms)` : ''}`);
  }
  lines.push('', `通过: ${passed}  失败: ${failed}`);
  if (failed > 0 || parsed.tests.length === 0) {
    const tail = `${raw.stdout}\n${raw.stderr}`.trim().slice(-6000);
    lines.push('', '--- Maven 输出 ---', tail || '（无输出）');
  }
  const success = parsed.tests.length > 0 && failed === 0 && !raw.timedOut && !raw.aborted;
  return {
    success,
    output: lines.join('\n'),
    passed,
    failed,
    tests: parsed.tests,
    markers: parsed.markers,
  };
}

export async function runJavaProject(
  projectKey: string,
  incoming: Record<string, string>,
  signal?: AbortSignal,
): Promise<RunResult> {
  const { project, files, runtimeFiles } = buildJavaProjectFiles(projectKey, incoming);
  let result: RunResult;
  let runDir: string | null = null;
  try {
    const database = await ensureJavaProjectDatabase(project.key);
    const runsRoot = path.join(process.cwd(), '.vitest-runs');
    await fs.promises.mkdir(runsRoot, { recursive: true });
    runDir = await fs.promises.mkdtemp(path.join(runsRoot, 'java-project-'));
    for (const [name, content] of Object.entries(runtimeFiles)) {
      const target = path.join(runDir, name);
      await fs.promises.mkdir(path.dirname(target), { recursive: true });
      await fs.promises.writeFile(target, content, 'utf-8');
    }
    const raw = await runMavenDockerProject(runDir, {
      signal,
      network: JAVA_PROJECT_DB_NETWORK,
      env: {
        DB_URL: database.runnerUrl,
        DB_USERNAME: database.user,
        DB_PASSWORD: database.password,
      },
      containerPrefix: 'vp-java-project',
      testSelector: 'AcceptanceTest',
    });
    if (raw.aborted) {
      result = { success: false, output: '已取消本次运行', passed: 0, failed: 0 };
    } else if (raw.timedOut) {
      result = failedResult(`Java 项目验收超过 ${Math.round((raw.timeoutMs ?? 0) / 1000)} 秒，已终止。`);
    } else if (raw.error) {
      result = failedResult(`无法启动 Java 项目运行环境：${raw.error}`);
    } else {
      const parsed = parseSurefireReports(runDir, 'AcceptanceTest.java');
      result = formatResult(parsed, raw);
    }
  } catch (error) {
    result = failedResult(javaProjectDatabaseError(error));
  } finally {
    if (runDir) await fs.promises.rm(runDir, { recursive: true, force: true }).catch(() => undefined);
  }
  return { ...result, report: buildJavaProjectReport(project, result, files) };
}

export function javaProjectFilesHash(files: Record<string, string>): string {
  const hash = crypto.createHash('sha256');
  for (const name of Object.keys(files).sort()) {
    hash.update(name);
    hash.update('\0');
    hash.update(files[name]);
    hash.update('\0');
  }
  return hash.digest('hex');
}
