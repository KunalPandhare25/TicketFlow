
import { lazy, Suspense } from "react";

import {
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";
import { Toaster } from "react-hot-toast";

import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import PublicRoute from "./routes/PublicRoute.jsx";

import AppLayout from "./layouts/AppLayout.jsx";

// Authentication pages
const Login = lazy(() =>
    import("./pages/auth/Login.jsx")
);

const Register = lazy(() =>
    import("./pages/auth/Register.jsx")
);

// User pages
const UserDashboard = lazy(() =>
    import("./pages/user/UserDashboard.jsx")
);

const MyTickets = lazy(() =>
    import("./pages/user/MyTickets.jsx")
);

const CreateTicket = lazy(() =>
    import("./pages/user/CreateTicket.jsx")
);

const EditTicket = lazy(() =>
    import("./pages/user/EditTicket.jsx")
);

const TicketDetails = lazy(() =>
    import("./pages/user/TicketDetails.jsx")
);

// Admin pages
const AdminDashboard = lazy(() =>
    import("./pages/admin/AdminDashboard.jsx")
);

const AdminTickets = lazy(() =>
    import("./pages/admin/AdminTickets.jsx")
);

const AdminTicketDetails = lazy(() =>
    import("./pages/admin/AdminTicketDetails.jsx")
);

const Analytics = lazy(() =>
    import("./pages/admin/Analytics.jsx")
);

// Shared pages
const Notifications = lazy(() =>
    import("./pages/notifications/Notifications.jsx")
);

// Page loading indicator
const PageLoader = () => (
    <div
        role="status"
        className="flex min-h-[45vh] flex-col items-center justify-center gap-3"
    >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 dark:bg-violet-500/15">

            <LoaderCircle
                size={26}
                className="animate-spin text-primary dark:text-violet-300"
                aria-hidden="true"
            />

        </div>

        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading workspace...
        </p>

        <p className="text-xs text-slate-400 dark:text-slate-500">
            Preparing your page
        </p>
    </div>
);

// Lazy-loaded page wrapper
const LazyPage = ({ children }) => (
    <Suspense fallback={<PageLoader />}>
        {children}
    </Suspense>
);

const App = () => {
    return (
        <>
            <Routes>

                {/* Default route */}
                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                {/* Public routes */}
                <Route element={<PublicRoute />}>

                    <Route
                        path="/login"
                        element={
                            <LazyPage>
                                <Login />
                            </LazyPage>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <LazyPage>
                                <Register />
                            </LazyPage>
                        }
                    />

                </Route>

                {/* Protected user routes */}
                <Route
                    element={
                        <ProtectedRoute roles={["user"]} />
                    }
                >
                    <Route element={<AppLayout />}>

                        <Route
                            path="/dashboard"
                            element={
                                <LazyPage>
                                    <UserDashboard />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/tickets"
                            element={
                                <LazyPage>
                                    <MyTickets />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/tickets/create"
                            element={
                                <LazyPage>
                                    <CreateTicket />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/tickets/:id/edit"
                            element={
                                <LazyPage>
                                    <EditTicket />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/tickets/:id"
                            element={
                                <LazyPage>
                                    <TicketDetails />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/notifications"
                            element={
                                <LazyPage>
                                    <Notifications />
                                </LazyPage>
                            }
                        />

                    </Route>

                </Route>

                {/* Protected admin routes */}
                <Route
                    element={
                        <ProtectedRoute roles={["admin"]} />
                    }
                >
                    <Route element={<AppLayout />}>

                        <Route
                            path="/admin/dashboard"
                            element={
                                <LazyPage>
                                    <AdminDashboard />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/admin/tickets"
                            element={
                                <LazyPage>
                                    <AdminTickets />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/admin/tickets/:id"
                            element={
                                <LazyPage>
                                    <AdminTicketDetails />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/admin/notifications"
                            element={
                                <LazyPage>
                                    <Notifications />
                                </LazyPage>
                            }
                        />

                        <Route
                            path="/admin/analytics"
                            element={
                                <LazyPage>
                                    <Analytics />
                                </LazyPage>
                            }
                        />

                    </Route>
                </Route>

                {/* Unknown routes */}
                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

            {/* Global toast notifications */}
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3500,
                    style: {
                        borderRadius: "12px",
                        padding: "14px 18px",
                        fontSize: "14px",
                    },
                }}
            />
        </>
    );
};

export default App;
