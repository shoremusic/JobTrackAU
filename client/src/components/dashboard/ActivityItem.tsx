import { formatDistanceToNow } from 'date-fns';
import { JobWithTags } from '@shared/schema';

interface ActivityItemProps {
  job: JobWithTags;
  activity: 'status-updated' | 'new-application' | 'offer-received';
  date: string;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ job, activity, date }) => {
  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'to-apply': return 'status-to-apply';
      case 'applied': return 'status-applied';
      case 'interviewing': return 'status-interviewing';
      case 'offer': return 'status-offer';
      case 'declined': return 'status-declined';
      case 'accepted': return 'status-accepted';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActivityTitle = (): string => {
    switch (activity) {
      case 'status-updated': return `Status updated: ${job.roleTitle} at ${job.companyName}`;
      case 'new-application': return `New application: ${job.roleTitle} at ${job.companyName}`;
      case 'offer-received': return `Received offer: ${job.roleTitle} at ${job.companyName}`;
      default: return '';
    }
  };

  // Format date as 'Today', 'Yesterday', or 'x days ago'
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: false });
  };

  return (
    <li>
      <div className="px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-primary truncate">
            {getActivityTitle()}
          </p>
          <div className="ml-2 flex-shrink-0 flex">
            <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(job.status)}`}>
              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
            </p>
          </div>
        </div>
        <div className="mt-2 sm:flex sm:justify-between">
          <div className="sm:flex">
            <p className="flex items-center text-sm text-muted-foreground">
              <span className="material-icons text-muted-foreground text-xs mr-1">business</span>
              {job.companyName}
            </p>
            <p className="mt-2 flex items-center text-sm text-muted-foreground sm:mt-0 sm:ml-6">
              <span className="material-icons text-muted-foreground text-xs mr-1">location_on</span>
              {job.location || 'Remote'}
            </p>
          </div>
          <div className="mt-2 flex items-center text-sm text-muted-foreground sm:mt-0">
            <span className="material-icons text-muted-foreground text-xs mr-1">access_time</span>
            <p>
              {formatDate(date)}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
};

export default ActivityItem;
