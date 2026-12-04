
import Ticket from "../models/Ticket.js";
import eventBus from "../events/eventBus.js";
import EVENTS from "../events/eventTypes.js";

// SLA resolution targets in hours
const SLA_HOURS = Object.freeze({
    Critical: 1,
    High: 4,
    Medium: 24,
    Low: 48,
});

// Calculate SLA deadline
export const calculateSLADeadline = (
    priority,
    startTime = new Date()
) => {
    const hours = SLA_HOURS[priority];

    if (hours === undefined) {
        throw new Error("Invalid SLA priority");
    }

    const milliseconds = hours * 60 * 60 * 1000;

    return new Date(
        new Date(startTime).getTime() + milliseconds
    );
};

// Find and escalate overdue tickets
export const escalateOverdueTickets = async () => {
    const now = new Date();

    // Find active tickets that have breached SLA
    const overdueTickets = await Ticket.find({
        status: {
            $in: ["Open", "In Progress"],
        },
        slaDeadline: {
            $ne: null,
            $lte: now,
        },
        isEscalated: false,
    }).select("_id");

    let escalatedCount = 0;

    for (const candidate of overdueTickets) {
        // Recheck conditions during the update
        const ticket = await Ticket.findOneAndUpdate(
            {
                _id: candidate._id,
                status: {
                    $in: ["Open", "In Progress"],
                },
                slaDeadline: {
                    $ne: null,
                    $lte: now,
                },
                isEscalated: false,
            },
            {
                $set: {
                    isEscalated: true,
                },
            },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        // Ticket may have changed since the first query
        if (!ticket) continue;

        escalatedCount++;

        // Trigger automatic escalation event
        eventBus.emit(EVENTS.TICKET_ESCALATED, {
            ticketId: ticket.ticketId,
            ticketMongoId: ticket._id,
            userId: null,
            ownerId: ticket.createdBy,
            priority: ticket.priority,
            slaDeadline: ticket.slaDeadline,
            escalatedAt: new Date(),
        });
    }

    return escalatedCount;
};
