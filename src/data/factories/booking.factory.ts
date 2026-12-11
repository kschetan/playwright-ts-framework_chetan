import { faker } from '@faker-js/faker';
import type { Booking } from '@api/schemas/booking.schema';

const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * Builds valid, unique bookings. Every test gets its own data, so parallel workers never collide.
 * Override only what a test cares about: BookingFactory.build({ depositpaid: false }).
 */
export class BookingFactory {
  static build(overrides: Partial<Booking> = {}): Booking {
    const checkin = faker.date.soon({ days: 60 });
    const checkout = new Date(checkin);
    checkout.setDate(checkin.getDate() + faker.number.int({ min: 1, max: 14 }));

    return {
      firstname: faker.person.firstName(),
      lastname: faker.person.lastName(),
      totalprice: faker.number.int({ min: 50, max: 2000 }),
      depositpaid: faker.datatype.boolean(),
      bookingdates: { checkin: toIsoDate(checkin), checkout: toIsoDate(checkout) },
      additionalneeds: faker.helpers.arrayElement(['Breakfast', 'Late checkout', 'Airport transfer', 'Extra bed']),
      ...overrides,
    };
  }

  static buildWithoutAdditionalNeeds(overrides: Partial<Booking> = {}): Booking {
    const booking = this.build(overrides);
    delete booking.additionalneeds;
    return booking;
  }
}
