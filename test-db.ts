import { createBookingAction, getRecentBookingsAction } from "./app/actions/booking-actions";

async function test() {
    const result = await createBookingAction({
        employeeId: 'F001303',
        roomNumber: '101',
        roomType: 'AC',
        guestHouse: 'Test House',
        checkIn: new Date(),
        checkOut: new Date(Date.now() + 86400000),
        bookingType: 'official',
        totalAmount: 1500,
        mealTotal: 500,
        paymentMethod: 'salary'
    });
    console.log("Create Result:", result);

    const bookings = await getRecentBookingsAction();
    console.log("Bookings:", bookings);
}

test();
