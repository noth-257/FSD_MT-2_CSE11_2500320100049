
const express = require("express");

const router = express.Router();

const {
    createBooking,
    getBookings,
    getBookingById,
    getBookingsByCustomer,
    cancelBooking
} = require("../controllers/bookingController");


// Create booking
router.post("/", createBooking);

// Get all bookings
router.get("/", getBookings);

// Get bookings by customer
router.get("/customer/:customerId", getBookingsByCustomer);

// Cancel booking
router.put("/:id/cancel", cancelBooking);

// Get booking by ID
router.get("/:id", getBookingById);


module.exports = router;
