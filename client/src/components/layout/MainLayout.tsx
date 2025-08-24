import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import { useLocation } from "wouter";

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();

  // Close mobile menu when location changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar (Desktop only) */}
      <Sidebar />

      {/* Main content */}
      <div className="md:pl-64 flex flex-col flex-1">
        {/* Mobile navigation bar */}
        <MobileNav 
          isOpen={isMobileMenuOpen} 
          setIsOpen={setIsMobileMenuOpen}
        />

        {/* Main content area */}
        <main className="flex-1 pb-16 md:pb-0">
          {children}
        </main>
      </div>

      {/* Bottom Navigation (Mobile only) */}
      <div className="md:hidden bg-white dark:bg-gray-900 shadow-md fixed bottom-0 left-0 right-0 z-10">
        <div className="flex items-center justify-around h-16">
          <a href="/" className={`inline-flex flex-col items-center justify-center px-2 py-1 ${location === "/" ? "text-primary" : "text-gray-500"}`}>
            <span className="material-icons">dashboard</span>
            <span className="text-xs mt-1">Dashboard</span>
          </a>
          <a href="/jobs" className={`inline-flex flex-col items-center justify-center px-2 py-1 ${location === "/jobs" ? "text-primary" : "text-gray-500"}`}>
            <span className="material-icons">work</span>
            <span className="text-xs mt-1">Jobs</span>
          </a>
          <a href="/kanban" className={`inline-flex flex-col items-center justify-center px-2 py-1 ${location === "/kanban" ? "text-primary" : "text-gray-500"}`}>
            <span className="material-icons">view_kanban</span>
            <span className="text-xs mt-1">Kanban</span>
          </a>
          <a href="/calendar" className={`inline-flex flex-col items-center justify-center px-2 py-1 ${location === "/calendar" ? "text-primary" : "text-gray-500"}`}>
            <span className="material-icons">calendar_today</span>
            <span className="text-xs mt-1">Calendar</span>
          </a>
          <a href="/settings" className={`inline-flex flex-col items-center justify-center px-2 py-1 ${location === "/settings" ? "text-primary" : "text-gray-500"}`}>
            <span className="material-icons">more_horiz</span>
            <span className="text-xs mt-1">More</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
