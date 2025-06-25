import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { JobWithTags } from '@shared/schema';
import { Link } from 'wouter';
import CompanyLogo from '../ui/company-logo';

interface JobCardProps {
  job: JobWithTags;
}

const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const getStatusClass = (status: string): string => {
    switch (status) {
      case 'to-apply': return 'bg-gray-200 hover:bg-gray-300 text-gray-800';
      case 'applied': return 'bg-blue-100 hover:bg-blue-200 text-blue-800';
      case 'interviewing': return 'bg-purple-100 hover:bg-purple-200 text-purple-800';
      case 'offer': return 'bg-green-100 hover:bg-green-200 text-green-800';
      case 'declined': return 'bg-red-100 hover:bg-red-200 text-red-800';
      case 'accepted': return 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800';
      default: return 'bg-gray-100 hover:bg-gray-200 text-gray-800';
    }
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return formatDistanceToNow(date, { addSuffix: true });
  };

  const getStatusName = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ');
  };

  return (
    <Card className="h-full">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="font-medium text-base text-gray-900 truncate">
            {job.roleTitle}
          </h3>
          <Badge className={getStatusClass(job.status)}>
            {getStatusName(job.status)}
          </Badge>
        </div>
        
        <p className="text-sm text-gray-500 mt-1 truncate">{job.companyName}</p>
        
        {job.location && (
          <p className="text-sm text-gray-500 mt-1 flex items-center">
            <span className="material-icons text-gray-400 text-xs mr-1">location_on</span>
            {job.location}
          </p>
        )}
        
        {job.salary && (
          <p className="text-sm text-gray-500 mt-1 flex items-center">
            <span className="material-icons text-gray-400 text-xs mr-1">attach_money</span>
            {job.salary}
          </p>
        )}
        
        <div className="mt-3 flex flex-wrap gap-1">
          {job.tags.slice(0, 3).map((tag) => (
            <span 
              key={tag.id} 
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary"
            >
              {tag.name}
            </span>
          ))}
          {job.tags.length > 3 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
              +{job.tags.length - 3}
            </span>
          )}
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between items-center">
          <div className="text-xs text-gray-500">
            {job.dateApplied ? (
              <>Applied {formatDate(job.dateApplied)}</>
            ) : (
              <>Found {formatDate(job.dateFound)}</>
            )}
          </div>
          <Link href={`/jobs/${job.id}`}>
            <Button variant="ghost" size="sm">
              <span className="material-icons text-sm mr-1">visibility</span>
              View
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default JobCard;
