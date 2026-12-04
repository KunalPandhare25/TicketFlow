
import {
    useState,
    useEffect,
    useCallback,
} from "react";

import useAuth from "./useAuth.js";

import {
    getSupportAgents,
} from "../api/adminApi.js";

import {
    getErrorMessage,
} from "../utils/errorHandler.js";

const useSupportAgents = ({
    enabled = true,
} = {}) => {
    const { user } = useAuth();

    const userId = user?.id;

    const isAdmin =
        user?.role === "admin";

    const requestKey = JSON.stringify([
        userId,
        enabled,
        isAdmin,
    ]);

    const [requestVersion, setRequestVersion] =
        useState(0);

    const [state, setState] = useState({
        key: "",
        version: -1,
        agents: [],
        error: "",
    });

    // Retrieve eligible administrators
    useEffect(() => {
        if (!enabled || !isAdmin || !userId) {
            return;
        }

        const controller =
            new AbortController();

        let active = true;

        const fetchAgents = async () => {
            try {
                const response =
                    await getSupportAgents(
                        controller.signal
                    );

                if (
                    !response?.success ||
                    !Array.isArray(response.agents)
                ) {
                    throw new Error(
                        response?.message ||
                        "Invalid support agent response."
                    );
                }

                if (!active) {
                    return;
                }

                const eligibleAgents =
                    response.agents.filter(
                        (agent) =>
                            agent?._id &&
                            agent.role === "admin"
                    );

                setState({
                    key: requestKey,
                    version: requestVersion,
                    agents: eligibleAgents,
                    error: "",
                });

            } catch (error) {
                if (
                    !active ||
                    controller.signal.aborted
                ) {
                    return;
                }

                setState({
                    key: requestKey,
                    version: requestVersion,
                    agents: [],
                    error: getErrorMessage(error),
                });
            }
        };

        fetchAgents();

        return () => {
            active = false;
            controller.abort();
        };
    }, [
        enabled,
        isAdmin,
        userId,
        requestKey,
        requestVersion,
    ]);

    // Retry support agent retrieval
    const refreshAgents = useCallback(() => {
        setRequestVersion(
            (previous) => previous + 1
        );
    }, []);

    const hasCurrentData =
        state.key === requestKey &&
        state.version === requestVersion;

    const loading =
        Boolean(enabled && isAdmin && userId) &&
        !hasCurrentData;

    return {
        agents: enabled && isAdmin && hasCurrentData
            ? state.agents
            : [],

        loading,

        error: enabled && isAdmin && hasCurrentData
            ? state.error
            : "",

        refreshAgents,
    };
};

export default useSupportAgents;
