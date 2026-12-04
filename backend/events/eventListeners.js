
import eventBus from "./eventBus.js";
import EVENTS from "./eventTypes.js";

import {
  createActivityLog,
} from "../services/activityService.js";

let initialized = false;

// Reusable activity logging function
const logActivity = async (
  data,
  action,
  description,
  metadata = {}
) => {
  return createActivityLog({
    ticket: data.ticketMongoId,
    ticketId: data.ticketId,
    performedBy: data.userId ?? null,
    action,
    description,
    metadata,
  });
};

const initializeEventListeners = () => {

  // Prevent duplicate listener registration
  if (initialized) return;
  initialized = true;

  // Ticket created
  eventBus.on(EVENTS.TICKET_CREATED, async (data) => {
    console.log("[EVENT] Ticket Created");

    await logActivity(
      data,
      "TICKET_CREATED",
      "A new support ticket was created",
      {
        title: data.title,
        category: data.category,
        priority: data.priority,
        status: data.status,
        slaDeadline: data.slaDeadline,
      }
    );
  });

  // Ticket updated
  eventBus.on(EVENTS.TICKET_UPDATED, async (data) => {
    console.log("[EVENT] Ticket Updated");

    await logActivity(
      data,
      "TICKET_UPDATED",
      "Ticket details were updated",
      {
        updatedFields: data.updatedFields,
      }
    );
  });

  // Ticket deleted
  eventBus.on(EVENTS.TICKET_DELETED, async (data) => {
    console.log("[EVENT] Ticket Deleted");

    await logActivity(
      data,
      "TICKET_DELETED",
      "The ticket was deleted"
    );
  });

  // Ticket status changed
  eventBus.on(
    EVENTS.TICKET_STATUS_CHANGED,
    async (data) => {
      console.log("[EVENT] Ticket Status Changed");

      await logActivity(
        data,
        "STATUS_CHANGED",
        `Status changed from ${data.previousStatus} to ${data.newStatus}`,
        {
          previousStatus: data.previousStatus,
          newStatus: data.newStatus,
        }
      );
    }
  );

  // Ticket priority changed
  eventBus.on(
    EVENTS.TICKET_PRIORITY_CHANGED,
    async (data) => {
      console.log("[EVENT] Ticket Priority Changed");

      await logActivity(
        data,
        "PRIORITY_CHANGED",
        `Ticket priority set to ${data.priority}`,
        {
          priority: data.priority,
        }
      );
    }
  );

  // Ticket assigned
  eventBus.on(EVENTS.TICKET_ASSIGNED, async (data) => {
    console.log("[EVENT] Ticket Assigned");

    await logActivity(
      data,
      "TICKET_ASSIGNED",
      "Ticket was assigned to an administrator",
      {
        assignedTo: data.assignedTo,
      }
    );
  });

  // Ticket resolved
  eventBus.on(EVENTS.TICKET_RESOLVED, async (data) => {
    console.log("[EVENT] Ticket Resolved");

    await logActivity(
      data,
      "TICKET_RESOLVED",
      "The ticket was successfully resolved"
    );
  });

  // Ticket closed
  eventBus.on(EVENTS.TICKET_CLOSED, async (data) => {
    console.log("[EVENT] Ticket Closed");

    await logActivity(
      data,
      "TICKET_CLOSED",
      "The ticket was closed"
    );
  });

  // Comment added
  eventBus.on(EVENTS.COMMENT_ADDED, async (data) => {
    console.log("[EVENT] Comment Added");

    await logActivity(
      data,
      "COMMENT_ADDED",
      "A new comment was added to the ticket",
      {
        commentId: data.commentId,
      }
    );
  });

  // Ticket SLA escalated
  eventBus.on(EVENTS.TICKET_ESCALATED, async (data) => {
    console.log("[EVENT] Ticket Escalated");

    await logActivity(
      data,
      "TICKET_ESCALATED",
      "Ticket automatically escalated due to SLA breach",
      {
        priority: data.priority,
        slaDeadline: data.slaDeadline,
        escalatedAt: data.escalatedAt,
      }
    );
  });

  // Ticket reopened
  eventBus.on(
    EVENTS.TICKET_REOPENED,
    async (data) => {
      console.log("[EVENT] Ticket Reopened");

      await logActivity(
        data,
        "TICKET_REOPENED",
        "Ticket reopened by the ticket owner",
        {
          previousStatus: data.previousStatus,
          newStatus: data.newStatus,
          reason: data.reason,
          reopenCount: data.reopenCount,
          slaDeadline: data.slaDeadline,
        }
      );
    }
  );


  // Feedback submitted
  eventBus.on(
    EVENTS.FEEDBACK_SUBMITTED,
    async (data) => {
      console.log("[EVENT] Feedback Submitted");

      await logActivity(
        data,
        "FEEDBACK_SUBMITTED",
        `User submitted a ${data.rating}-star rating`,
        {
          feedbackId: data.feedbackId,
          rating: data.rating,
          cycle: data.cycle,
        }
      );
    }
  );

  console.log(
    "TicketFlow event listeners initialized"
  );
};





export default initializeEventListeners;
