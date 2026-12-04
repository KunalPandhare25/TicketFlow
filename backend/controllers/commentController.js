
import mongoose from "mongoose";
import { validationResult } from "express-validator";

import Ticket from "../models/Ticket.js";
import Comment from "../models/Comment.js";

import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";

// Add a comment
export const addComment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Validate request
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

        const message = req.body.message.trim();

        // Verify ticket ownership
        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        // Retrieve only required ticket fields
        const ticket = await Ticket.findOne(filter)
            .select("_id ticketId status createdBy")
            .lean();

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Prevent commenting on closed tickets
        if (ticket.status === "Closed") {
            return res.status(400).json({
                success: false,
                message: "Cannot comment on a closed ticket",
            });
        }

        // Save the comment
        const comment = await Comment.create({
            ticket: ticket._id,
            author: req.user._id,
            message,
        });

        // Use existing authenticated user information
        const commentResponse = {
            ...comment.toObject(),
            author: {
                _id: req.user._id,
                name: req.user.name,
                role: req.user.role,
            },
        };

        const eventPayload = {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: req.user._id,
            ownerId: ticket.createdBy,
            commentId: comment._id,
        };

        // Return the saved comment immediately
        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment: commentResponse,
        });

        // Process activity and notifications independently
        setImmediate(() => {
            try {
                eventBus.emit(
                    EVENTS.COMMENT_ADDED,
                    eventPayload
                );
            } catch (error) {
                console.error(
                    "Comment event error:",
                    error.message
                );
            }
        });

    } catch (error) {
        console.error(
            "Add comment error:",
            error.message
        );

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
};

// Get all comments belonging to a ticket
export const getTicketComments = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        // Check ticket access without loading the full document
        const ticketExists = await Ticket.exists(filter);

        if (!ticketExists) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Retrieve lightweight comment objects
        const comments = await Comment.find({
            ticket: id,
        })
            .populate("author", "name role")
            .sort({
                createdAt: 1,
                _id: 1,
            })
            .lean();

        return res.status(200).json({
            success: true,
            count: comments.length,
            comments,
        });

    } catch (error) {
        console.error(
            "Get comments error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
