/**
 * Vitest 浏览器模式配置示例（项目已默认启用，见根目录 vitest.browser.config.ts）。
 *
 * 安装：
 *   pnpm add -D @vitest/browser @vitest/browser-playwright playwright
 *   pnpm exec playwright install chromium
 *
 * 运行：
 *   pnpm test:browser
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/browser/**/*.browser.test.tsx'],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: 'chromium', viewport: { width: 1280, height: 800 } }],
      // 视觉回归可在这里接 toHaveScreenshot；首次运行会生成基线
    },
  },
});
