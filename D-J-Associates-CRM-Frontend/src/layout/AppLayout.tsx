import { Outlet, useLocation } from "react-router";

import { AuthProvider } from "../context/AuthContext";
import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import Backdrop from "./Backdrop";

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  const location = useLocation();

  const extendedPaths: string[] = [];
  const isExtended = extendedPaths.includes(location.pathname);

  return (
    <div className="min-h-screen xl:flex">
      <div>
        <AppSidebar />
        <Backdrop />
      </div>
      <div className={`flex-1 transition-all duration-300 ease-in-out ${isExpanded || isHovered ? "lg:ml-[240px]" : "lg:ml-[70px]"} ${isMobileOpen ? "ml-0" : ""}`}>
        <AppHeader />
        <div className={isExtended ? "" : "p-4 mx-auto max-w-screen-3xl md:p-6"}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  return (
    <AuthProvider>
      <SidebarProvider>
        <LayoutContent />
      </SidebarProvider>
    </AuthProvider>
  );
};

export default AppLayout;
