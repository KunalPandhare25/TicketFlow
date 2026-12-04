
import { useState } from "react";

import {
    Server,
    CheckCircle2,
    XCircle,
    LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../../api/axiosInstance.js";

import {
    getErrorMessage,
} from "../../utils/errorHandler.js";

const ApiConnectionTest = () => {
    const [loading, setLoading] = useState(false);

    const [status, setStatus] = useState("idle");

    const [result, setResult] = useState(null);

    const testConnection = async () => {
        setLoading(true);
        setStatus("idle");
        setResult(null);

        try {
            const response = await api.get("/health");

            setResult(response.data);
            setStatus("success");

            toast.success(
                "Backend connected successfully!"
            );

        } catch (error) {
            const message = getErrorMessage(error);

            setStatus("error");

            setResult({
                message,
            });

            toast.error(message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">

            <div className="flex items-center gap-3">

                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950">

                    <Server size={24} />

                </div>

                <div>

                    <h2 className="text-lg font-semibold">
                        Backend Connection
                    </h2>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Test React and Express communication
                    </p>

                </div>

            </div>

            <button
                onClick={testConnection}
                disabled={loading}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
            >

                {loading && (
                    <LoaderCircle
                        size={18}
                        className="animate-spin"
                    />
                )}

                {loading
                    ? "Connecting..."
                    : "Test Backend Connection"}

            </button>

            {status === "success" && (

                <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">

                    <CheckCircle2 size={20} />

                    React successfully connected to Express.

                </div>

            )}

            {status === "error" && (

                <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-300">

                    <XCircle size={20} />

                    Backend connection failed.

                </div>

            )}

            {result && (

                <pre className="mt-4 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-400">

                    {JSON.stringify(result, null, 2)}

                </pre>

            )}

        </section>
    );
};

export default ApiConnectionTest;
