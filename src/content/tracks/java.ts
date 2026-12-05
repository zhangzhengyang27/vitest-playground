import type { Chapter } from '../../pages/vitest-learn/types';

/**
 * Java 全栈轨道首批 12 节：Java 21 基础 + JUnit 5 测试。
 *
 * 所有课时都是 TDD 模式：用户编辑入口类，grader 是可见 JUnit 测试，
 * hiddenGrader 只在服务端注入。运行器使用 Maven + Surefire。
 */
export const javaChapters: Chapter[] = [
  {
    key: 'java-basics',
    title: 'Java 基础',
    description: '从类、方法、条件、循环到数组与异常，用 JUnit 5 验证每一步。',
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
    description: '用真实 JUnit 5 写断言、参数化测试和异常测试，建立测试先行的习惯。',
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
];
