import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { JobWithTags } from '@shared/schema';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
  id: string;
  name: string;
  color: string;
  jobs: JobWithTags[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, name, color, jobs }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id,
    data: {
      type: 'Column',
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Get column background color
  const getColumnBackground = (): string => {
    switch (id) {
      case 'to-apply': return 'bg-gray-100';
      case 'applied': return 'bg-blue-50';
      case 'interviewing': return 'bg-purple-50';
      case 'offer': return 'bg-green-50';
      case 'declined': return 'bg-red-50';
      case 'accepted': return 'bg-emerald-50';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className="flex-shrink-0 w-72 mr-4"
      {...attributes}
      {...listeners}
    >
      <div className={`${getColumnBackground()} rounded-md p-3 h-full`}>
        <h3 className="font-medium text-gray-900 flex items-center justify-between">
          <span>{name}</span>
          <span className={`${color.replace('bg-', 'bg-opacity-20 ')} text-gray-700 text-xs font-semibold rounded-full px-2 py-1`}>
            {jobs.length}
          </span>
        </h3>
        
        <div className="mt-3 space-y-3 min-h-[50px]">
          {jobs.length === 0 ? (
            <div className="bg-white p-4 rounded-md shadow-sm border border-dashed border-gray-300 flex flex-col items-center justify-center">
              <span className="material-icons text-gray-400">inbox</span>
              <p className="text-xs text-gray-500 mt-2 text-center">No jobs in this status</p>
            </div>
          ) : (
            jobs.map((job) => (
              <KanbanCard key={job.id} job={job} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default KanbanColumn;
