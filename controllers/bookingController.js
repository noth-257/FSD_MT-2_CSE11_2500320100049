
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const Customer = require("../models/Customer");
const asyncHandler = require("../middleware/asyncHandler");


// 1. CREATE BOOKING
const createBooking = asyncHandler(async (req, res) => {

    const {
        customerId,
        roomId,
        checkInDate,
        checkOutDate,
        numberOfGuests
    } = req.body;


    // Check customer
    const customer = await Customer.findById(customerId);

    if (!customer) {
        const error = new Error("Customer not found");
        error.statusCode = 404;
        throw error;
    }


    // Check room
    const room = await Room.findById(roomId);

    if (!room) {
        const error = new Error("Room not found");
        error.statusCode = 404;
        throw error;
    }


    // Check room status
    if (room.status !== "Available") {
        const error = new Error("Room is under maintenance");
        error.statusCode = 400;
        throw error;
    }


    // Check number of guests
    if (
        !Number.isInteger(numberOfGuests) ||
        numberOfGuests < 1 ||
        numberOfGuests > room.capacity
    ) {
        const error = new Error("Invalid number of guests");
        error.statusCode = 400;
        throw error;
    }


    // Validate booking dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (
        isNaN(checkIn.getTime()) ||
        isNaN(checkOut.getTime()) ||
        checkOut <= checkIn
    ) {
        const error = new Error("Invalid check-in or check-out dates");
        error.statusCode = 400;
        throw error;
    }


    // Prevent past bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
        const error = new Error("Check-in date cannot be in the past");
        error.statusCode = 400;
        throw error;
    }


    // Check overlapping bookings
    const existingBooking = await Booking.findOne({
        roomId: roomId,
        bookingStatus: "Confirmed",
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn }
    });

    if (existingBooking) {
        const error = new Error(
            "Room is already booked for these dates"
        );
        error.statusCode = 400;
        throw error;
    }


    // Calculate total amount
    const oneDay = 1000 * 60 * 60 * 24;

    const numberOfDays = Math.ceil(
        (checkOut - checkIn) / oneDay
    );

    const totalAmount = numberOfDays * room.pricePerNight;


    // Save booking
    const booking = await Booking.create({
        customerId,
        roomId,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests,
        totalAmount
    });


    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: booking
    });

});


// 2. GET ALL BOOKINGS
const getBookings = asyncHandler(async (req, res) => {

    const bookings = await Booking.find()
        .populate("customerId")
        .populate("roomId");

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });

});


// 3. GET BOOKING BY ID
const getBookingById = asyncHandler(async (req, res) => {

    const booking = await Booking.findById(req.params.id)
        .populate("customerId")
        .populate("roomId");

    if (!booking) {
        const error = new Error("Booking not found");
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        data: booking
    });

});


// 4. GET BOOKINGS BY CUSTOMER ID
const getBookingsByCustomer = asyncHandler(async (req, res) => {

    const customer = await Customer.findById(req.params.customerId);

    if (!customer) {
        const error = new Error("Customer not found");
        error.statusCode = 404;
        throw error;
    }

    const bookings = await Booking.find({
        customerId: req.params.customerId
    })
        .populate("customerId")
        .populate("roomId");

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings
    });

});


// 5. CANCEL BOOKING
const cancelBooking = asyncHandler(async (req, res) => {

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
        const error = new Error("Booking not found");
        error.statusCode = 404;
        throw error;
    }

    if (booking.bookingStatus === "Cancelled") {
        const error = new Error("Booking is already cancelled");
        error.statusCode = 400;
        throw error;
    }

    booking.bookingStatus = "Cancelled";

    await booking.save();

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: booking
    });

});


module.exports = {
    createBooking,
    getBookings,
    getBookingById,
    getBookingsByCustomer,
    cancelBooking
};
