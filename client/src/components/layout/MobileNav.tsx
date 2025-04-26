import { useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";

interface MobileNavProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ isOpen, setIsOpen }) => {
  const [location, navigate] = useLocation();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  const getTitle = () => {
    switch (location) {
      case "/":
        return "Dashboard";
      case "/jobs":
        return "Jobs";
      case "/kanban":
        return "Kanban Board";
      case "/cvs":
        return "CV Management";
      case "/calendar":
        return "Calendar";
      case "/analytics":
        return "Analytics";
      case "/contacts":
        return "Contacts";
      case "/settings":
        return "Settings";
      default:
        if (location.startsWith("/jobs/")) return "Job Details";
        if (location.startsWith("/add-job")) return "Add Job";
        return "Job Tracker";
    }
  };
  
  // Close profile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileMenuRef]);
  
  // When mobile sidebar is open, show overlay and prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [isOpen]);
  
  return (
    <>
      <div className="sticky top-0 z-20 bg-white md:hidden flex px-4 py-3 shadow-sm">
        <button 
          type="button" 
          className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open sidebar menu"
        >
          <span className="material-icons">menu</span>
        </button>
        <div className="flex-1 flex justify-center">
          <h1 className="text-lg font-bold text-primary">{getTitle()}</h1>
        </div>
        <div className="relative" ref={profileMenuRef}>
          <button 
            type="button" 
            className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            aria-label="Open user menu"
          >
            <span className="material-icons">account_circle</span>
          </button>
          
          {/* Profile dropdown menu */}
          {isProfileMenuOpen && (
            <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 focus:outline-none z-30">
              <div className="py-1">
                <a
                  href="/settings"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => setIsProfileMenuOpen(false)}
                >
                  Settings
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile sidebar overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-10 bg-black bg-opacity-50 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
      
      {/* Mobile sidebar */}
      <div className={`fixed inset-y-0 left-0 z-20 w-64 bg-white shadow-xl transform transition-transform ease-in-out duration-300 md:hidden ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="pt-5 pb-4 flex flex-col h-full">
          <div className="flex items-center justify-between px-4">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-primary">Job Tracker</h1>
            </div>
            <button
              type="button"
              className="text-gray-500 hover:text-gray-600 focus:outline-none"
              onClick={() => setIsOpen(false)}
            >
              <span className="material-icons">close</span>
            </button>
          </div>
          <nav className="mt-5 flex-1 px-2 space-y-1 overflow-y-auto">
            <a 
              href="/" 
              className={`${location === "/" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/" ? "text-primary-500" : "text-gray-400"}`}>dashboard</span>
              Dashboard
            </a>
            <a 
              href="/jobs" 
              className={`${location === "/jobs" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/jobs" ? "text-primary-500" : "text-gray-400"}`}>work</span>
              Jobs
            </a>
            <a 
              href="/kanban" 
              className={`${location === "/kanban" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/kanban" ? "text-primary-500" : "text-gray-400"}`}>view_kanban</span>
              Kanban
            </a>
            <a 
              href="/cvs" 
              className={`${location === "/cvs" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/cvs" ? "text-primary-500" : "text-gray-400"}`}>description</span>
              CVs
            </a>
            <a 
              href="/calendar" 
              className={`${location === "/calendar" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/calendar" ? "text-primary-500" : "text-gray-400"}`}>calendar_today</span>
              Calendar
            </a>
            <a 
              href="/analytics" 
              className={`${location === "/analytics" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/analytics" ? "text-primary-500" : "text-gray-400"}`}>analytics</span>
              Analytics
            </a>
            <a 
              href="/contacts" 
              className={`${location === "/contacts" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/contacts" ? "text-primary-500" : "text-gray-400"}`}>people</span>
              Contacts
            </a>
            <a 
              href="/settings" 
              className={`${location === "/settings" ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
              onClick={() => setIsOpen(false)}
            >
              <span className={`material-icons mr-3 ${location === "/settings" ? "text-primary-500" : "text-gray-400"}`}>settings</span>
              Settings
            </a>
          </nav>
        </div>
      </div>
    </>
  );
};

export default MobileNav;
