
import express from "express";
import { body } from "express-validator";

import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();


// REGISTRATION API

router.post(
  "/register",
  [
    body("name")
      .isString()
      .withMessage("Name must be a string")
      .bail()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Name must contain 2 to 50 characters"),

    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address")
      .bail()
      .customSanitizer((value) => value.toLowerCase()),

    body("password")
      .isString()
      .withMessage("Password must be a string")
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters")
      .matches(/[A-Z]/)
      .withMessage("Password must contain an uppercase letter")
      .matches(/[a-z]/)
      .withMessage("Password must contain a lowercase letter")
      .matches(/[0-9]/)
      .withMessage("Password must contain a number")
      .matches(/[^A-Za-z0-9\s]/)
      .withMessage("Password must contain a special character")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password must not exceed 72 bytes");
        }

        return true;
      }),
  ],
  registerUser
);

// COMMON LOGIN API — USER AND ADMIN

router.post(
  "/login",
  [
    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address")
      .bail()
      .customSanitizer((value) => value.toLowerCase()),

    body("password")
      .isString()
      .withMessage("Password must be a string")
      .bail()
      .notEmpty()
      .withMessage("Password is required")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password must not exceed 72 bytes");
        }

        return true;
      }),
  ],
  loginUser
);

// GET AUTHENTICATED USER

router.get(
  "/me",
  protect,
  getCurrentUser
);

// VERIFY ADMINISTRATOR ACCESS

router.get(
  "/admin-check",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Admin access granted",
    });
  }
);

export default router;
