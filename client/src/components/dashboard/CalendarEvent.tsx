import { Event } from '@shared/schema';
import { format } from 'date-fns';

interface CalendarEventProps {
  event: Event;
}

const CalendarEvent: React.FC<CalendarEventProps> = ({ event }) => {
  // Format date with time
  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return format(date, "EEE, MMM d, h:mm a");
  };

  // Get color based on event type
  const getTypeColor = (): string => {
    switch (event.type) {
      case 'interview':
        return 'bg-purple-100 text-purple-800';
      case 'follow-up':
        return 'bg-blue-100 text-blue-800';
      case 'deadline':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get icon based on event type
  const getTypeIcon = (): string => {
    switch (event.type) {
      case 'interview':
        return 'videocam';
      case 'follow-up':
        return 'task_alt';
      case 'deadline':
        return 'schedule';
      default:
        return 'event';
    }
  };

  return (
    <li>
      <div className="px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-primary truncate">
            {event.title}
          </p>
          <div className="ml-2 flex-shrink-0 flex">
            <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColor()}`}>
              {formatDateTime(event.date)}
            </p>
          </div>
        </div>
        <div className="mt-2 sm:flex sm:justify-between">
          <div className="sm:flex">
            <p className="flex items-center text-sm text-muted-foreground">
              <span className="material-icons text-muted-foreground text-xs mr-1">{getTypeIcon()}</span>
              {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
            </p>
          </div>
          <button className="mt-2 sm:mt-0 text-sm font-medium text-primary hover:text-primary/80">
            View Details
          </button>
        </div>
      </div>
    </li>
  );
};

export default CalendarEvent;
