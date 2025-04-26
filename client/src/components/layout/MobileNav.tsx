import { useLocation } from "wouter";

interface MobileNavProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ isOpen, setIsOpen }) => {
  const [location] = useLocation();
  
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
        return "Job Tracker";
    }
  };
  
  return (
    <div className="sticky top-0 z-10 bg-white md:hidden flex px-4 py-3 shadow-sm">
      <button 
        type="button" 
        className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="sr-only">Open sidebar</span>
        <span className="material-icons">menu</span>
      </button>
      <div className="flex-1 flex justify-center">
        <h1 className="text-lg font-bold text-primary">{getTitle()}</h1>
      </div>
      <button type="button" className="text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
        <span className="material-icons">account_circle</span>
      </button>
    </div>
  );
};

export default MobileNav;
