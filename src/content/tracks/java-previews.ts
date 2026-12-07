/**
 * Java 普通课时的独立运行示例。
 *
 * 每段 preview 都会生成默认包里的 `Preview` 类，由 `javac` 编译后执行 main。
 * 只放公开 API 的示例调用，不包含测试断言；Spring 课时不在这里提供预览。
 */
const preview = (body: string): string =>
  `public class Preview {
    public static void main(String[] args) {
${body
  .trim()
  .split('\n')
  .map((line) => `        ${line}`)
  .join('\n')}
    }
}
`;

export const JAVA_PREVIEWS: Record<string, string> = {
  hello: preview(`
System.out.println("greet(\\"Ada\\") = " + Lesson.greet("Ada"));
System.out.println("greet(\\"  Lin  \\") = " + Lesson.greet("  Lin  "));
System.out.println("greet(null) = " + Lesson.greet(null));
`),
  variables: preview(`
System.out.println("describeScore(90) = " + Lesson.describeScore(90));
System.out.println("describeScore(75) = " + Lesson.describeScore(75));
System.out.println("describeScore(59) = " + Lesson.describeScore(59));
`),
  conditionals: preview(`
System.out.println("maxOfThree(3, 9, 5) = " + Lesson.maxOfThree(3, 9, 5));
System.out.println("maxOfThree(-8, -1, -3) = " + Lesson.maxOfThree(-8, -1, -3));
`),
  loops: preview(`
System.out.println("sumTo(5) = " + Lesson.sumTo(5));
System.out.println("sumTo(0) = " + Lesson.sumTo(0));
`),
  arrays: preview(`
System.out.println("average([1, 2, 3, 6]) = " + Lesson.average(new int[] { 1, 2, 3, 6 }));
System.out.println("average([]) = " + Lesson.average(new int[] {}));
System.out.println("average(null) = " + Lesson.average(null));
`),
  methods: preview(`
System.out.println("isPrime(2) = " + Lesson.isPrime(2));
System.out.println("isPrime(13) = " + Lesson.isPrime(13));
System.out.println("isPrime(9) = " + Lesson.isPrime(9));
`),
  classes: preview(`
Lesson.User user = new Lesson.User("Ada", 36);
System.out.println("user.getName() = " + user.getName());
System.out.println("user.getAge() = " + user.getAge());
System.out.println("describeUser(user) = " + Lesson.describeUser(user));
`),
  exceptions: preview(`
System.out.println("parseIntOrZero(\\"42\\") = " + Lesson.parseIntOrZero("42"));
System.out.println("parseIntOrZero(\\"abc\\") = " + Lesson.parseIntOrZero("abc"));
System.out.println("parseIntOrZero(null) = " + Lesson.parseIntOrZero(null));
`),
  'first-test': preview(`
System.out.println("Calculator.add(2, 3) = " + Calculator.add(2, 3));
System.out.println("Calculator.add(-1, -3) = " + Calculator.add(-1, -3));
`),
  assertions: preview(`
System.out.println("classify(null) = " + Lesson.classify(null));
System.out.println("classify(0) = " + Lesson.classify(0));
System.out.println("classify(8) = " + Lesson.classify(8));
`),
  parameterized: preview(`
for (int value : new int[] { 2, 3, 4, 7 }) {
    System.out.println("isEven(" + value + ") = " + Lesson.isEven(value));
}
`),
  'exception-test': preview(`
System.out.println("requirePositive(3) = " + Lesson.requirePositive(3));
try {
    Lesson.requirePositive(0);
} catch (IllegalArgumentException error) {
    System.out.println("requirePositive(0) threw: " + error.getMessage());
}
`),
  list: preview(`
System.out.println("evens([1, 2, 3, 4]) = " + Lesson.evens(java.util.Arrays.asList(1, 2, 3, 4)));
System.out.println("evens(null) = " + Lesson.evens(null));
`),
  map: preview(`
System.out.println("wordCount([Java, java, JUnit]) = " + Lesson.wordCount(java.util.Arrays.asList("Java", "java", "JUnit")));
`),
  set: preview(`
System.out.println("uniqueSorted([5, 2, 2, 1]) = " + Lesson.uniqueSorted(new int[] { 5, 2, 2, 1 }));
System.out.println("uniqueSorted(null) = " + Lesson.uniqueSorted(null));
`),
  generics: preview(`
System.out.println("firstOrNull([Ada, Lin]) = " + Lesson.firstOrNull(java.util.List.of("Ada", "Lin")));
System.out.println("firstOrNull([]) = " + Lesson.firstOrNull(java.util.List.of()));
`),
  'group-by-length': preview(`
System.out.println("groupByLength([a, bb, cc, \\"\\"]) = " + Lesson.groupByLength(java.util.Arrays.asList("a", "bb", "cc", "")));
`),
  inheritance: preview(`
Lesson.Circle circle = new Lesson.Circle(2);
Lesson.Rectangle rectangle = new Lesson.Rectangle(2, 3);
System.out.println("circle.area() = " + circle.area());
System.out.println("rectangle.area() = " + rectangle.area());
System.out.println("totalArea(...) = " + Lesson.totalArea(java.util.Arrays.asList(circle, rectangle)));
`),
  interface: preview(`
System.out.println("finalPrice(100, 20%) = " + Lesson.finalPrice(100, new Lesson.PercentageDiscount(20)));
System.out.println("finalPrice(100, lambda) = " + Lesson.finalPrice(100, price -> price - 10));
`),
  polymorphism: preview(`
System.out.println("chorus([Dog, Cat]) = " + Lesson.chorus(java.util.Arrays.asList(new Lesson.Dog(), new Lesson.Cat())));
`),
  'records-enums': preview(`
Lesson.Range range = new Lesson.Range(2, 5);
System.out.println("range.length() = " + range.length());
System.out.println("range.contains(2) = " + range.contains(2));
System.out.println("range.contains(6) = " + range.contains(6));
System.out.println("NORTH.turnRight() = " + Lesson.Direction.NORTH.turnRight());
`),
  lambda: preview(`
System.out.println("transform(trim) = " + Lesson.transform(java.util.Arrays.asList(" a ", "b"), String::trim));
System.out.println("transform(upper) = " + Lesson.transform(java.util.List.of("a", "b"), value -> value.toUpperCase()));
`),
  'stream-filter': preview(`
System.out.println("longNames(...) = " + Lesson.longNames(java.util.Arrays.asList("Bo", "Ada", "Al", "Ada"), 2));
`),
  'stream-map': preview(`
System.out.println("parseNumbers(...) = " + Lesson.parseNumbers(java.util.Arrays.asList("42", " ", "x", "-7", "3")));
`),
  optional: preview(`
Lesson.User user = new Lesson.User("Ada", "ada@example.com");
System.out.println("findByEmail(...) = " + Lesson.findByEmail(java.util.List.of(user), " ADA@example.com ").map(Lesson.User::getName).orElse("not found"));
`),
  'date-time': preview(`
System.out.println("daysBetween(...) = " + Lesson.daysBetween(java.time.LocalDate.of(2024, 2, 28), java.time.LocalDate.of(2024, 3, 1)));
System.out.println("formatIso(...) = " + Lesson.formatIso(java.time.LocalDate.of(2026, 12, 5)));
`),
  lifecycle: preview(`
Lesson.Counter counter = new Lesson.Counter();
counter.increment();
counter.increment();
System.out.println("counter.value() = " + counter.value());
counter.reset();
System.out.println("after reset = " + counter.value());
`),
  nested: preview(`
SimpleStack stack = new SimpleStack();
stack.push(1);
stack.push(2);
System.out.println("stack.peek() = " + stack.peek());
System.out.println("stack.pop() = " + stack.pop());
System.out.println("stack.size() = " + stack.size());
`),
  mockito: preview(`
Lesson.UserService service = new Lesson.UserService(id -> java.util.Optional.of("Ada"));
System.out.println("service.displayName(\\"u1\\") = " + service.displayName("u1"));
`),
  'assert-all': preview(`
System.out.println("validate(\\"\\", -1) = " + Lesson.validate("", -1));
System.out.println("validate(\\"Ada\\", 36) = " + Lesson.validate("Ada", 36));
`),
};
