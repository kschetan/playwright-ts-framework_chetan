import type { APIRequestContext } from '@playwright/test';
import { ApiClient } from '@api/core/ApiClient';
import type { ApiResponse } from '@api/core/ApiResponse';
import type { Booking, BookingIdList, CreatedBooking } from '@api/schemas/booking.schema';
import type { Credentials } from '@api/schemas/auth.schema';
import { logger } from '@utils/logger';

/** How a write request authenticates. Restful-Booker accepts a token cookie or Basic auth. */
export type AuthMode = 'token' | 'basic' | 'none';

export interface BookingFilters {
  firstname?: string;
  lastname?: string;
  checkin?: string;
  checkout?: string;
}

export class BookingService extends ApiClient {
  /** Ids created through this service instance; deleted automatically in fixture teardown. */
  private readonly createdIds = new Set<number>();

  constructor(
    request: APIRequestContext,
    private readonly token: string,
    private readonly credentials: Credentials,
  ) {
    super(request);
  }

  private authHeaders(mode: AuthMode): Record<string, string> {
    switch (mode) {
      case 'token':
        return { Cookie: `token=${this.token}` };
      case 'basic': {
        const encoded = Buffer.from(`${this.credentials.username}:${this.credentials.password}`).toString('base64');
        return { Authorization: `Basic ${encoded}` };
      }
      case 'none':
        return {};
    }
  }

  getAll(filters?: BookingFilters): Promise<ApiResponse<BookingIdList>> {
    const params = filters
      ? (Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined)) as Record<string, string>)
      : undefined;
    return this.send<BookingIdList>('GET', '/booking', { params });
  }

  getById(id: number): Promise<ApiResponse<Booking>> {
    return this.send<Booking>('GET', `/booking/${id}`);
  }

  /** Accepts a partial payload so negative tests can send invalid bodies through the same service. */
  async create(payload: Partial<Booking>): Promise<ApiResponse<CreatedBooking>> {
    const response = await this.send<CreatedBooking>('POST', '/booking', { data: payload });
    if (response.ok) this.createdIds.add(response.json().bookingid);
    return response;
  }

  update(id: number, payload: Booking, auth: AuthMode = 'token'): Promise<ApiResponse<Booking>> {
    return this.send<Booking>('PUT', `/booking/${id}`, { data: payload, headers: this.authHeaders(auth) });
  }

  partialUpdate(id: number, payload: Partial<Booking>, auth: AuthMode = 'token'): Promise<ApiResponse<Booking>> {
    return this.send<Booking>('PATCH', `/booking/${id}`, { data: payload, headers: this.authHeaders(auth) });
  }

  async delete(id: number, auth: AuthMode = 'token'): Promise<ApiResponse<string>> {
    const response = await this.send<string>('DELETE', `/booking/${id}`, { headers: this.authHeaders(auth) });
    if (response.ok) this.createdIds.delete(id);
    return response;
  }

  /** Removes anything this test created and did not delete itself. Never fails the test. */
  async cleanup(): Promise<void> {
    for (const id of this.createdIds) {
      try {
        await this.request.delete(`/booking/${id}`, { headers: this.authHeaders('token') });
      } catch (error) {
        logger.warn(`Cleanup failed for booking ${id}`, String(error));
      }
    }
    this.createdIds.clear();
  }
}
