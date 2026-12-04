
import cron from "node-cron";

import {
    escalateOverdueTickets,
} from "../services/slaService.js";

let slaTask = null;
let isRunning = false;

// Execute SLA monitoring
const runSLACheck = async () => {
    // Prevent overlapping executions
    if (isRunning) return;

    isRunning = true;

    try {
        const escalatedCount =
            await escalateOverdueTickets();

        if (escalatedCount > 0) {
            console.log(
                `[SLA] ${escalatedCount} overdue ticket(s) escalated`
            );
        }

    } catch (error) {
        console.error(
            "[SLA] Monitoring error:",
            error.message
        );

    } finally {
        isRunning = false;
    }
};

// Start SLA monitoring scheduler
const startSLAJob = () => {
    // Prevent duplicate scheduler initialization
    if (slaTask) return;

    // Run every minute
    slaTask = cron.schedule(
        "* * * * *",
        runSLACheck
    );

    console.log(
        "TicketFlow SLA monitoring started"
    );

    // Perform initial check immediately
    void runSLACheck();
};

export default startSLAJob;
