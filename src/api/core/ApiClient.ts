import { test, type APIRequestContext } from '@playwright/test';
import { logger } from '@utils/logger';
import { ApiResponse } from './ApiResponse';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  data?: unknown;
  params?: Record<string, string | number | boolean>;
  headers?: Record<string, string>;
}

function tryParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Base class for every API service. Handles timing, logging, readable report steps
 * and attaching the full request/response to the HTML report for debugging.
 * Services never build raw HTTP calls themselves; tests never see URLs or headers.
 */
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async send<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return test.step(
      `${method} ${path}`,
      async () => {
        const start = Date.now();
        const response = await this.request.fetch(path, {
          method,
          data: options.data,
          params: options.params,
          headers: options.headers,
        });
        const durationMs = Date.now() - start;
        const bodyText = await response.text();

        logger.debug(`${method} ${response.url()} -> ${response.status()} (${durationMs}ms)`);

        await test.info().attach(`${method} ${path} -> ${response.status()}`, {
          contentType: 'application/json',
          body: JSON.stringify(
            {
              request: { method, url: response.url(), params: options.params, headers: options.headers, body: options.data },
              response: { status: response.status(), durationMs, headers: response.headers(), body: tryParse(bodyText) },
            },
            null,
            2,
          ),
        });

        return new ApiResponse<T>(response, bodyText, durationMs);
      },
      { box: true },
    );
  }
}
