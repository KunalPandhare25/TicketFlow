import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import useAuth from "../hooks/useAuth.js";

const ProtectedRoute = ({ roles = [] }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-slate-50">
                <LoaderCircle
                    size={36}
                    className="animate-spin text-indigo-500"
                />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (
        roles.length > 0 &&
        !roles.includes(user.role)
    ) {
        return (
            <Navigate
                to={
                    user.role === "admin"
                        ? "/admin/dashboard"
                        : "/dashboard"
                }
                replace
            />
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;