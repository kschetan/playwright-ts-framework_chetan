import { expect as baseExpect } from '@playwright/test';
import type { z } from 'zod';
import type { ApiResponse } from '@api/core/ApiResponse';

/**
 * Domain-specific matchers with failure messages that explain themselves.
 * Usage: expect(body).toMatchSchema(bookingSchema); expect(response).toHaveStatus(200);
 */
export const expect = baseExpect.extend({
  toMatchSchema(received: unknown, schema: z.ZodType) {
    const result = schema.safeParse(received);
    const issues = result.success ? '' : result.error.issues.map((i) => `  - ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n');
    return {
      name: 'toMatchSchema',
      pass: result.success,
      message: () =>
        result.success
          ? 'Expected value NOT to match the schema, but it did.'
          : `Schema validation failed:\n${issues}\n\nReceived:\n${JSON.stringify(received, null, 2)}`,
    };
  },

  toHaveStatus(received: ApiResponse, expected: number) {
    const pass = received.status === expected;
    return {
      name: 'toHaveStatus',
      pass,
      expected,
      actual: received.status,
      message: () =>
        `Expected ${received.url} to ${pass ? 'NOT ' : ''}return status ${expected}, got ${received.status}.\nBody:\n${received.text()}`,
    };
  },

  toRespondWithin(received: ApiResponse, maxMs: number) {
    const pass = received.durationMs <= maxMs;
    return {
      name: 'toRespondWithin',
      pass,
      expected: maxMs,
      actual: received.durationMs,
      message: () => `Expected ${received.url} to respond within ${maxMs}ms, took ${received.durationMs}ms.`,
    };
  },
});
