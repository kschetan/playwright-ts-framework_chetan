import type { APIResponse } from '@playwright/test';

/**
 * Wraps Playwright's APIResponse with the body already read, so tests can access
 * status, headers, typed JSON and timing synchronously and as many times as needed.
 */
export class ApiResponse<T = unknown> {
  constructor(
    private readonly raw: APIResponse,
    private readonly bodyText: string,
    readonly durationMs: number,
  ) {}

  get status(): number {
    return this.raw.status();
  }

  get ok(): boolean {
    return this.raw.ok();
  }

  get url(): string {
    return this.raw.url();
  }

  get headers(): Record<string, string> {
    return this.raw.headers();
  }

  text(): string {
    return this.bodyText;
  }

  json<R = T>(): R {
    try {
      return JSON.parse(this.bodyText) as R;
    } catch {
      throw new Error(`Response from ${this.url} (status ${this.status}) is not JSON:\n${this.bodyText}`);
    }
  }
}
