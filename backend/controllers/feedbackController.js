import mongoose from "mongoose";
import { validationResult } from "express-validator";

import Ticket from "../models/Ticket.js";
import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";


// Submit ticket feedback
export const submitFeedback = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array(),
            });
        }

        const { rating, message = "" } = req.body;

        // Find ticket owned by authenticated user
        const existingTicket = await Ticket.findOne({
            _id: id,
            createdBy: req.user._id,
        });

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Feedback only allowed on completed tickets
        if (
            !["Resolved", "Closed"].includes(
                existingTicket.status
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Feedback can only be submitted for resolved or closed tickets",
            });
        }

        const cycle = existingTicket.reopenCount ?? 0;

        const feedback = {
            _id: new mongoose.Types.ObjectId(),
            cycle,
            rating,
            message,
            submittedBy: req.user._id,
            submittedAt: new Date(),
        };

        // Atomically check eligibility and add feedback
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                createdBy: req.user._id,

                status: {
                    $in: ["Resolved", "Closed"],
                },

                reopenCount: cycle,

                feedbackHistory: {
                    $not: {
                        $elemMatch: {
                            cycle,
                        },
                    },
                },
            },
            {
                $push: {
                    feedbackHistory: feedback,
                },
            },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!ticket) {
            return res.status(409).json({
                success: false,
                message:
                    "Feedback already submitted for this resolution cycle or ticket has changed",
            });
        }

        eventBus.emit(EVENTS.FEEDBACK_SUBMITTED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            ownerId: ticket.createdBy,
            assignedTo: ticket.assignedTo,
            feedbackId: feedback._id,
            rating: feedback.rating,
            cycle,
        });

        return res.status(201).json({
            success: true,
            message: "Feedback submitted successfully",
            feedback,
        });

    } catch (error) {
        console.error(
            "Submit feedback error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get ticket feedback history
export const getTicketFeedback = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        const filter = {
            _id: id,
        };

        // Normal user can only access own ticket
        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const ticket = await Ticket.findOne(filter)
            .select(
                "ticketId status reopenCount feedbackHistory"
            )
            .populate(
                "feedbackHistory.submittedBy",
                "name role"
            );

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        const feedbackHistory =
            ticket.feedbackHistory ?? [];

        const currentCycle =
            ticket.reopenCount ?? 0;

        const currentFeedback =
            feedbackHistory.find(
                (item) => item.cycle === currentCycle
            ) ?? null;

        return res.status(200).json({
            success: true,
            ticketId: ticket.ticketId,
            status: ticket.status,
            currentCycle,

            canSubmitFeedback:
                ["Resolved", "Closed"].includes(
                    ticket.status
                ) &&
                !currentFeedback &&
                req.user.role === "user",

            currentFeedback,

            count: feedbackHistory.length,
            feedbackHistory,
        });

    } catch (error) {
        console.error(
            "Get feedback error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
