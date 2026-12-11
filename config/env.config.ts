import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

/**
 * Single source of truth for environment configuration.
 * Select an environment with TEST_ENV (defaults to "qa"); values are validated at startup,
 * so a missing or malformed variable fails fast with a clear message instead of a timeout later.
 */
const TEST_ENV = process.env.TEST_ENV ?? 'qa';

// Load a local override first (untracked), then the committed env file. Real env vars always win.
dotenv.config({ path: path.resolve(__dirname, 'env', `.env.${TEST_ENV}.local`), quiet: true });
dotenv.config({ path: path.resolve(__dirname, 'env', `.env.${TEST_ENV}`), quiet: true });

const envSchema = z.object({
  TEST_ENV: z.string(),
  UI_BASE_URL: z.string().url(),
  UI_PASSWORD: z.string().min(1),
  API_BASE_URL: z.string().url(),
  API_USERNAME: z.string().min(1),
  API_PASSWORD: z.string().min(1),
  API_SLA_MS: z.coerce.number().int().positive().default(5000),
});

const parsed = envSchema.safeParse({ ...process.env, TEST_ENV });

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`Invalid configuration for TEST_ENV="${TEST_ENV}":\n${issues}`);
}

export const env = parsed.data;
export type Env = typeof env;
