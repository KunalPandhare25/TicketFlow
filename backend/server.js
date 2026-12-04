
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";

import initializeEventListeners from "./events/eventListeners.js";
import initializeNotificationListeners from "./events/notificationListeners.js";

import startSLAJob from "./jobs/slaJob.js";

dotenv.config();

const app = express();

// Trust reverse proxy in production
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin:
            process.env.CLIENT_URL ||
            "http://localhost:5173",

        methods: [
            "GET",
            "POST",
            "PATCH",
            "PUT",
            "DELETE",
            "OPTIONS",
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],
    })
);

// Parse JSON requests
app.use(express.json({ limit: "100kb" }));

// General API rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: process.env.NODE_ENV === "production"
        ? 1000
        : 2000,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});

app.use("/api", limiter);

// Authentication rate limiting
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,

    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later.",
    },
});

app.use(
    ["/api/auth/login", "/api/auth/register"],
    authLimiter
);

// Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to TicketFlow API",
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TicketFlow server is running",
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Ticket routes
app.use("/api/tickets", ticketRoutes);

// Analytics routes
app.use("/api/admin/analytics", analyticsRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Notification routes
app.use("/api/notifications", notificationRoutes);

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

const PORT = process.env.PORT || 5000;

// Initialize and start server
const startServer = async () => {
    await connectDB();

    // Initialize activity listeners
    initializeEventListeners();

    // Initialize notification listeners
    initializeNotificationListeners();

    app.listen(PORT, "0.0.0.0", () => {
        console.log(
            `TicketFlow server running on port ${PORT}`
        );

        // Start SLA monitoring
        startSLAJob();
    });
};

startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});
