import { ApiClient } from '@api/core/ApiClient';
import type { ApiResponse } from '@api/core/ApiResponse';

export class HealthService extends ApiClient {
  ping(): Promise<ApiResponse<string>> {
    return this.send<string>('GET', '/ping');
  }
}
