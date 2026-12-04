
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar.jsx";
import Header from "../components/layout/Header.jsx";
import MobileNavigation from "../components/layout/MobileNavigation.jsx";

const AppLayout = () => {
    return (
        <div className="tf-app-layout min-h-dvh bg-[#f8f9fc] text-slate-900 transition-colors duration-200 dark:bg-[#151020] dark:text-white">

            {/* Desktop and tablet sidebar */}
            <Sidebar />

            {/* Main workspace */}
            <div className="tf-app-workspace min-w-0 md:ml-28 xl:ml-72">

                <div className="tf-app-content mx-auto min-h-dvh max-w-400 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">

                    {/* Dashboard header */}
                    <Header />

                    {/* Page content */}
                    <main
                        id="main-content"
                        className="min-w-0 pt-6"
                    >
                        <Outlet />
                    </main>

                </div>

            </div>

            {/* Mobile navigation */}
            <MobileNavigation />

        </div>
    );
};

export default AppLayout;
