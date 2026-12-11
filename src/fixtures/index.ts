import { mergeTests } from '@playwright/test';
import { test as apiTest } from './api.fixtures';
import { test as uiTest } from './ui.fixtures';

/** The single import for every spec: `import { test, expect } from '@fixtures';` */
export const test = mergeTests(uiTest, apiTest);
export { expect } from '@utils/custom-matchers';
