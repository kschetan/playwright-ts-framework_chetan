import { test, expect } from '@fixtures';
import { bookingIdListSchema, bookingSchema, createdBookingSchema } from '@api/schemas/booking.schema';
import { TAGS } from '@constants/tags';
import { BookingFactory } from '@data/factories/booking.factory';

test.describe('Booking CRUD', { tag: [TAGS.api] }, () => {
  test('creates a booking and echoes the payload back', { tag: TAGS.smoke }, async ({ bookingService }) => {
    const payload = BookingFactory.build();

    const response = await bookingService.create(payload);

    expect(response).toHaveStatus(200);
    expect(response.headers['content-type']).toContain('application/json');
    const body = response.json();
    expect(body).toMatchSchema(createdBookingSchema);
    expect(body.booking).toEqual(payload);
  });

  test('retrieves a booking by id', { tag: TAGS.smoke }, async ({ bookingService, createdBooking }) => {
    const response = await bookingService.getById(createdBooking.bookingid);

    expect(response).toHaveStatus(200);
    expect(response.json()).toMatchSchema(bookingSchema);
    expect(response.json()).toEqual(createdBooking.booking);
  });

  test('lists all booking ids', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const response = await bookingService.getAll();

    expect(response).toHaveStatus(200);
    const ids = response.json();
    expect(ids).toMatchSchema(bookingIdListSchema);
    expect(ids).toContainEqual({ bookingid: createdBooking.bookingid });
  });

  test('filters bookings by guest name', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const { firstname, lastname } = createdBooking.booking;

    const response = await bookingService.getAll({ firstname, lastname });

    expect(response).toHaveStatus(200);
    expect(response.json()).toContainEqual({ bookingid: createdBooking.bookingid });
  });

  test('fully updates a booking with a token', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const updated = BookingFactory.build();

    const response = await bookingService.update(createdBooking.bookingid, updated, 'token');

    expect(response).toHaveStatus(200);
    expect(response.json()).toEqual(updated);
    expect((await bookingService.getById(createdBooking.bookingid)).json()).toEqual(updated);
  });

  test('partially updates selected fields only', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const changes = { firstname: 'Patched', totalprice: 999 };

    const response = await bookingService.partialUpdate(createdBooking.bookingid, changes);

    expect(response).toHaveStatus(200);
    expect(response.json()).toEqual({ ...createdBooking.booking, ...changes });
  });

  test('deletes a booking so it can no longer be retrieved', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const response = await bookingService.delete(createdBooking.bookingid);
    // Restful-Booker quirk: successful DELETE returns 201.
    expect(response).toHaveStatus(201);

    expect(await bookingService.getById(createdBooking.bookingid)).toHaveStatus(404);
  });
});
