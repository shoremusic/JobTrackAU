import { useLocation } from "wouter";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const Sidebar = () => {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-card shadow-md border-r border-border">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4">
          <h1 className="text-xl font-bold text-primary">Job Tracker</h1>
        </div>
        <nav className="mt-5 flex-1 px-2 space-y-2">
          <a 
            href="/" 
            className={`${isActive("/") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/") ? "text-primary-foreground" : "text-foreground/70"}`}>dashboard</span>
            Dashboard
          </a>
          <a 
            href="/jobs" 
            className={`${isActive("/jobs") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/jobs") ? "text-primary-foreground" : "text-foreground/70"}`}>work</span>
            Jobs
          </a>
          <a 
            href="/kanban" 
            className={`${isActive("/kanban") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/kanban") ? "text-primary-foreground" : "text-foreground/70"}`}>view_kanban</span>
            Kanban
          </a>
          <a 
            href="/cvs" 
            className={`${isActive("/cvs") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/cvs") ? "text-primary-foreground" : "text-foreground/70"}`}>description</span>
            CVs
          </a>
          <a 
            href="/calendar" 
            className={`${isActive("/calendar") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/calendar") ? "text-primary-foreground" : "text-foreground/70"}`}>calendar_today</span>
            Calendar
          </a>
          <a 
            href="/analytics" 
            className={`${isActive("/analytics") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/analytics") ? "text-primary-foreground" : "text-foreground/70"}`}>analytics</span>
            Analytics
          </a>
          <a 
            href="/contacts" 
            className={`${isActive("/contacts") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/contacts") ? "text-primary-foreground" : "text-foreground/70"}`}>people</span>
            Contacts
          </a>
          <a 
            href="/interview-prep" 
            className={`${isActive("/interview-prep") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/interview-prep") ? "text-primary-foreground" : "text-foreground/70"}`}>psychology</span>
            Interview Prep
          </a>
          <a 
            href="/settings" 
            className={`${isActive("/settings") ? "bg-primary text-primary-foreground" : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"} group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors`}
          >
            <span className={`material-icons mr-3 ${isActive("/settings") ? "text-primary-foreground" : "text-foreground/70"}`}>settings</span>
            Settings
          </a>
        </nav>
        
        {/* Theme Toggle */}
        <div className="flex-shrink-0 px-2 pb-4">
          <div className="border-t border-border pt-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
