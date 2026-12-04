
import express from "express";
import { body } from "express-validator";

import {
    getAllTickets,
    updateTicketStatus,
    updateTicketPriority,
    assignTicket,
    getSupportAgents,
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";


const router = express.Router();

// Protect all admin routes
router.use(protect);
router.use(authorizeRoles("admin"));

// Get eligible support agents
router.get("/agents", getSupportAgents);

// Get all tickets
router.get("/tickets", getAllTickets);

// Update ticket status
router.patch(
  "/tickets/:id/status",
  [
    body("status")
      .isIn(["Open", "In Progress", "Resolved", "Closed"])
      .withMessage("Invalid ticket status"),
  ],
  updateTicketStatus
);

// Update ticket priority
router.patch(
  "/tickets/:id/priority",
  [
    body("priority")
      .isIn(["Low", "Medium", "High", "Critical"])
      .withMessage("Invalid ticket priority"),
  ],
  updateTicketPriority
);

// Assign ticket
router.patch(
  "/tickets/:id/assign",
  assignTicket
);

export default router;
