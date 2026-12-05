import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

/** 仅用于构建镜像时预热 Maven 依赖与插件，不会进入课时运行目录。 */
public class SeedTest {
    @Test
    void seed() {
        assertTrue(true);
    }
}
