
import mongoose from "mongoose";
import Ticket from "../models/Ticket.js";
import ActivityLog from "../models/ActivityLog.js";

// Get activity timeline of a ticket
export const getTicketActivity = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket ID",
            });
        }

        // Verify access to the ticket
        const filter = { _id: id };

        if (req.user.role !== "admin") {
            filter.createdBy = req.user._id;
        }

        const ticket = await Ticket.findOne(filter);

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found",
            });
        }

        // Retrieve activities in chronological order
        const activities = await ActivityLog.find({
            ticket: id,
        })
            .populate("performedBy", "name role")
            .sort({
                createdAt: 1,
                _id: 1,
            });

        return res.status(200).json({
            success: true,
            ticketId: ticket.ticketId,
            count: activities.length,
            activities,
        });

    } catch (error) {
        console.error(
            "Get activity error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
