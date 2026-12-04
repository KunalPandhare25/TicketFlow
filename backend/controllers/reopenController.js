
import mongoose from "mongoose";
import { validationResult } from "express-validator";

import Ticket from "../models/Ticket.js";
import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";

import {
    calculateSLADeadline,
} from "../services/slaService.js";

export const reopenTicket = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ticket ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Validate reopening reason
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array(),
            });
        }

        const { reason } = req.body;

        // Only ticket owner can reopen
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

        // Only completed tickets can be reopened
        if (
            !["Resolved", "Closed"].includes(
                existingTicket.status
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Only resolved or closed tickets can be reopened",
            });
        }

        const previousStatus = existingTicket.status;
        const now = new Date();

        // Calculate fresh SLA deadline
        const slaDeadline = calculateSLADeadline(
            existingTicket.priority,
            now
        );

        // Atomically reopen ticket
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                createdBy: req.user._id,
                status: previousStatus,
                priority: existingTicket.priority,
                reopenCount: existingTicket.reopenCount,
            },
            {
                $set: {
                    status: "Open",
                    resolvedAt: null,
                    closedAt: null,
                    slaStartedAt: now,
                    slaDeadline,
                    isEscalated: false,
                    lastReopenedAt: now,
                },

                $inc: {
                    reopenCount: 1,
                },

                $push: {
                    reopenHistory: {
                        reason,
                        reopenedBy: req.user._id,
                        previousStatus,
                        reopenedAt: now,
                    },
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
                    "Ticket has changed. Please try again.",
            });
        }

        // Emit reopening event
        eventBus.emit(EVENTS.TICKET_REOPENED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            ownerId: ticket.createdBy,
            assignedTo: ticket.assignedTo,
            previousStatus,
            newStatus: ticket.status,
            priority: ticket.priority,
            reason,
            reopenCount: ticket.reopenCount,
            slaDeadline: ticket.slaDeadline,
        });

        return res.status(200).json({
            success: true,
            message: "Ticket reopened successfully",
            ticket,
        });

    } catch (error) {
        console.error(
            "Reopen ticket error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
