import { test, expect } from '@fixtures';
import { env } from '@config/env.config';
import { bookingSchema, createdBookingSchema } from '@api/schemas/booking.schema';
import { TAGS } from '@constants/tags';
import { BookingFactory } from '@data/factories/booking.factory';

test.describe('Booking advanced scenarios', { tag: [TAGS.api] }, () => {
  test(
    'update succeeds with Basic authentication as an alternative to a token',
    { tag: TAGS.regression },
    async ({ bookingService, createdBooking }) => {
      const updated = BookingFactory.build({ additionalneeds: 'Updated via Basic auth' });

      const response = await bookingService.update(createdBooking.bookingid, updated, 'basic');

      expect(response).toHaveStatus(200);
      expect(response.json()).toEqual(updated);
    },
  );

  test('booking lookup responds within the agreed SLA', { tag: TAGS.regression }, async ({ bookingService, createdBooking }) => {
    const response = await bookingService.getById(createdBooking.bookingid);

    expect(response).toHaveStatus(200);
    expect(response).toRespondWithin(env.API_SLA_MS);
  });

  // Data-driven: each row becomes its own test, with its own name in the report.
  const bookingVariants = [
    { scenario: 'deposit paid', payload: () => BookingFactory.build({ depositpaid: true }) },
    {
      scenario: 'no deposit and a single night stay',
      payload: () => BookingFactory.build({ depositpaid: false, bookingdates: { checkin: '2027-03-01', checkout: '2027-03-02' } }),
    },
    { scenario: 'no additional needs', payload: () => BookingFactory.buildWithoutAdditionalNeeds() },
  ];

  for (const { scenario, payload } of bookingVariants) {
    test(`creates a booking with ${scenario}`, { tag: TAGS.regression }, async ({ bookingService }) => {
      const data = payload();

      const response = await bookingService.create(data);

      expect(response).toHaveStatus(200);
      expect(response.json()).toMatchSchema(createdBookingSchema);
      expect(response.json().booking).toEqual(data);
    });
  }

  test('full booking lifecycle: create, read, update, delete', { tag: [TAGS.smoke, TAGS.e2e] }, async ({ bookingService }) => {
    const original = BookingFactory.build();
    let bookingId = 0;

    await test.step('Create booking', async () => {
      const response = await bookingService.create(original);
      expect(response).toHaveStatus(200);
      bookingId = response.json().bookingid;
    });

    await test.step('Read booking', async () => {
      const response = await bookingService.getById(bookingId);
      expect(response.json()).toMatchSchema(bookingSchema);
      expect(response.json()).toEqual(original);
    });

    await test.step('Update booking', async () => {
      const response = await bookingService.partialUpdate(bookingId, { additionalneeds: 'Late checkout' });
      expect(response).toHaveStatus(200);
      expect(response.json().additionalneeds).toBe('Late checkout');
    });

    await test.step('Delete booking and confirm removal', async () => {
      expect(await bookingService.delete(bookingId)).toHaveStatus(201);
      expect(await bookingService.getById(bookingId)).toHaveStatus(404);
    });
  });
});
