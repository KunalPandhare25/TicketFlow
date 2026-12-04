
import Ticket from "../models/Ticket.js";
import generateTicketId from "../utils/generateTicketId.js";
import { validationResult } from "express-validator";
import mongoose from "mongoose";
import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";

import {
    classifyTicket
} from "../services/ticketClassificationService.js";

import {
    calculateSLADeadline,
} from "../services/slaService.js";


// Create a new ticket
export const createTicket = async (req, res) => {
    try {
        // Validate request data
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array().map((error) => ({
                    field: error.path,
                    message: error.msg,
                })),
            });
        }

        // Extract ticket details
        const {
            title,
            description,
            category,
            priority,
        } = req.body;

        // Generate smart classification suggestions
        const classification = classifyTicket(
            title,
            description
        );

        // Use manual values if provided
        // Otherwise use automatic classification
        const finalCategory =
            category ?? classification.category;

        const finalPriority =
            priority ?? classification.priority;

        // Calculate SLA based on final ticket priority
        const slaStartedAt = new Date();

        const slaDeadline = calculateSLADeadline(
            finalPriority,
            slaStartedAt
        );

        let ticket;

        // Retry if a duplicate ticket ID is generated
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                ticket = await Ticket.create({
                    ticketId: generateTicketId(),
                    title,
                    description,
                    category: finalCategory,
                    priority: finalPriority,
                    status: "Open",
                    createdBy: req.user._id,
                    // SLA configuration
                    slaStartedAt,
                    slaDeadline,
                    isEscalated: false,
                });

                break;
            } catch (error) {
                if (
                    error.code !== 11000 ||
                    !error.keyPattern?.ticketId
                ) {
                    throw error;
                }
            }
        }

        if (!ticket) {
            throw new Error("Unable to generate unique ticket ID");
        }
        eventBus.emit(EVENTS.TICKET_CREATED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            title: ticket.title,
            category: ticket.category,
            priority: ticket.priority,
            status: ticket.status,
            slaDeadline: ticket.slaDeadline,
        });


        // Send successful response
        return res.status(201).json({
            success: true,
            message: "Ticket created successfully",

            classification: {
                suggestedCategory: classification.category,
                suggestedPriority: classification.priority,
                categorySource:
                    category === undefined ? "automatic" : "manual",
                prioritySource:
                    priority === undefined ? "automatic" : "manual",
            },

            ticket,
        });

    } catch (error) {
        console.error("Create ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get all tickets belonging to the logged-in user
export const getMyTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({
            createdBy: req.user._id,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets,
        });

    } catch (error) {
        console.error("Get tickets error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Get a single ticket by ID
export const getTicketById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Admin can access any ticket
        // Normal users can only access their own tickets
        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const ticket = await Ticket.findOne(filter)
            .populate("createdBy", "name email")
            .populate("assignedTo", "name email");

        // Check if an accessible ticket exists
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        return res.status(200).json({
            success: true,
            ticket,
        });

    } catch (error) {
        console.error("Get ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Update an existing ticket
export const updateTicket = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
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
                errors: errors.array().map((error) => ({
                    field: error.path,
                    message: error.msg,
                })),
            });
        }

        // Fields that users are allowed to update
        const allowedFields = [
            "title",
            "description",
            "category",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body?.[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Reject empty updates
        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields to update",
            });
        }

        // Find and update an owned, Open ticket
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: id,
                createdBy: req.user._id,
                status: "Open",
            },
            { $set: updates },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!ticket) {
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

            return res.status(400).json({
                success: false,
                message: "Only Open tickets can be updated",
            });
        }

        eventBus.emit(EVENTS.TICKET_UPDATED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            updatedFields: Object.keys(updates),
        });

        return res.status(200).json({
            success: true,
            message: "Ticket updated successfully",
            ticket,
        });

    } catch (error) {
        console.error("Update ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Delete an existing ticket
export const deleteTicket = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Delete only owned, Open tickets
        const ticket = await Ticket.findOneAndDelete({
            _id: id,
            createdBy: req.user._id,
            status: "Open",
        });

        if (!ticket) {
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

            return res.status(400).json({
                success: false,
                message: "Only Open tickets can be deleted",
            });
        }

        eventBus.emit(EVENTS.TICKET_DELETED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
        });

        return res.status(200).json({
            success: true,
            message: "Ticket deleted successfully",
        });

    } catch (error) {
        console.error("Delete ticket error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// Preview smart ticket classification
export const previewClassification = async (req, res) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: errors.array().map((error) => ({
                    field: error.path,
                    message: error.msg,
                })),
            });
        }

        const { title, description } = req.body;

        const classification = classifyTicket(
            title,
            description
        );

        return res.status(200).json({
            success: true,
            message: "Ticket classification generated",
            classification,
        });

    } catch (error) {
        console.error(
            "Classification error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


