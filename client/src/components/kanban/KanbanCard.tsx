import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { format, formatDistanceToNow } from 'date-fns';
import { JobWithTags } from '@shared/schema';
import { Link } from 'wouter';

interface KanbanCardProps {
  job: JobWithTags;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ job }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: job.id.toString(),
    data: {
      type: 'Job',
      job,
    },
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined;

  // Format relative date (e.g., "3d ago")
  const getRelativeDate = (): string => {
    const date = job.dateApplied ? new Date(job.dateApplied) : new Date(job.dateFound);
    return formatDistanceToNow(date, { addSuffix: false });
  };

  // Format event date if present
  const getEventDate = (): string | null => {
    // In a real app, we'd fetch events related to this job
    // For now, just return null
    return null;
  };

  const eventDate = getEventDate();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white p-3 rounded-md shadow-sm cursor-pointer hover:shadow-md transition-shadow"
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start">
        <Link href={`/jobs/${job.id}`}>
          <h4 className="text-sm font-medium text-gray-900 truncate hover:text-primary">{job.roleTitle}</h4>
        </Link>
        <span className="material-icons text-gray-400 text-sm cursor-move">drag_indicator</span>
      </div>
      <p className="text-xs text-gray-500 mt-1">{job.companyName}</p>
      
      <div className="flex items-center mt-2">
        <div className="flex-1 flex flex-wrap gap-1">
          {job.tags.slice(0, 2).map((tag) => (
            <span 
              key={tag.id} 
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary"
            >
              {tag.name}
            </span>
          ))}
          {job.tags.length > 2 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
              +{job.tags.length - 2}
            </span>
          )}
        </div>
        
        {eventDate ? (
          <div className="flex items-center">
            <span className="material-icons text-purple-500 text-xs mr-1">event</span>
            <p className="text-xs text-purple-500">{eventDate}</p>
          </div>
        ) : (
          <p className="text-xs text-gray-500">{getRelativeDate()}</p>
        )}
      </div>
    </div>
  );
};

export default KanbanCard;
