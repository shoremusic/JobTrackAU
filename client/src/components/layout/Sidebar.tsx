import { useLocation } from "wouter";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const Sidebar = () => {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white dark:bg-gray-900 shadow-md">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4">
          <h1 className="text-xl font-bold text-primary dark:text-primary-400">Job Tracker</h1>
        </div>
        <nav className="mt-5 flex-1 px-2 space-y-2">
          <a 
            href="/" 
            className={`${isActive("/") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/") ? "text-primary-500" : "text-gray-400"}`}>dashboard</span>
            Dashboard
          </a>
          <a 
            href="/jobs" 
            className={`${isActive("/jobs") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/jobs") ? "text-primary-500" : "text-gray-400"}`}>work</span>
            Jobs
          </a>
          <a 
            href="/kanban" 
            className={`${isActive("/kanban") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/kanban") ? "text-primary-500" : "text-gray-400"}`}>view_kanban</span>
            Kanban
          </a>
          <a 
            href="/cvs" 
            className={`${isActive("/cvs") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/cvs") ? "text-primary-500" : "text-gray-400"}`}>description</span>
            CVs
          </a>
          <a 
            href="/calendar" 
            className={`${isActive("/calendar") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/calendar") ? "text-primary-500" : "text-gray-400"}`}>calendar_today</span>
            Calendar
          </a>
          <a 
            href="/analytics" 
            className={`${isActive("/analytics") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/analytics") ? "text-primary-500" : "text-gray-400"}`}>analytics</span>
            Analytics
          </a>
          <a 
            href="/contacts" 
            className={`${isActive("/contacts") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/contacts") ? "text-primary-500" : "text-gray-400"}`}>people</span>
            Contacts
          </a>
          <a 
            href="/interview-prep" 
            className={`${isActive("/interview-prep") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/interview-prep") ? "text-primary-500" : "text-gray-400"}`}>psychology</span>
            Interview Prep
          </a>
          <a 
            href="/settings" 
            className={`${isActive("/settings") ? "bg-primary-50 text-primary" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"} group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
          >
            <span className={`material-icons mr-3 ${isActive("/settings") ? "text-primary-500" : "text-gray-400"}`}>settings</span>
            Settings
          </a>
        </nav>
        
        {/* Theme Toggle */}
        <div className="flex-shrink-0 px-2 pb-4">
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
