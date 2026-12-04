
import {
    useEffect,
    useState,
} from "react";

import {
    getSLAState,
    isActiveTicket,
} from "../utils/slaUtils.js";

const useSLACountdown = (ticket) => {
    const [currentTime, setCurrentTime] =
        useState(() => Date.now());

    const deadline = ticket?.slaDeadline;

    const hasValidDeadline =
        Boolean(deadline) &&
        Number.isFinite(
            new Date(deadline).getTime()
        );

    const shouldRun =
        isActiveTicket(ticket) &&
        hasValidDeadline;

    // Update countdown every second
    useEffect(() => {
        if (!shouldRun) {
            return;
        }

        const updateTime = () => {
            setCurrentTime(Date.now());
        };

        const timer = setTimeout(
            updateTime,
            0
        );

        const interval = setInterval(
            updateTime,
            1000
        );

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };
    }, [
        shouldRun,
        deadline,
        ticket?._id,
    ]);

    // Return calculated SLA information
    return getSLAState(
        ticket,
        currentTime
    );
};

export default useSLACountdown;
