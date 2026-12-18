
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const errorMiddleware = require("./middleware/errorMiddleware");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Default route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Hotel Management API is running"
    });
});

// API routes
app.use("/api/rooms", require("./routes/roomRoutes"));

app.use("/api/customers", require("./routes/customerRoutes"));

app.use("/api/bookings", require("./routes/bookingRoutes"));

// Handle undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Global error handler
app.use(errorMiddleware);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
