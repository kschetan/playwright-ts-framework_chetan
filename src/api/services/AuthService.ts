import { ApiClient } from '@api/core/ApiClient';
import type { ApiResponse } from '@api/core/ApiResponse';
import type { AuthFailure, Credentials, TokenResponse } from '@api/schemas/auth.schema';

export class AuthService extends ApiClient {
  createToken(credentials: Credentials): Promise<ApiResponse<TokenResponse | AuthFailure>> {
    return this.send<TokenResponse | AuthFailure>('POST', '/auth', { data: credentials });
  }
}
