import type { Chapter } from '../../pages/vitest-learn/types';
import { javaSpringChapter } from './java-spring.ts';
import { JAVA_PREVIEWS } from './java-previews.ts';

/**
 * Java 全栈轨道 40 节核心课：Java 21 基础、集合、OOP、函数式、JUnit 5 进阶与 Spring Boot。
 *
 * 所有课时都是 TDD 模式：用户编辑入口类，grader 是可见 JUnit 测试，
 * hiddenGrader 只在服务端注入。运行器使用 Maven + Surefire。
 */
export const javaChapters: Chapter[] = [
  {
    key: 'java-basics',
    title: 'Java 基础',
    description: '从类、方法、条件、循环到数组与异常，先运行示例看输出，再用 JUnit 5 验证每一步。',
    lessons: [
      {
        key: 'hello',
        title: '第一个 Java 类',
        description: '实现 greet 方法，理解 public class、static 方法与字符串拼接。',
        code: `public class Lesson {
    public static String greet(String name) {
        // TODO: 空值或空白返回 "Hello, friend!"，其余去掉首尾空格
        return "";
    }
}
`,
        solution: `public class Lesson {
    public static String greet(String name) {
        String cleaned = name == null ? "" : name.trim();
        if (cleaned.isEmpty()) return "Hello, friend!";
        return "Hello, " + cleaned + "!";
    }
}
`,
        tips: [
          'Java 的字符串比较用 equals，不要用 ==。',
          '先处理 null 和空白，再拼接正常姓名。',
        ],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void greetsByName() {
        assertEquals("Hello, Ada!", Lesson.greet("Ada"));
    }

    @Test
    void trimsInput() {
        assertEquals("Hello, Lin!", Lesson.greet("  Lin  "));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNullAndBlank() {
        assertEquals("Hello, friend!", Lesson.greet(null));
        assertEquals("Hello, friend!", Lesson.greet("   "));
    }
}
`,
      },
      {
        key: 'variables',
        title: '变量与分支',
        description: '用 int 参数和 if/else 实现分数等级，覆盖 90、60 两个边界。',
        code: `public class Lesson {
    public static String describeScore(int score) {
        // TODO: 90 分及以上“优秀”，60 分及以上“及格”，其余“不及格”
        return "";
    }
}
`,
        solution: `public class Lesson {
    public static String describeScore(int score) {
        if (score >= 90) return "优秀";
        if (score >= 60) return "及格";
        return "不及格";
    }
}
`,
        tips: ['边界值优先写测试：90、89、60、59。', 'if 从上到下短路，顺序决定结果。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void excellentAtNinety() {
        assertEquals("优秀", Lesson.describeScore(90));
    }

    @Test
    void passAtSixty() {
        assertEquals("及格", Lesson.describeScore(60));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void checksBoundaries() {
        assertEquals("优秀", Lesson.describeScore(100));
        assertEquals("及格", Lesson.describeScore(89));
        assertEquals("不及格", Lesson.describeScore(59));
    }
}
`,
      },
      {
        key: 'conditionals',
        title: '条件判断与最大值',
        description: '实现 maxOfThree，练习布尔表达式和方法返回值。',
        code: `public class Lesson {
    public static int maxOfThree(int a, int b, int c) {
        // TODO: 返回三个整数中的最大值
        return 0;
    }
}
`,
        solution: `public class Lesson {
    public static int maxOfThree(int a, int b, int c) {
        return Math.max(a, Math.max(b, c));
    }
}
`,
        tips: ['可以先用两个数比较，再和第三个数比较。', '考虑三个数相等、负数等情况。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void findsLargest() {
        assertEquals(9, Lesson.maxOfThree(3, 9, 5));
    }

    @Test
    void keepsNegativeLargest() {
        assertEquals(-1, Lesson.maxOfThree(-8, -1, -3));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesDuplicates() {
        assertEquals(4, Lesson.maxOfThree(4, 4, 4));
        assertEquals(7, Lesson.maxOfThree(7, 2, 7));
    }
}
`,
      },
      {
        key: 'loops',
        title: '循环与累加',
        description: '用 for 循环实现 sumTo，理解循环边界和非正数输入。',
        code: `public class Lesson {
    public static int sumTo(int n) {
        // TODO: 返回 1 + 2 + ... + n；n <= 0 时返回 0
        return 0;
    }
}
`,
        solution: `public class Lesson {
    public static int sumTo(int n) {
        int sum = 0;
        for (int i = 1; i <= n; i += 1) {
            sum += i;
        }
        return sum;
    }
}
`,
        tips: ['先写 n=0 和 n=1 的测试，再写一般情况。', '循环条件用 i <= n，避免少加最后一项。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void sumsPositiveRange() {
        assertEquals(15, Lesson.sumTo(5));
    }

    @Test
    void returnsZeroForNonPositive() {
        assertEquals(0, Lesson.sumTo(0));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesOneAndNegative() {
        assertEquals(1, Lesson.sumTo(1));
        assertEquals(0, Lesson.sumTo(-9));
        assertEquals(55, Lesson.sumTo(10));
    }
}
`,
      },
      {
        key: 'arrays',
        title: '数组与空值',
        description: '计算 int 数组平均值；空数组和 null 都返回 0。',
        code: `public class Lesson {
    public static double average(int[] values) {
        // TODO: null 或空数组返回 0；否则返回平均值
        return 0;
    }
}
`,
        solution: `public class Lesson {
    public static double average(int[] values) {
        if (values == null || values.length == 0) return 0;
        int sum = 0;
        for (int value : values) sum += value;
        return (double) sum / values.length;
    }
}
`,
        tips: ['先判空再访问 length，避免 NullPointerException。', '整数相除会截断，转成 double 再除。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void averagesValues() {
        assertEquals(3.0, Lesson.average(new int[] { 1, 2, 3, 6 }));
    }

    @Test
    void emptyArrayIsZero() {
        assertEquals(0.0, Lesson.average(new int[] {}));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void nullAndFractionAreHandled() {
        assertEquals(0.0, Lesson.average(null));
        assertEquals(2.5, Lesson.average(new int[] { 2, 3 }));
    }
}
`,
      },
      {
        key: 'methods',
        title: '方法拆分与素数',
        description: '把判断逻辑封装成 isPrime，练习提前返回。',
        code: `public class Lesson {
    public static boolean isPrime(int n) {
        // TODO: 小于 2 不是素数；否则检查 2 到 sqrt(n)
        return false;
    }
}
`,
        solution: `public class Lesson {
    public static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i += 1) {
            if (n % i == 0) return false;
        }
        return true;
    }
}
`,
        tips: ['1 不是素数，2 是最小的素数。', '循环到 i * i <= n 就够了。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @Test
    void recognizesPrimes() {
        assertTrue(Lesson.isPrime(2));
        assertTrue(Lesson.isPrime(13));
    }

    @Test
    void rejectsCompositesAndOne() {
        assertFalse(Lesson.isPrime(1));
        assertFalse(Lesson.isPrime(9));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonHiddenTest {
    @Test
    void handlesLargeCompositeAndPrime() {
        assertTrue(Lesson.isPrime(97));
        assertFalse(Lesson.isPrime(100));
        assertFalse(Lesson.isPrime(0));
    }
}
`,
      },
      {
        key: 'classes',
        title: '类、字段与构造器',
        description: '补全 User 类并实现 describeUser，理解对象字段与 getter。',
        code: `public class Lesson {
    public static class User {
        private final String name;
        private final int age;

        public User(String name, int age) {
            // TODO: 保存 name 与 age
            this.name = "";
            this.age = 0;
        }

        public String getName() {
            return name;
        }

        public int getAge() {
            return age;
        }
    }

    public static String describeUser(User user) {
        // TODO: 返回 "name (age)"
        return "";
    }
}
`,
        solution: `public class Lesson {
    public static class User {
        private final String name;
        private final int age;

        public User(String name, int age) {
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

    public static String describeUser(User user) {
        return user.getName() + " (" + user.getAge() + ")";
    }
}
`,
        tips: ['final 字段必须在构造器中赋值。', '嵌套类用 Lesson.User 访问。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void storesFields() {
        Lesson.User user = new Lesson.User("Ada", 36);
        assertEquals("Ada", user.getName());
        assertEquals(36, user.getAge());
    }

    @Test
    void describesUser() {
        assertEquals("Lin (28)", Lesson.describeUser(new Lesson.User("Lin", 28)));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void supportsEmptyName() {
        assertEquals(" (0)", Lesson.describeUser(new Lesson.User("", 0)));
    }
}
`,
      },
      {
        key: 'exceptions',
        title: '异常处理',
        description: '把字符串转成整数，解析失败或 null 时安全返回 0。',
        code: `public class Lesson {
    public static int parseIntOrZero(String raw) {
        // TODO: null、空白或非数字都返回 0
        return 0;
    }
}
`,
        solution: `public class Lesson {
    public static int parseIntOrZero(String raw) {
        if (raw == null) return 0;
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException error) {
            return 0;
        }
    }
}
`,
        tips: ['NumberFormatException 是 RuntimeException。', 'catch 后返回兜底值，不让异常穿透。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void parsesNumber() {
        assertEquals(42, Lesson.parseIntOrZero("42"));
    }

    @Test
    void returnsZeroForBadInput() {
        assertEquals(0, Lesson.parseIntOrZero("abc"));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNullBlankAndSpaces() {
        assertEquals(0, Lesson.parseIntOrZero(null));
        assertEquals(0, Lesson.parseIntOrZero("   "));
        assertEquals(7, Lesson.parseIntOrZero(" 7 "));
    }
}
`,
      },
    ],
  },
  {
    key: 'java-junit',
    title: 'JUnit 5 测试',
    description: '先运行示例理解断言 API，再用真实 JUnit 5 写断言、参数化测试和异常测试。',
    lessons: [
      {
        key: 'first-test',
        title: '第一个 JUnit 测试',
        description: '实现 Calculator.add，让可见 JUnit 测试从红变绿。',
        code: `public class Calculator {
    public static int add(int a, int b) {
        // TODO: 返回两个整数之和
        return 0;
    }
}
`,
        solution: `public class Calculator {
    public static int add(int a, int b) {
        return a + b;
    }
}
`,
        entry: 'Calculator.java',
        tips: ['JUnit 5 测试类通常以 Test 结尾。', '@Test 标记测试方法，断言用 Assertions。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void addsTwoNumbers() {
        assertEquals(5, Calculator.add(2, 3));
    }

    @Test
    void addsNegativeNumbers() {
        assertEquals(-4, Calculator.add(-1, -3));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesZeroAndLargeValues() {
        assertEquals(0, Calculator.add(0, 0));
        assertEquals(2_000_000_000, Calculator.add(1_000_000_000, 1_000_000_000));
    }
}
`,
      },
      {
        key: 'assertions',
        title: '断言与边界',
        description: '实现 classify，用 assertEquals 覆盖 null、零、正数和负数。',
        code: `public class Lesson {
    public static String classify(Integer value) {
        // TODO: null -> "null"，0 -> "zero"，正数 -> "positive"，负数 -> "negative"
        return "";
    }
}
`,
        solution: `public class Lesson {
    public static String classify(Integer value) {
        if (value == null) return "null";
        if (value == 0) return "zero";
        return value > 0 ? "positive" : "negative";
    }
}
`,
        tips: ['Integer 是对象，可能为 null。', '== 0 会自动拆箱，但前面已经排除了 null。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void classifiesNullAndZero() {
        assertEquals("null", Lesson.classify(null));
        assertEquals("zero", Lesson.classify(0));
    }

    @Test
    void classifiesSigns() {
        assertEquals("positive", Lesson.classify(8));
        assertEquals("negative", Lesson.classify(-8));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesMinAndMax() {
        assertEquals("positive", Lesson.classify(Integer.MAX_VALUE));
        assertEquals("negative", Lesson.classify(Integer.MIN_VALUE));
    }
}
`,
      },
      {
        key: 'parameterized',
        title: '参数化测试',
        description: '实现 isEven，用 @ParameterizedTest 一次覆盖多组输入。',
        code: `public class Lesson {
    public static boolean isEven(int value) {
        // TODO: 判断整数是否为偶数
        return false;
    }
}
`,
        solution: `public class Lesson {
    public static boolean isEven(int value) {
        return value % 2 == 0;
    }
}
`,
        tips: ['参数化测试适合同一逻辑的多组输入。', '负数的 % 结果可能为负，但 == 0 仍然可靠。'],
        grader: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @ParameterizedTest
    @ValueSource(ints = { 2, 4, 10, -6 })
    void evenNumbers(int value) {
        assertTrue(Lesson.isEven(value));
    }

    @Test
    void oddNumber() {
        assertFalse(Lesson.isEven(7));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonHiddenTest {
    @ParameterizedTest
    @ValueSource(ints = { 1, 3, 9, -5 })
    void oddNumbers(int value) {
        assertFalse(Lesson.isEven(value));
    }

    @ParameterizedTest
    @ValueSource(ints = { 0, -2, 100 })
    void evenNumbers(int value) {
        assertTrue(Lesson.isEven(value));
    }
}
`,
      },
      {
        key: 'exception-test',
        title: '异常测试',
        description: '实现 requirePositive，用 assertThrows 验证非法参数会抛异常。',
        code: `public class Lesson {
    public static int requirePositive(int value) {
        // TODO: value <= 0 时抛出 IllegalArgumentException("value must be positive")
        return value;
    }
}
`,
        solution: `public class Lesson {
    public static int requirePositive(int value) {
        if (value <= 0) throw new IllegalArgumentException("value must be positive");
        return value;
    }
}
`,
        tips: ['assertThrows 返回异常对象，可以继续断言 message。', '异常消息是接口的一部分，测试要固定它。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class LessonTest {
    @Test
    void returnsPositiveValue() {
        assertEquals(3, Lesson.requirePositive(3));
    }

    @Test
    void rejectsZero() {
        IllegalArgumentException error =
            assertThrows(IllegalArgumentException.class, () -> Lesson.requirePositive(0));
        assertEquals("value must be positive", error.getMessage());
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class LessonHiddenTest {
    @Test
    void rejectsNegative() {
        assertThrows(IllegalArgumentException.class, () -> Lesson.requirePositive(-1));
    }
}
`,
      },
    ],
  },
  {
    key: 'java-collections',
    title: '集合与泛型',
    description: '用 List、Map、Set 与泛型处理一组数据，先运行示例看结果，再用测试验证边界。',
    lessons: [
      {
        key: 'list',
        title: 'List 与过滤',
        description: '从整数列表中筛出偶数，练习 List、ArrayList 与 null 边界。',
        code: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    public static List<Integer> evens(List<Integer> values) {
        // TODO: 返回所有偶数；null 列表返回空列表，忽略 null 元素
        return new ArrayList<>();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    public static List<Integer> evens(List<Integer> values) {
        List<Integer> result = new ArrayList<>();
        if (values == null) return result;
        for (Integer value : values) {
            if (value != null && value % 2 == 0) result.add(value);
        }
        return result;
    }
}
`,
        tips: ['先处理 null 列表，再遍历。', '不要修改入参，返回一个新列表。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void keepsEvenNumbers() {
        assertEquals(List.of(2, 4), Lesson.evens(Arrays.asList(1, 2, 3, 4)));
    }

    @Test
    void nullListIsEmpty() {
        assertEquals(List.of(), Lesson.evens(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void ignoresNullsAndKeepsZero() {
        assertEquals(List.of(-2, 0), Lesson.evens(Arrays.asList(-2, null, 0, 3)));
    }
}
`,
      },
      {
        key: 'map',
        title: 'Map 与计数',
        description: '统计单词出现次数，练习 HashMap、getOrDefault 与大小写归一化。',
        code: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Lesson {
    public static Map<String, Integer> wordCount(List<String> words) {
        // TODO: 忽略 null/空白，去首尾空格并转小写后计数
        return new HashMap<>();
    }
}
`,
        solution: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Lesson {
    public static Map<String, Integer> wordCount(List<String> words) {
        Map<String, Integer> counts = new HashMap<>();
        if (words == null) return counts;
        for (String word : words) {
            if (word == null || word.isBlank()) continue;
            String key = word.trim().toLowerCase();
            counts.put(key, counts.getOrDefault(key, 0) + 1);
        }
        return counts;
    }
}
`,
        tips: ['getOrDefault 可以避免先判断 key 是否存在。', '归一化放在计数之前，避免 Java/java 被当成两个词。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void countsIgnoringCase() {
        Map<String, Integer> result = Lesson.wordCount(Arrays.asList("Java", "java", "JUnit"));
        assertEquals(2, result.get("java"));
        assertEquals(1, result.get("junit"));
        assertEquals(2, result.size());
    }

    @Test
    void nullListIsEmpty() {
        assertEquals(Map.of(), Lesson.wordCount(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void ignoresBlankAndTrims() {
        Map<String, Integer> result = Lesson.wordCount(Arrays.asList("  A ", "a", "", null, "B"));
        assertEquals(2, result.get("a"));
        assertEquals(1, result.get("b"));
    }
}
`,
      },
      {
        key: 'set',
        title: 'Set 与去重排序',
        description: '用 TreeSet 去重并排序，理解集合与 List 的区别。',
        code: `import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;

public class Lesson {
    public static List<Integer> uniqueSorted(int[] values) {
        // TODO: 去重并按升序返回；null 数组返回空列表
        return new ArrayList<>();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;

public class Lesson {
    public static List<Integer> uniqueSorted(int[] values) {
        List<Integer> result = new ArrayList<>();
        if (values == null) return result;
        TreeSet<Integer> unique = new TreeSet<>();
        for (int value : values) unique.add(value);
        result.addAll(unique);
        return result;
    }
}
`,
        tips: ['TreeSet 自动去重并按自然顺序排序。', '返回 List 便于前端或测试按顺序断言。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void removesDuplicatesAndSorts() {
        assertEquals(List.of(1, 2, 5), Lesson.uniqueSorted(new int[] { 5, 2, 2, 1 }));
    }

    @Test
    void nullArrayIsEmpty() {
        assertEquals(List.of(), Lesson.uniqueSorted(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNegativeAndEmpty() {
        assertEquals(List.of(-3, 0, 4), Lesson.uniqueSorted(new int[] { 0, -3, 4, 0 }));
        assertEquals(List.of(), Lesson.uniqueSorted(new int[] {}));
    }
}
`,
      },
      {
        key: 'generics',
        title: '泛型方法',
        description: '实现泛型 firstOrNull，理解类型参数与空列表返回值。',
        code: `import java.util.List;

public class Lesson {
    public static <T> T firstOrNull(List<T> values) {
        // TODO: 列表为空或 null 时返回 null，否则返回第一个元素
        return null;
    }
}
`,
        solution: `import java.util.List;

public class Lesson {
    public static <T> T firstOrNull(List<T> values) {
        if (values == null || values.isEmpty()) return null;
        return values.get(0);
    }
}
`,
        tips: ['<T> 声明类型参数，调用时由编译器推断。', '泛型方法不需要强制类型转换。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

public class LessonTest {
    @Test
    void returnsFirstString() {
        assertEquals("Ada", Lesson.firstOrNull(List.of("Ada", "Lin")));
    }

    @Test
    void emptyListReturnsNull() {
        assertNull(Lesson.firstOrNull(List.of()));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

public class LessonHiddenTest {
    @Test
    void worksWithIntegersAndNullList() {
        assertEquals(7, Lesson.firstOrNull(List.of(7, 8)));
        assertNull(Lesson.firstOrNull(null));
    }
}
`,
      },
      {
        key: 'group-by-length',
        title: 'Map 分组',
        description: '按单词长度分组，练习 computeIfAbsent 与 TreeMap 的稳定顺序。',
        code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Lesson {
    public static Map<Integer, List<String>> groupByLength(List<String> words) {
        // TODO: 忽略 null/空白，按 trim 后的长度分组，保持字典序
        return new TreeMap<>();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Lesson {
    public static Map<Integer, List<String>> groupByLength(List<String> words) {
        Map<Integer, List<String>> groups = new TreeMap<>();
        if (words == null) return groups;
        for (String word : words) {
            if (word == null || word.isBlank()) continue;
            String cleaned = word.trim();
            groups.computeIfAbsent(cleaned.length(), key -> new ArrayList<>()).add(cleaned);
        }
        return groups;
    }
}
`,
        tips: ['computeIfAbsent 可以在 key 不存在时创建列表。', 'TreeMap 让输出按长度升序，测试更稳定。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void groupsWordsByLength() {
        Map<Integer, List<String>> result = Lesson.groupByLength(Arrays.asList("a", "bb", "cc", ""));
        assertEquals(List.of("a"), result.get(1));
        assertEquals(List.of("bb", "cc"), result.get(2));
        assertEquals(2, result.size());
    }

    @Test
    void nullListIsEmpty() {
        assertEquals(Map.of(), Lesson.groupByLength(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void ignoresBlankAndTrimsKeys() {
        Map<Integer, List<String>> result = Lesson.groupByLength(Arrays.asList("  x ", null, " ", "yy"));
        assertEquals(List.of("x"), result.get(1));
        assertEquals(List.of("yy"), result.get(2));
    }
}
`,
      },
    ],
  },
  {
    key: 'java-oop',
    title: '面向对象进阶',
    description: '用继承、接口、多态、record 与 enum 组织可扩展的对象模型，先运行示例观察行为，再用测试验证扩展点。',
    lessons: [
      {
        key: 'inheritance',
        title: '继承与抽象类',
        description: '让 Circle、Rectangle 继承 Shape，并通过抽象方法计算面积。',
        code: `import java.util.List;

public class Lesson {
    public static abstract class Shape {
        public abstract double area();
    }

    public static class Circle extends Shape {
        private final double radius;

        public Circle(double radius) {
            // TODO: 保存半径
            this.radius = 0;
        }

        @Override
        public double area() {
            // TODO: π * r * r
            return 0;
        }
    }

    public static class Rectangle extends Shape {
        private final double width;
        private final double height;

        public Rectangle(double width, double height) {
            // TODO: 保存宽高
            this.width = 0;
            this.height = 0;
        }

        @Override
        public double area() {
            // TODO: 宽 * 高
            return 0;
        }
    }

    public static double totalArea(List<Shape> shapes) {
        // TODO: 累加所有图形面积；null 列表或 null 元素跳过
        return 0;
    }
}
`,
        solution: `import java.util.List;

public class Lesson {
    public static abstract class Shape {
        public abstract double area();
    }

    public static class Circle extends Shape {
        private final double radius;

        public Circle(double radius) {
            this.radius = radius;
        }

        @Override
        public double area() {
            return Math.PI * radius * radius;
        }
    }

    public static class Rectangle extends Shape {
        private final double width;
        private final double height;

        public Rectangle(double width, double height) {
            this.width = width;
            this.height = height;
        }

        @Override
        public double area() {
            return width * height;
        }
    }

    public static double totalArea(List<Shape> shapes) {
        double total = 0;
        if (shapes == null) return total;
        for (Shape shape : shapes) {
            if (shape != null) total += shape.area();
        }
        return total;
    }
}
`,
        tips: ['抽象方法没有方法体，子类必须实现。', 'totalArea 只依赖 Shape.area()，不需要判断具体子类。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void calculatesCircleArea() {
        assertEquals(Math.PI * 4, new Lesson.Circle(2).area(), 0.001);
    }

    @Test
    void calculatesRectangleAndTotal() {
        assertEquals(6.0, new Lesson.Rectangle(2, 3).area(), 0.001);
        assertEquals(Math.PI + 6.0,
            Lesson.totalArea(Arrays.asList(new Lesson.Circle(1), new Lesson.Rectangle(2, 3))),
            0.001);
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNullListAndElement() {
        assertEquals(0.0, Lesson.totalArea(null), 0.001);
        assertEquals(Math.PI, Lesson.totalArea(Arrays.asList(new Lesson.Circle(1), null)), 0.001);
    }
}
`,
      },
      {
        key: 'interface',
        title: '接口与折扣',
        description: '用 Discount 接口统一折扣策略，并让 lambda 与实现类都能接入。',
        code: `public class Lesson {
    public interface Discount {
        double apply(double price);
    }

    public static class PercentageDiscount implements Discount {
        private final double percent;

        public PercentageDiscount(double percent) {
            // TODO: 保存折扣百分比
            this.percent = 0;
        }

        @Override
        public double apply(double price) {
            // TODO: 返回打折后的价格
            return 0;
        }
    }

    public static double finalPrice(double price, Discount discount) {
        // TODO: discount 为 null 时返回原价；结果保留两位小数
        return 0;
    }
}
`,
        solution: `public class Lesson {
    public interface Discount {
        double apply(double price);
    }

    public static class PercentageDiscount implements Discount {
        private final double percent;

        public PercentageDiscount(double percent) {
            this.percent = percent;
        }

        @Override
        public double apply(double price) {
            return price * (1 - percent / 100);
        }
    }

    public static double finalPrice(double price, Discount discount) {
        double result = discount == null ? price : discount.apply(price);
        return Math.round(result * 100.0) / 100.0;
    }
}
`,
        tips: ['接口只描述能力，不关心具体实现。', '金额结果用四舍五入保留两位，避免浮点尾差。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void appliesPercentageDiscount() {
        assertEquals(80.0, Lesson.finalPrice(100, new Lesson.PercentageDiscount(20)), 0.001);
    }

    @Test
    void acceptsLambda() {
        assertEquals(90.0, Lesson.finalPrice(100, price -> price - 10), 0.001);
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void nullDiscountKeepsPriceAndRounds() {
        assertEquals(50.0, Lesson.finalPrice(50, null), 0.001);
        assertEquals(179.99, Lesson.finalPrice(199.99, new Lesson.PercentageDiscount(10)), 0.001);
    }
}
`,
      },
      {
        key: 'polymorphism',
        title: '多态与接口列表',
        description: '用 Animal 接口统一 Dog、Cat，体会同一调用在不同对象上的不同行为。',
        code: `import java.util.List;

public class Lesson {
    public interface Animal {
        String speak();
    }

    public static class Dog implements Animal {
        @Override
        public String speak() {
            // TODO: 返回 "Woof"
            return "";
        }
    }

    public static class Cat implements Animal {
        @Override
        public String speak() {
            // TODO: 返回 "Meow"
            return "";
        }
    }

    public static String chorus(List<Animal> animals) {
        // TODO: 用空格连接叫声；null 列表或 null 元素跳过
        return "";
    }
}
`,
        solution: `import java.util.List;

public class Lesson {
    public interface Animal {
        String speak();
    }

    public static class Dog implements Animal {
        @Override
        public String speak() {
            return "Woof";
        }
    }

    public static class Cat implements Animal {
        @Override
        public String speak() {
            return "Meow";
        }
    }

    public static String chorus(List<Animal> animals) {
        if (animals == null || animals.isEmpty()) return "";
        StringBuilder result = new StringBuilder();
        for (Animal animal : animals) {
            if (animal == null) continue;
            if (result.length() > 0) result.append(' ');
            result.append(animal.speak());
        }
        return result.toString();
    }
}
`,
        tips: ['父接口引用可以指向任意实现类。', 'StringBuilder 适合在循环中拼接字符串。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void joinsDifferentAnimals() {
        assertEquals("Woof Meow", Lesson.chorus(Arrays.asList(new Lesson.Dog(), new Lesson.Cat())));
    }

    @Test
    void nullListIsEmpty() {
        assertEquals("", Lesson.chorus(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void skipsNullAnimals() {
        assertEquals("Meow Woof", Lesson.chorus(Arrays.asList(new Lesson.Cat(), null, new Lesson.Dog())));
    }
}
`,
      },
      {
        key: 'records-enums',
        title: 'Record 与 Enum',
        description: '用 record 表达不可变区间，用 enum 表达有限方向与转向规则。',
        code: `public class Lesson {
    public record Range(int start, int end) {
        public Range {
            if (start > end) throw new IllegalArgumentException("start must be <= end");
        }

        public int length() {
            // TODO: end - start
            return 0;
        }

        public boolean contains(int value) {
            // TODO: 判断 value 是否在闭区间内
            return false;
        }
    }

    public enum Direction {
        NORTH, EAST, SOUTH, WEST;

        public Direction turnRight() {
            // TODO: 顺时针转 90 度
            return null;
        }
    }
}
`,
        solution: `public class Lesson {
    public record Range(int start, int end) {
        public Range {
            if (start > end) throw new IllegalArgumentException("start must be <= end");
        }

        public int length() {
            return end - start;
        }

        public boolean contains(int value) {
            return value >= start && value <= end;
        }
    }

    public enum Direction {
        NORTH, EAST, SOUTH, WEST;

        public Direction turnRight() {
            return switch (this) {
                case NORTH -> EAST;
                case EAST -> SOUTH;
                case SOUTH -> WEST;
                case WEST -> NORTH;
            };
        }
    }
}
`,
        tips: ['record 自动生成构造器、getter、equals 与 hashCode。', 'enum 的 switch 覆盖所有常量时不需要 default。'],
        grader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @Test
    void rangeLengthAndContains() {
        Lesson.Range range = new Lesson.Range(2, 5);
        assertEquals(3, range.length());
        assertTrue(range.contains(2));
        assertTrue(range.contains(5));
        assertFalse(range.contains(6));
    }

    @Test
    void invalidRangeThrows() {
        assertThrows(IllegalArgumentException.class, () -> new Lesson.Range(5, 2));
    }

    @Test
    void turnsRight() {
        assertEquals(Lesson.Direction.EAST, Lesson.Direction.NORTH.turnRight());
        assertEquals(Lesson.Direction.NORTH, Lesson.Direction.WEST.turnRight());
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonHiddenTest {
    @Test
    void zeroLengthRangeAndFullTurnCycle() {
        assertTrue(new Lesson.Range(3, 3).contains(3));
        assertEquals(Lesson.Direction.SOUTH, Lesson.Direction.EAST.turnRight());
        assertEquals(Lesson.Direction.WEST, Lesson.Direction.SOUTH.turnRight());
    }
}
`,
      },
    ],
  },
  {
    key: 'java-functional',
    title: '函数式与常用类',
    description: '用 lambda、Stream、Optional 与 java.time 写出更简洁的 Java 21 代码，先运行示例看输出，再用测试覆盖边界。',
    lessons: [
      {
        key: 'lambda',
        title: 'Lambda 与函数式接口',
        description: '定义 StringRule，让 lambda、方法引用都成为可替换的字符串规则。',
        code: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    @FunctionalInterface
    public interface StringRule {
        String apply(String value);
    }

    public static List<String> transform(List<String> values, StringRule rule) {
        // TODO: null 列表或 null rule 返回空列表；null 元素跳过
        return new ArrayList<>();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    @FunctionalInterface
    public interface StringRule {
        String apply(String value);
    }

    public static List<String> transform(List<String> values, StringRule rule) {
        List<String> result = new ArrayList<>();
        if (values == null || rule == null) return result;
        for (String value : values) {
            if (value != null) result.add(rule.apply(value));
        }
        return result;
    }
}
`,
        tips: ['@FunctionalInterface 保证接口只有一个抽象方法。', '方法引用 String::trim 等价于 value -> value.trim()。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void appliesMethodReference() {
        assertEquals(List.of("a", "b"), Lesson.transform(Arrays.asList(" a ", "b"), String::trim));
    }

    @Test
    void appliesLambda() {
        assertEquals(List.of("A", "B"), Lesson.transform(List.of("a", "b"), value -> value.toUpperCase()));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNullRuleListAndElement() {
        assertEquals(List.of(), Lesson.transform(List.of("a"), null));
        assertEquals(List.of(), Lesson.transform(null, value -> value));
        assertEquals(List.of("x"), Lesson.transform(Arrays.asList("x", null), value -> value));
    }
}
`,
      },
      {
        key: 'stream-filter',
        title: 'Stream 过滤与排序',
        description: '用 Stream 的 filter、map、distinct、sorted 处理名字列表。',
        code: `import java.util.List;

public class Lesson {
    public static List<String> longNames(List<String> names, int minLength) {
        // TODO: 忽略 null/空白，trim 后长度 >= minLength，去重并按字典序排序
        return List.of();
    }
}
`,
        solution: `import java.util.List;

public class Lesson {
    public static List<String> longNames(List<String> names, int minLength) {
        if (names == null) return List.of();
        return names.stream()
            .filter(name -> name != null)
            .map(String::trim)
            .filter(name -> !name.isEmpty() && name.length() >= minLength)
            .distinct()
            .sorted()
            .toList();
    }
}
`,
        tips: ['Stream 的每一步都返回新流，不会修改原列表。', 'toList() 返回不可变列表，适合只读结果。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void filtersSortsAndDeduplicates() {
        assertEquals(List.of("Ada", "Al", "Bo"),
            Lesson.longNames(Arrays.asList("Bo", "Ada", "Al", "Ada"), 2));
    }

    @Test
    void nullListIsEmpty() {
        assertEquals(List.of(), Lesson.longNames(null, 2));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void trimsAndSkipsBlank() {
        assertEquals(List.of("Lin", "Zoe"),
            Lesson.longNames(Arrays.asList(" Lin ", "  ", null, "Zoe", "Lin"), 3));
    }
}
`,
      },
      {
        key: 'stream-map',
        title: 'Stream 映射与解析',
        description: '把字符串流映射为整数，跳过空白和非法数字。',
        code: `import java.util.List;
import java.util.Objects;

public class Lesson {
    public static List<Integer> parseNumbers(List<String> raw) {
        // TODO: null 列表返回空；忽略 null/空白/非法数字，保留顺序
        return List.of();
    }

    private static Integer parseOrNull(String value) {
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException error) {
            return null;
        }
    }
}
`,
        solution: `import java.util.List;
import java.util.Objects;

public class Lesson {
    public static List<Integer> parseNumbers(List<String> raw) {
        if (raw == null) return List.of();
        return raw.stream()
            .filter(value -> value != null && !value.isBlank())
            .map(Lesson::parseOrNull)
            .filter(Objects::nonNull)
            .toList();
    }

    private static Integer parseOrNull(String value) {
        try {
            return Integer.parseInt(value.trim());
        } catch (NumberFormatException error) {
            return null;
        }
    }
}
`,
        tips: ['map 负责转换，filter 负责剔除失败结果。', 'Objects::nonNull 是 Predicate 的方法引用。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void parsesValidNumbers() {
        assertEquals(List.of(42, -7, 3),
            Lesson.parseNumbers(Arrays.asList("42", " ", "x", "-7", "3")));
    }

    @Test
    void nullListIsEmpty() {
        assertEquals(List.of(), Lesson.parseNumbers(null));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void trimsAndHandlesPlusSign() {
        assertEquals(List.of(5, 8),
            Lesson.parseNumbers(Arrays.asList(" +5 ", "8", "9.5", null)));
    }
}
`,
      },
      {
        key: 'optional',
        title: 'Optional 与查找',
        description: '用 Optional 表达“可能找不到”，避免把 null 当成正常返回值。',
        code: `import java.util.List;
import java.util.Optional;

public class Lesson {
    public static class User {
        private final String name;
        private final String email;

        public User(String name, String email) {
            this.name = name;
            this.email = email;
        }

        public String getName() {
            return name;
        }

        public String getEmail() {
            return email;
        }
    }

    public static Optional<User> findByEmail(List<User> users, String email) {
        // TODO: 忽略 null/空白；邮箱 trim 后忽略大小写匹配；找不到返回 Optional.empty()
        return Optional.empty();
    }
}
`,
        solution: `import java.util.List;
import java.util.Optional;

public class Lesson {
    public static class User {
        private final String name;
        private final String email;

        public User(String name, String email) {
            this.name = name;
            this.email = email;
        }

        public String getName() {
            return name;
        }

        public String getEmail() {
            return email;
        }
    }

    public static Optional<User> findByEmail(List<User> users, String email) {
        if (users == null || email == null || email.isBlank()) return Optional.empty();
        String target = email.trim();
        for (User user : users) {
            if (user != null && user.getEmail() != null
                && user.getEmail().trim().equalsIgnoreCase(target)) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }
}
`,
        tips: ['Optional.empty() 表示没有结果，而不是返回 null。', 'Optional.of 只能用于确定非 null 的值。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @Test
    void findsEmailIgnoringCase() {
        Lesson.User user = new Lesson.User("Ada", "ada@example.com");
        Optional<Lesson.User> found = Lesson.findByEmail(List.of(user), " ADA@example.com ");
        assertTrue(found.isPresent());
        assertEquals("Ada", found.get().getName());
    }

    @Test
    void missingReturnsEmpty() {
        assertTrue(Lesson.findByEmail(List.of(new Lesson.User("Lin", "lin@example.com")), "x@example.com").isEmpty());
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonHiddenTest {
    @Test
    void handlesNullAndBlank() {
        assertTrue(Lesson.findByEmail(null, "a@example.com").isEmpty());
        assertTrue(Lesson.findByEmail(List.of(), "  ").isEmpty());
    }
}
`,
      },
      {
        key: 'date-time',
        title: 'java.time 日期计算',
        description: '用 LocalDate 与 ChronoUnit 计算天数差，并格式化 ISO 日期。',
        code: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class Lesson {
    public static long daysBetween(LocalDate start, LocalDate end) {
        // TODO: 任一为 null 返回 0；否则返回 end - start 的天数
        return 0;
    }

    public static String formatIso(LocalDate date) {
        // TODO: null 返回空字符串；否则输出 yyyy-MM-dd
        return "";
    }
}
`,
        solution: `import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class Lesson {
    public static long daysBetween(LocalDate start, LocalDate end) {
        if (start == null || end == null) return 0;
        return ChronoUnit.DAYS.between(start, end);
    }

    public static String formatIso(LocalDate date) {
        if (date == null) return "";
        return DateTimeFormatter.ISO_LOCAL_DATE.format(date);
    }
}
`,
        tips: ['ChronoUnit.DAYS.between 会保留正负方向。', 'ISO_LOCAL_DATE 的输出就是 yyyy-MM-dd。'],
        grader: `import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    @Test
    void countsDaysAcrossLeapYear() {
        assertEquals(2, Lesson.daysBetween(LocalDate.of(2024, 2, 28), LocalDate.of(2024, 3, 1)));
    }

    @Test
    void formatsIsoDate() {
        assertEquals("2026-12-05", Lesson.formatIso(LocalDate.of(2026, 12, 5)));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void handlesNullAndNegativeDifference() {
        assertEquals(0, Lesson.daysBetween(null, LocalDate.of(2026, 1, 1)));
        assertEquals(-1, Lesson.daysBetween(LocalDate.of(2026, 1, 2), LocalDate.of(2026, 1, 1)));
        assertEquals("", Lesson.formatIso(null));
    }
}
`,
      },
    ],
  },
  {
    key: 'java-junit-advanced',
    title: 'JUnit 5 进阶',
    description: '用生命周期、嵌套测试、Mockito 与 assertAll 组织更接近真实项目的测试，先运行示例观察行为，再写测试。',
    lessons: [
      {
        key: 'lifecycle',
        title: '生命周期与测试隔离',
        description: '实现 Counter，用 @BeforeEach / @AfterEach 保证每个测试都从干净状态开始。',
        code: `public class Lesson {
    public static class Counter {
        private int value;

        public void increment() {
            // TODO: value 加 1
        }

        public int value() {
            return value;
        }

        public void reset() {
            // TODO: value 归零
        }
    }
}
`,
        solution: `public class Lesson {
    public static class Counter {
        private int value;

        public void increment() {
            value += 1;
        }

        public int value() {
            return value;
        }

        public void reset() {
            value = 0;
        }
    }
}
`,
        tips: ['@BeforeEach 适合创建每个测试独立的对象。', '@AfterEach 可以清理共享资源或验证收尾行为。'],
        grader: `import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonTest {
    private Lesson.Counter counter;

    @BeforeEach
    void setUp() {
        counter = new Lesson.Counter();
    }

    @AfterEach
    void tearDown() {
        counter.reset();
        assertEquals(0, counter.value());
    }

    @Test
    void startsAtZero() {
        assertEquals(0, counter.value());
    }

    @Test
    void increments() {
        counter.increment();
        counter.increment();
        assertEquals(2, counter.value());
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

public class LessonHiddenTest {
    @Test
    void countersAreIndependent() {
        Lesson.Counter first = new Lesson.Counter();
        Lesson.Counter second = new Lesson.Counter();
        first.increment();
        assertEquals(1, first.value());
        assertEquals(0, second.value());
    }

    @Test
    void resetClearsValue() {
        Lesson.Counter counter = new Lesson.Counter();
        counter.increment();
        counter.reset();
        assertEquals(0, counter.value());
    }
}
`,
      },
      {
        key: 'nested',
        title: '嵌套测试与栈',
        description: '实现 SimpleStack，用 @Nested 按“空栈 / 有元素”组织测试场景。',
        code: `import java.util.ArrayList;
import java.util.List;

public class SimpleStack {
    private final List<Integer> items = new ArrayList<>();

    public void push(int value) {
        // TODO: 入栈
    }

    public int pop() {
        // TODO: 弹出栈顶；空栈抛 IllegalStateException("empty")
        return 0;
    }

    public int peek() {
        // TODO: 查看栈顶但不删除；空栈抛 IllegalStateException("empty")
        return 0;
    }

    public int size() {
        return items.size();
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;

public class SimpleStack {
    private final List<Integer> items = new ArrayList<>();

    public void push(int value) {
        items.add(value);
    }

    public int pop() {
        if (items.isEmpty()) throw new IllegalStateException("empty");
        return items.remove(items.size() - 1);
    }

    public int peek() {
        if (items.isEmpty()) throw new IllegalStateException("empty");
        return items.get(items.size() - 1);
    }

    public int size() {
        return items.size();
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }
}
`,
        entry: 'SimpleStack.java',
        tips: ['@Nested 适合按状态或场景分组，共享外层测试实例。', '栈是后进先出，pop 移除最后一个元素。'],
        grader: `import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @Nested
    class WhenEmpty {
        @Test
        void isEmpty() {
            assertTrue(new SimpleStack().isEmpty());
        }

        @Test
        void popThrows() {
            assertThrows(IllegalStateException.class, () -> new SimpleStack().pop());
        }
    }

    @Nested
    class AfterPushes {
        private final SimpleStack stack = new SimpleStack();

        {
            stack.push(1);
            stack.push(2);
        }

        @Test
        void popsLastInFirstOut() {
            assertEquals(2, stack.pop());
            assertEquals(1, stack.pop());
        }

        @Test
        void peekDoesNotRemove() {
            assertEquals(2, stack.peek());
            assertEquals(2, stack.size());
        }
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class LessonHiddenTest {
    @Test
    void peekOnEmptyThrows() {
        assertThrows(IllegalStateException.class, () -> new SimpleStack().peek());
    }

    @Test
    void pushAfterPopWorks() {
        SimpleStack stack = new SimpleStack();
        stack.push(1);
        assertEquals(1, stack.pop());
        stack.push(9);
        assertEquals(9, stack.peek());
        assertEquals(1, stack.size());
    }
}
`,
      },
      {
        key: 'mockito',
        title: 'Mockito 替身',
        description: '用 Mockito 替换 UserRepository，验证 UserService 的返回值和依赖调用。',
        code: `import java.util.Optional;

public class Lesson {
    public interface UserRepository {
        Optional<String> findName(String id);
    }

    public static class UserService {
        private final UserRepository repository;

        public UserService(UserRepository repository) {
            this.repository = repository;
        }

        public String displayName(String id) {
            // TODO: null/空白 id 返回 "unknown"；找不到返回 "unknown"；找到返回 "User: " + name
            return "unknown";
        }
    }
}
`,
        solution: `import java.util.Optional;

public class Lesson {
    public interface UserRepository {
        Optional<String> findName(String id);
    }

    public static class UserService {
        private final UserRepository repository;

        public UserService(UserRepository repository) {
            this.repository = repository;
        }

        public String displayName(String id) {
            if (repository == null || id == null || id.isBlank()) return "unknown";
            Optional<String> name = repository.findName(id);
            if (name == null || name.isEmpty()) return "unknown";
            return "User: " + name.get();
        }
    }
}
`,
        tips: ['Mockito 用 @Mock 创建替身，@InjectMocks 注入被测对象。', 'when(...).thenReturn(...) 固定依赖返回值，verify 检查调用行为。'],
        grader: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class LessonTest {
    @Mock
    Lesson.UserRepository repository;

    @InjectMocks
    Lesson.UserService service;

    @Test
    void displaysFoundName() {
        when(repository.findName("u1")).thenReturn(Optional.of("Ada"));
        assertEquals("User: Ada", service.displayName("u1"));
        verify(repository).findName("u1");
    }

    @Test
    void missingNameIsUnknown() {
        when(repository.findName("u2")).thenReturn(Optional.empty());
        assertEquals("unknown", service.displayName("u2"));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
public class LessonHiddenTest {
    @Mock
    Lesson.UserRepository repository;

    @InjectMocks
    Lesson.UserService service;

    @Test
    void blankIdDoesNotCallRepository() {
        assertEquals("unknown", service.displayName("  "));
        verifyNoInteractions(repository);
    }

    @Test
    void nullIdIsUnknown() {
        assertEquals("unknown", service.displayName(null));
    }
}
`,
      },
      {
        key: 'assert-all',
        title: 'AssertAll 聚合断言',
        description: '实现资料校验，用 assertAll 一次报告多个字段的错误，而不是在第一个失败处停下。',
        code: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    public static List<String> validate(String name, int age) {
        // TODO: name 为空 -> "name required"；age < 0 -> "age must be >= 0"；age > 150 -> "age too large"
        return new ArrayList<>();
    }
}
`,
        solution: `import java.util.ArrayList;
import java.util.List;

public class Lesson {
    public static List<String> validate(String name, int age) {
        List<String> errors = new ArrayList<>();
        if (name == null || name.isBlank()) errors.add("name required");
        if (age < 0) errors.add("age must be >= 0");
        if (age > 150) errors.add("age too large");
        return errors;
    }
}
`,
        tips: ['assertAll 会执行全部断言，最后一起报告失败项。', '校验函数返回错误列表，比抛第一个异常更容易展示表单错误。'],
        grader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonTest {
    @Test
    void reportsAllFieldErrors() {
        List<String> errors = Lesson.validate("", -1);
        assertAll(
            () -> assertTrue(errors.contains("name required")),
            () -> assertTrue(errors.contains("age must be >= 0"))
        );
    }

    @Test
    void validProfileHasNoErrors() {
        assertEquals(List.of(), Lesson.validate("Ada", 36));
    }
}
`,
        hiddenGrader: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class LessonHiddenTest {
    @Test
    void ageBoundariesAreValid() {
        assertEquals(List.of(), Lesson.validate("Ada", 0));
        assertEquals(List.of(), Lesson.validate("Ada", 150));
    }

    @Test
    void rejectsTooLargeAgeAndNullName() {
        List<String> errors = Lesson.validate(null, 151);
        assertTrue(errors.contains("name required"));
        assertTrue(errors.contains("age too large"));
    }
}
`,
      },
    ],
  },
  javaSpringChapter,
].map((chapter) => ({
  ...chapter,
  lessons: chapter.lessons.map((lesson) => ({
    ...lesson,
    preview: JAVA_PREVIEWS[lesson.key],
  })),
}));
