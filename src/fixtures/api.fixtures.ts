import { test as base } from '@playwright/test';
import { env } from '@config/env.config';
import type { Credentials } from '@api/schemas/auth.schema';
import type { CreatedBooking } from '@api/schemas/booking.schema';
import { AuthService } from '@api/services/AuthService';
import { BookingService } from '@api/services/BookingService';
import { HealthService } from '@api/services/HealthService';
import { BookingFactory } from '@data/factories/booking.factory';

type ApiWorkerFixtures = {
  apiCredentials: Credentials;
  authToken: string;
};

type ApiFixtures = {
  healthService: HealthService;
  authService: AuthService;
  bookingService: BookingService;
  createdBooking: CreatedBooking;
};

export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({
  apiCredentials: [async ({}, use) => use({ username: env.API_USERNAME, password: env.API_PASSWORD }), { scope: 'worker' }],

  /** One token per worker: fetched once, shared by every test that worker runs. */
  authToken: [
    async ({ playwright, apiCredentials }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.API_BASE_URL });
      const response = await context.post('/auth', { data: apiCredentials });
      const body = (await response.json()) as { token?: string };
      if (!body.token) throw new Error(`Could not obtain API token: ${JSON.stringify(body)}`);
      await use(body.token);
      await context.dispose();
    },
    { scope: 'worker' },
  ],

  healthService: async ({ request }, use) => use(new HealthService(request)),
  authService: async ({ request }, use) => use(new AuthService(request)),

  /** Anything created through this service is deleted after the test, even if the test fails. */
  bookingService: async ({ request, authToken, apiCredentials }, use) => {
    const service = new BookingService(request, authToken, apiCredentials);
    await use(service);
    await service.cleanup();
  },

  /** A ready-made booking for tests that read or modify existing data. */
  createdBooking: async ({ bookingService }, use) => {
    const response = await bookingService.create(BookingFactory.build());
    if (!response.ok) throw new Error(`Booking setup failed with ${response.status}: ${response.text()}`);
    await use(response.json());
  },
});
