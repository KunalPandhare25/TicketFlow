
const EVENTS = Object.freeze({
  TICKET_CREATED: "ticket.created",
  TICKET_UPDATED: "ticket.updated",
  TICKET_DELETED: "ticket.deleted",
  TICKET_STATUS_CHANGED: "ticket.status_changed",
  TICKET_PRIORITY_CHANGED: "ticket.priority_changed",
  TICKET_ASSIGNED: "ticket.assigned",
  TICKET_RESOLVED: "ticket.resolved",
  TICKET_CLOSED: "ticket.closed",
  TICKET_REOPENED: "ticket.reopened",
  TICKET_ESCALATED: "ticket.escalated",
  COMMENT_ADDED: "comment.added",
  FEEDBACK_SUBMITTED: "feedback.submitted",
});

export default EVENTS;
