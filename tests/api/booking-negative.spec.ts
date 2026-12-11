import { test, expect } from '@fixtures';
import { TAGS } from '@constants/tags';
import { BookingFactory } from '@data/factories/booking.factory';

test.describe('Booking negative scenarios', { tag: [TAGS.api, TAGS.negative] }, () => {
  test('update without authentication is forbidden', async ({ bookingService, createdBooking }) => {
    const response = await bookingService.update(createdBooking.bookingid, BookingFactory.build(), 'none');

    expect(response).toHaveStatus(403);
    // The original booking must be unchanged.
    expect((await bookingService.getById(createdBooking.bookingid)).json()).toEqual(createdBooking.booking);
  });

  test('delete without authentication is forbidden', async ({ bookingService, createdBooking }) => {
    const response = await bookingService.delete(createdBooking.bookingid, 'none');

    expect(response).toHaveStatus(403);
    expect(await bookingService.getById(createdBooking.bookingid)).toHaveStatus(200);
  });

  test('requesting a non-existent booking returns 404', async ({ bookingService }) => {
    const response = await bookingService.getById(999_999_999);
    expect(response).toHaveStatus(404);
  });

  test('creating a booking with missing required fields is rejected', async ({ bookingService }) => {
    const response = await bookingService.create({ firstname: 'OnlyFirstName' });

    // Restful-Booker returns 500 for invalid payloads; a well-designed API would return 400.
    // Asserting "not OK" plus the known code documents the behaviour without hiding a regression.
    expect(response.ok).toBe(false);
    expect(response).toHaveStatus(500);
  });
});
