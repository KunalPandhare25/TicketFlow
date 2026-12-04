
import {
    useState,
    useRef,
    useEffect,
} from "react";

import toast from "react-hot-toast";

import useAuth from "./useAuth.js";

import {
    updateTicketStatus,
    updateTicketPriority,
    assignTicket,
} from "../api/adminApi.js";

import {
    isValidStatusTransition,
    canUpdateTicketPriority,
    canAssignTicket,
    getAssignedAgentId,
} from "../utils/adminUtils.js";

import {
    TICKET_PRIORITIES,
} from "../config/ticketConfig.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

const useAdminTicketActions = (
    ticket,
    onUpdated
) => {
    const { user } = useAuth();

    const [activeAction, setActiveAction] =
        useState(null);

    const [errors, setErrors] = useState({
        status: "",
        priority: "",
        assignment: "",
    });

    const [pendingUpdate, setPendingUpdate] =
        useState(null);

    const busyRef = useRef(false);
    const mountedRef = useRef(false);

    // Track component lifecycle
    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;
        };
    }, []);

    // Check whether updated data has arrived
    const syncPending = Boolean(
        pendingUpdate &&
        pendingUpdate.id === ticket?._id &&
        pendingUpdate.cycle === (ticket?.reopenCount || 0) &&
        pendingUpdate.from === getFieldValue(
            ticket,
            pendingUpdate.field
        )
    );

    // Clear an acknowledged update
    useEffect(() => {
        if (!pendingUpdate || syncPending) {
            return;
        }

        const timer = setTimeout(() => {
            setPendingUpdate((previous) =>
                previous === pendingUpdate
                    ? null
                    : previous
            );
        }, 0);

        return () => clearTimeout(timer);
    }, [pendingUpdate, syncPending]);

    const statusSyncPending =
        syncPending &&
        pendingUpdate.field === "status";

    const prioritySyncPending =
        syncPending &&
        pendingUpdate.field === "priority";

    const assignmentSyncPending =
        syncPending &&
        pendingUpdate.field === "assignment";

    const updatingStatus =
        activeAction === "status";

    const updatingPriority =
        activeAction === "priority";

    const assigningAgent =
        activeAction === "assignment";

    // Update individual action errors
    const setActionError = (field, message) => {
        setErrors((previous) => ({
            ...previous,
            [field]: message,
        }));
    };

    const clearStatusError = () => {
        setActionError("status", "");
    };

    const clearPriorityError = () => {
        setActionError("priority", "");
    };

    const clearAssignmentError = () => {
        setActionError("assignment", "");
    };

    // Execute an administrator update
    const executeUpdate = async (
        field,
        newValue,
        apiFunction,
        successMessage
    ) => {
        if (
            busyRef.current ||
            syncPending
        ) {
            return false;
        }

        busyRef.current = true;

        setActiveAction(field);
        setActionError(field, "");

        try {
            const response = await apiFunction(
                ticket._id,
                newValue
            );

            if (!response?.success) {
                throw new Error(
                    response?.message ||
                    "Unable to update ticket."
                );
            }

            if (!mountedRef.current) {
                return true;
            }

            setPendingUpdate({
                id: ticket._id,
                cycle: ticket.reopenCount || 0,
                field,
                from: getFieldValue(ticket, field),
                to: newValue,
            });

            toast.success(
                response.message ||
                successMessage
            );

            // Refresh after successful update
            try {
                const refreshed =
                    await onUpdated?.();

                if (
                    refreshed === false &&
                    mountedRef.current
                ) {
                    toast(
                        "Changes saved. Refresh the ticket to retrieve the latest information."
                    );
                }
            } catch {
                if (mountedRef.current) {
                    toast(
                        "Changes saved, but synchronization failed."
                    );
                }
            }

            return true;

        } catch (error) {
            if (!mountedRef.current) {
                return false;
            }

            const message =
                getErrorMessage(error);

            setActionError(field, message);

            toast.error(message);

            // Refresh after a conflicting update
            if (error.response?.status === 409) {
                try {
                    await onUpdated?.();
                } catch {
                    // Manual refresh remains available
                }
            }

            return false;

        } finally {
            busyRef.current = false;

            if (mountedRef.current) {
                setActiveAction(null);
            }
        }
    };

    // Validate and update ticket status
    const changeTicketStatus = async (newStatus) => {
        if (busyRef.current || syncPending) {
            return false;
        }

        if (user?.role !== "admin") {
            setActionError(
                "status",
                "Administrator access is required."
            );

            return false;
        }

        if (!ticket?._id) {
            setActionError(
                "status",
                "Ticket information is unavailable."
            );

            return false;
        }

        if (
            !isValidStatusTransition(
                ticket.status,
                newStatus
            )
        ) {
            setActionError(
                "status",
                `Cannot change status from ${ticket.status} to ${newStatus}.`
            );

            return false;
        }

        return executeUpdate(
            "status",
            newStatus,
            updateTicketStatus,
            "Ticket status updated successfully."
        );
    };

    // Validate and update ticket priority
    const changeTicketPriority = async (
        newPriority
    ) => {
        if (busyRef.current || syncPending) {
            return false;
        }

        if (user?.role !== "admin") {
            setActionError(
                "priority",
                "Administrator access is required."
            );

            return false;
        }

        if (!ticket?._id) {
            setActionError(
                "priority",
                "Ticket information is unavailable."
            );

            return false;
        }

        if (!canUpdateTicketPriority(ticket)) {
            setActionError(
                "priority",
                "Priority cannot be changed for completed tickets."
            );

            return false;
        }

        if (
            !TICKET_PRIORITIES.includes(newPriority)
        ) {
            setActionError(
                "priority",
                "Please select a valid priority."
            );

            return false;
        }

        if (newPriority === ticket.priority) {
            setActionError(
                "priority",
                "Please select a different priority."
            );

            return false;
        }

        return executeUpdate(
            "priority",
            newPriority,
            updateTicketPriority,
            "Ticket priority updated successfully."
        );
    };


    // Validate and assign a support agent
    const changeAssignedAgent = async (adminId) => {
        if (busyRef.current || syncPending) {
            return false;
        }

        if (user?.role !== "admin") {
            setActionError(
                "assignment",
                "Administrator access is required."
            );

            return false;
        }

        if (!ticket?._id) {
            setActionError(
                "assignment",
                "Ticket information is unavailable."
            );

            return false;
        }

        if (!canAssignTicket(ticket)) {
            setActionError(
                "assignment",
                "Completed tickets cannot be reassigned."
            );

            return false;
        }

        if (
            typeof adminId !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(adminId)
        ) {
            setActionError(
                "assignment",
                "Please select a valid support agent."
            );

            return false;
        }

        if (
            adminId === getAssignedAgentId(ticket)
        ) {
            setActionError(
                "assignment",
                "This agent is already assigned."
            );

            return false;
        }

        return executeUpdate(
            "assignment",
            adminId,
            assignTicket,
            "Support agent assigned successfully."
        );
    };



    return {
        updatingStatus,
        updatingPriority,
        assigningAgent,

        isUpdating: Boolean(activeAction),

        syncPending,
        statusSyncPending,
        prioritySyncPending,
        assignmentSyncPending,

        statusError: errors.status,
        priorityError: errors.priority,
        assignmentError: errors.assignment,

        changeTicketStatus,
        changeTicketPriority,
        changeAssignedAgent,

        clearStatusError,
        clearPriorityError,
        clearAssignmentError,
    };

};

// Normalize management field values
const getFieldValue = (ticket, field) => {
    if (field === "assignment") {
        return getAssignedAgentId(ticket) || "";
    }

    return ticket?.[field];
};

export default useAdminTicketActions;
