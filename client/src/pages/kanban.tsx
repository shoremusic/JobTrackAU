import KanbanBoard from '@/components/kanban/KanbanBoard';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

const Kanban = () => {
  const [, navigate] = useLocation();

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Kanban Board</h2>
        <div className="mt-3 sm:mt-0 flex items-center">
          <Button 
            className="ml-2"
            onClick={() => navigate('/add-job')}
          >
            <span className="material-icons text-sm mr-2">add</span>
            Add Job
          </Button>
        </div>
      </div>

      <KanbanBoard />
    </div>
  );
};

export default Kanban;
