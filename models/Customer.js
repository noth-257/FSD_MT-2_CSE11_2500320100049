
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema({

    customerName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    idProofType: {
        type: String,
        enum: ["Aadhaar", "Passport", "Driving License"],
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Customer", customerSchema);
