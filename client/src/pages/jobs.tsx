import JobList from '@/components/jobs/JobList';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

const Jobs = () => {
  const [, navigate] = useLocation();

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Jobs</h2>
        <Button 
          className="mt-3 sm:mt-0"
          onClick={() => navigate('/add-job')}
        >
          <span className="material-icons text-sm mr-2">add</span>
          Add Job
        </Button>
      </div>
      
      <JobList />
    </div>
  );
};

export default Jobs;
