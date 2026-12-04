
import express from "express";
import { body } from "express-validator";

// Middleware
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

// Ticket controller
import {
  createTicket,
  getMyTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  previewClassification,
} from "../controllers/ticketController.js";

// Activity controller
import {
  getTicketActivity,
} from "../controllers/activityController.js";

// Comment controller
import {
  addComment,
  getTicketComments,
} from "../controllers/commentController.js";

// Reopening controller
import {
  reopenTicket,
} from "../controllers/reopenController.js";

// Feedback controller
import {
  submitFeedback,
  getTicketFeedback,
} from "../controllers/feedbackController.js";

const router = express.Router();


// ========================================
// 1. CREATE TICKET
// ========================================

router.post(
  "/",
  protect,
  authorizeRoles("user"),
  [
    body("title")
      .isString()
      .withMessage("Title must be a string")
      .bail()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage(
        "Title must contain 5 to 100 characters"
      ),

    body("description")
      .isString()
      .withMessage("Description must be a string")
      .bail()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage(
        "Description must contain 10 to 2000 characters"
      ),

    body("category")
      .optional()
      .isString()
      .withMessage("Category must be a string")
      .bail()
      .isIn([
        "Technical",
        "Account",
        "Billing",
        "Feature Request",
        "General",
        "Other",
      ])
      .withMessage("Invalid ticket category"),

    body("priority")
      .optional()
      .isString()
      .withMessage("Priority must be a string")
      .bail()
      .isIn(["Low", "Medium", "High", "Critical"])
      .withMessage("Invalid ticket priority"),
  ],
  createTicket
);


// ========================================
// 2. GET LOGGED-IN USER'S TICKETS
// ========================================

router.get(
  "/",
  protect,
  authorizeRoles("user"),
  getMyTickets
);


// ========================================
// 3. PREVIEW TICKET CLASSIFICATION
// ========================================

router.post(
  "/classify",
  protect,
  authorizeRoles("user"),
  [
    body("title")
      .isString()
      .withMessage("Title must be a string")
      .bail()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage(
        "Title must contain 5 to 100 characters"
      ),

    body("description")
      .isString()
      .withMessage("Description must be a string")
      .bail()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage(
        "Description must contain 10 to 2000 characters"
      ),
  ],
  previewClassification
);


// ========================================
// 4. REOPEN COMPLETED TICKET
// ========================================

router.patch(
  "/:id/reopen",
  protect,
  authorizeRoles("user"),

  body("reason")
    .isString()
    .withMessage("Reason must be a string")
    .bail()
    .trim()
    .isLength({
      min: 10,
      max: 500,
    })
    .withMessage(
      "Reason must contain 10 to 500 characters"
    ),

  reopenTicket
);


// ========================================
// 5. SUBMIT TICKET FEEDBACK
// ========================================

router.post(
  "/:id/feedback",
  protect,
  authorizeRoles("user"),

  body("rating")
    .custom((value) => {
      if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 5
      ) {
        throw new Error(
          "Rating must be an integer between 1 and 5"
        );
      }

      return true;
    }),

  body("message")
    .optional()
    .isString()
    .withMessage("Feedback must be a string")
    .bail()
    .trim()
    .isLength({
      max: 1000,
    })
    .withMessage(
      "Feedback cannot exceed 1000 characters"
    ),

  submitFeedback
);


// ========================================
// 6. GET TICKET FEEDBACK
// ========================================

router.get(
  "/:id/feedback",
  protect,
  authorizeRoles("user", "admin"),
  getTicketFeedback
);


// ========================================
// 7. ADD TICKET COMMENT
// ========================================

router.post(
  "/:id/comments",
  protect,
  authorizeRoles("user", "admin"),
  [
    body("message")
      .isString()
      .withMessage("Comment must be a string")
      .bail()
      .trim()
      .isLength({ min: 2, max: 1000 })
      .withMessage(
        "Comment must contain 2 to 1000 characters"
      ),
  ],
  addComment
);


// ========================================
// 8. GET TICKET COMMENTS
// ========================================

router.get(
  "/:id/comments",
  protect,
  authorizeRoles("user", "admin"),
  getTicketComments
);


// ========================================
// 9. GET TICKET ACTIVITY TIMELINE
// ========================================

router.get(
  "/:id/activity",
  protect,
  authorizeRoles("user", "admin"),
  getTicketActivity
);


// ========================================
// 10. GET SINGLE TICKET DETAILS
// ========================================

router.get(
  "/:id",
  protect,
  authorizeRoles("user", "admin"),
  getTicketById
);


// ========================================
// 11. UPDATE TICKET
// ========================================

router.patch(
  "/:id",
  protect,
  authorizeRoles("user"),
  [
    body("title")
      .optional()
      .isString()
      .withMessage("Title must be a string")
      .bail()
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage(
        "Title must contain 5 to 100 characters"
      ),

    body("description")
      .optional()
      .isString()
      .withMessage("Description must be a string")
      .bail()
      .trim()
      .isLength({ min: 10, max: 2000 })
      .withMessage(
        "Description must contain 10 to 2000 characters"
      ),

    body("category")
      .optional()
      .isString()
      .withMessage("Category must be a string")
      .bail()
      .isIn([
        "Technical",
        "Account",
        "Billing",
        "Feature Request",
        "General",
        "Other",
      ])
      .withMessage("Invalid ticket category"),
  ],
  updateTicket
);


// ========================================
// 12. DELETE TICKET
// ========================================

router.delete(
  "/:id",
  protect,
  authorizeRoles("user"),
  deleteTicket
);


export default router;
