
const Room = require("../models/Room");
const Booking = require("../models/Booking");
const asyncHandler = require("../middleware/asyncHandler");

// CREATE ROOM
const createRoom = asyncHandler(async (req, res) => {

    const room = await Room.create(req.body);

    res.status(201).json({
        success: true,
        message: "Room created successfully",
        data: room
    });
});


// GET ALL ROOMS
const getRooms = asyncHandler(async (req, res) => {

    const rooms = await Room.find();

    res.status(200).json({
        success: true,
        count: rooms.length,
        data: rooms
    });
});


// GET SINGLE ROOM
const getRoomById = asyncHandler(async (req, res) => {

    const room = await Room.findById(req.params.id);

    if (!room) {
        const error = new Error("Room not found");
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        data: room
    });
});


// UPDATE ROOM
const updateRoom = asyncHandler(async (req, res) => {

    const room = await Room.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    );

    if (!room) {
        const error = new Error("Room not found");
        error.statusCode = 404;
        throw error;
    }

    res.status(200).json({
        success: true,
        message: "Room updated successfully",
        data: room
    });
});


// DELETE ROOM
const deleteRoom = asyncHandler(async (req, res) => {

    const room = await Room.findById(req.params.id);

    if (!room) {
        const error = new Error("Room not found");
        error.statusCode = 404;
        throw error;
    }

    const existingBooking = await Booking.findOne({
        roomId: room._id,
        bookingStatus: "Confirmed"
    });

    if (existingBooking) {
        const error = new Error(
            "Cannot delete a room with confirmed bookings"
        );
        error.statusCode = 400;
        throw error;
    }

    await room.deleteOne();

    res.status(200).json({
        success: true,
        message: "Room deleted successfully"
    });
});


module.exports = {
    createRoom,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom
};
