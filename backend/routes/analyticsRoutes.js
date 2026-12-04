
import express from "express";

import {
    protect,
} from "../middleware/authMiddleware.js";

import {
    authorizeRoles,
} from "../middleware/roleMiddleware.js";

import {
    getDashboard,
    getSLAStats,
    getTrends,
    getAgents,
    getFeedbackStats,
} from "../controllers/analyticsController.js";

const router = express.Router();

// Only authenticated administrators
router.use(protect);
router.use(authorizeRoles("admin"));

// Dashboard overview
router.get("/dashboard", getDashboard);

// SLA statistics
router.get("/sla", getSLAStats);

// Ticket creation and resolution trends
router.get("/trends", getTrends);

// Administrator workload statistics
router.get("/agents", getAgents);

router.get("/feedback", getFeedbackStats);

export default router;
