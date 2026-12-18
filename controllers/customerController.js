
const Customer = require("../models/Customer");
const Booking = require("../models/Booking");
const asyncHandler = require("../middleware/asyncHandler");

// CREATE CUSTOMER
const createCustomer = asyncHandler(async (req, res) => {

    const customer = await Customer.create(req.body);

    res.status(201).json({
        success: true,
        message: "Customer registered successfully",
        data: customer
    });
});


// GET ALL CUSTOMERS
const getCustomers = asyncHandler(async (req, res) => {

    const customers = await Customer.find();

    res.status(200).json({
        success: true,
        count: customers.length,
        data: customers
    });
});


// GET CUSTOMER BY ID
const getCustomerById = asyncHandler(async (req, res) => {

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
        const error = new Error("Customer not found");
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        data: customer
    });
});


// UPDATE CUSTOMER
const updateCustomer = asyncHandler(async (req, res) => {

    const customer = await Customer.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    );

    if (!customer) {
        const error = new Error("Customer not found");
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        message: "Customer updated successfully",
        data: customer
    });
});


// DELETE CUSTOMER
const deleteCustomer = asyncHandler(async (req, res) => {

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
        const error = new Error("Customer not found");
        error.statusCode = 404;
        throw error;
    }

    const booking = await Booking.findOne({
        customerId: customer._id,
        bookingStatus: "Confirmed"
    });

    if (booking) {
        const error = new Error(
            "Cannot delete customer with confirmed bookings"
        );
        error.statusCode = 400;
        throw error;
    }

    await customer.deleteOne();

    res.status(200).json({
        success: true,
        message: "Customer deleted successfully"
    });
});


module.exports = {
    createCustomer,
    getCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer
};
