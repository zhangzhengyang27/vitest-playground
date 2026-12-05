import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';

/**
 * 真实浏览器测试配置（Playwright + Chromium）。
 * 运行：pnpm test:browser
 * 与 pnpm test（happy-dom 单元测试）分开，避免默认安装/启动浏览器影响日常速度。
 */
export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/browser/**/*.browser.test.tsx'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium', viewport: { width: 1280, height: 800 } }],
    },
  },
});
