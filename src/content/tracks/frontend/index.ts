import type { Chapter } from '../../../pages/vitest-learn/types';
import { htmlChapter } from './html.ts';
import { cssChapter } from './css.ts';
import { javascriptChapter } from './javascript.ts';
import { javascriptAdvancedChapter } from './javascript-advanced.ts';
import { typescriptChapter } from './typescript.ts';
import { browserChapter } from './browser.ts';
import { reactChapter } from './react.ts';
import { engineeringChapter } from './engineering.ts';
import { reactAdvancedChapter } from './react-advanced.ts';
import { nextjsChapter } from './nextjs.ts';
import { stateManagementChapter } from './state-management.ts';
import { performanceChapter } from './performance.ts';
import { frontendApplicationChapters } from './application.ts';

/** 前端开发基础：先补齐语言、浏览器、框架与工程化，再接现有测试专项。 */
export const frontendFoundationChapters: Chapter[] = [
  htmlChapter,
  cssChapter,
  javascriptChapter,
  javascriptAdvancedChapter,
  typescriptChapter,
  browserChapter,
  reactChapter,
  engineeringChapter,
  reactAdvancedChapter,
  nextjsChapter,
  stateManagementChapter,
  performanceChapter,
  ...frontendApplicationChapters,
];
