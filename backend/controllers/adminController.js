
import Ticket from "../models/Ticket.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import { validationResult } from "express-validator";
import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";

import {
    calculateSLADeadline,
} from "../services/slaService.js";

// Get all tickets with filters and pagination
export const getAllTickets = async (req, res) => {
    try {
        const {
            status,
            priority,
            category,
            search,
            page = "1",
            limit = "10",
        } = req.query;

        const filter = {};

        // Allowed filter values
        const validStatuses = [
            "Open",
            "In Progress",
            "Resolved",
            "Closed",
        ];

        const validPriorities = [
            "Low",
            "Medium",
            "High",
            "Critical",
        ];

        const validCategories = [
            "Technical",
            "Account",
            "Billing",
            "Feature Request",
            "General",
            "Other",
        ];

        // Filter by status
        if (status !== undefined) {
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket status",
                });
            }

            filter.status = status;
        }

        // Filter by priority
        if (priority !== undefined) {
            if (!validPriorities.includes(priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket priority",
                });
            }

            filter.priority = priority;
        }

        // Filter by category
        if (category !== undefined) {
            if (!validCategories.includes(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ticket category",
                });
            }

            filter.category = category;
        }

        // Search tickets
        if (search !== undefined) {
            if (
                typeof search !== "string" ||
                search.length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid search value",
                });
            }

            const searchTerm = search.trim();

            if (searchTerm) {
                // Escape special regex characters
                const escapedSearch = searchTerm.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.$or = [
                    {
                        title: {
                            $regex: escapedSearch,
                            $options: "i",
                        },
                    },
                    {
                        description: {
                            $regex: escapedSearch,
                            $options: "i",
                        },
                    },
                    {
                        ticketId: {
                            $regex: escapedSearch,
                            $options: "i",
                        },
                    },
                ];
            }
        }

        // Pagination validation
        const pageNumber = Number(page);
        const pageSize = Number(limit);

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(pageSize) ||
            pageNumber < 1 ||
            pageNumber > 10000 ||
            pageSize < 1 ||
            pageSize > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values",
            });
        }

        const skip = (pageNumber - 1) * pageSize;

        // Fetch tickets and total count
        const [tickets, totalTickets] = await Promise.all([
            Ticket.find(filter)
                .populate("createdBy", "name email")
                .populate("assignedTo", "name email")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(pageSize),

            Ticket.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: tickets.length,
            pagination: {
                totalTickets,
                currentPage: pageNumber,
                totalPages: Math.ceil(totalTickets / pageSize),
                limit: pageSize,
            },
            tickets,
        });

    } catch (error) {
        console.error("Get all tickets error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Update ticket status
export const updateTicketStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        // Validate ticket ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Validate request body
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array(),
            });
        }

        // Find ticket
        const ticket = await Ticket.findById(id);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Define allowed status transitions
        const allowedTransitions = {
            Open: ["In Progress"],
            "In Progress": ["Resolved"],
            Resolved: ["Closed"],
            Closed: [],
        };

        // Validate status transition
        if (!allowedTransitions[ticket.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${ticket.status} to ${status}`,
            });
        }

        const previousStatus = ticket.status;

        const updates = { status };

        // Record resolution date
        if (status === "Resolved") {
            updates.resolvedAt = new Date();
        }

        // Record closure date
        if (status === "Closed") {
            updates.closedAt = new Date();
        }

        // Update only if status has not changed
        const updatedTicket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                status: previousStatus,
            },
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!updatedTicket) {
            return res.status(409).json({
                success: false,
                message: "Ticket has changed. Please try again.",
            });
        }

        const eventData = {
            ticketId: updatedTicket.ticketId,
            ticketMongoId: updatedTicket._id,
            userId: req.user._id,
            ownerId: updatedTicket.createdBy,
            previousStatus,
            newStatus: updatedTicket.status,
        };

        eventBus.emit(
            EVENTS.TICKET_STATUS_CHANGED,
            eventData
        );

        if (updatedTicket.status === "Resolved") {
            eventBus.emit(
                EVENTS.TICKET_RESOLVED,
                eventData
            );
        }

        if (updatedTicket.status === "Closed") {
            eventBus.emit(
                EVENTS.TICKET_CLOSED,
                eventData
            );
        }

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            previousStatus,
            ticket: updatedTicket,
        });

    } catch (error) {
        console.error("Update status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Update ticket priority

// Update ticket priority and SLA deadline
export const updateTicketPriority = async (req, res) => {
    try {
        const { id } = req.params;
        const { priority } = req.body || {};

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

        // Find existing ticket
        const existingTicket = await Ticket.findById(id);

        if (!existingTicket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Only active tickets can change priority
        if (
            !["Open", "In Progress"].includes(
                existingTicket.status
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Cannot change priority of resolved or closed tickets",
            });
        }

        const previousPriority = existingTicket.priority;

        // Avoid unnecessary changes and duplicate events
        if (
            previousPriority === priority &&
            existingTicket.slaDeadline
        ) {
            return res.status(200).json({
                success: true,
                message: "Ticket priority is unchanged",
                ticket: existingTicket,
            });
        }

        // Recalculate SLA from original creation time
        const slaDeadline = calculateSLADeadline(
            priority,
            existingTicket.slaStartedAt ??
            existingTicket.createdAt
        );

        // Update priority and deadline together
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                priority: previousPriority,
                status: {
                    $in: ["Open", "In Progress"],

                },
                 reopenCount: existingTicket.reopenCount,
            },
            {
                $set: {
                    priority,
                    slaDeadline,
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
                message: "Ticket has changed. Please try again.",
            });
        }

        // Emit priority changed event
        if (previousPriority !== priority) {
            eventBus.emit(
                EVENTS.TICKET_PRIORITY_CHANGED,
                {
                    ticketId: ticket.ticketId,
                    ticketMongoId: ticket._id,
                    userId: req.user._id,
                    ownerId: ticket.createdBy,
                    previousPriority,
                    priority: ticket.priority,
                    slaDeadline: ticket.slaDeadline,
                }
            );
        }

        return res.status(200).json({
            success: true,
            message: "Ticket priority and SLA updated successfully",
            ticket,
        });

    } catch (error) {
        console.error(
            "Update priority error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Assign ticket to an administrator
export const assignTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const { adminId } = req.body || {};

        if (
            !mongoose.isObjectIdOrHexString(id) ||
            !mongoose.isObjectIdOrHexString(adminId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket or admin ID",
            });
        }

        // Verify administrator exists
        const admin = await User.findOne({
            _id: adminId,
            role: "admin",
        });

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Administrator not found",
            });
        }

        // Assign the ticket
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                status: { $in: ["Open", "In Progress"] },
            },
            {
                $set: { assignedTo: adminId },
            },
            {
                returnDocument: "after",
                runValidators: true,
            }
        ).populate("assignedTo", "name email");

        if (!ticket) {
            const existingTicket = await Ticket.findById(id);

            if (!existingTicket) {
                return res.status(404).json({
                    success: false,
                    message: "Ticket not found",
                });
            }

            return res.status(400).json({
                success: false,
                message: "Only active tickets can be assigned",
            });
        }

        eventBus.emit(EVENTS.TICKET_ASSIGNED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            ownerId: ticket.createdBy,
            assignedTo: adminId,
        });

        return res.status(200).json({
            success: true,
            message: "Ticket assigned successfully",
            ticket,
        });

    } catch (error) {
        console.error("Assign ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get eligible support agents
export const getSupportAgents = async (req, res) => {
    try {
        const agents = await User.find({
            role: "admin",
        })
            .select("_id name email role")
            .sort({ name: 1, _id: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: agents.length,
            agents,
        });
    } catch (error) {
        console.error(
            "Get support agents failed:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve support agents.",
        });
    }
};
