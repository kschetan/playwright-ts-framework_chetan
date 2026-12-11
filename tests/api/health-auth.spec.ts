import { test, expect } from '@fixtures';
import { authFailureSchema, tokenSchema } from '@api/schemas/auth.schema';
import { TAGS } from '@constants/tags';

test.describe('Health and authentication', { tag: [TAGS.api] }, () => {
  test('health check endpoint is up', { tag: TAGS.smoke }, async ({ healthService }) => {
    const response = await healthService.ping();
    // Restful-Booker quirk: /ping returns 201 Created rather than 200.
    expect(response).toHaveStatus(201);
  });

  test('valid credentials return an auth token', { tag: TAGS.smoke }, async ({ authService, apiCredentials }) => {
    const response = await authService.createToken(apiCredentials);

    expect(response).toHaveStatus(200);
    expect(response.json()).toMatchSchema(tokenSchema);
  });

  test('invalid credentials are rejected', { tag: TAGS.negative }, async ({ authService }) => {
    const response = await authService.createToken({ username: 'admin', password: 'wrong-password' });

    // The API signals failure in the body with a 200 status, so we validate the body contract.
    expect(response).toHaveStatus(200);
    expect(response.json()).toMatchSchema(authFailureSchema);
  });
});
