import { useLocation, useParams } from 'wouter';
import JobDetails from '@/components/jobs/JobDetails';
import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const JobDetailsPage = () => {
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const jobId = params.id ? parseInt(params.id) : null;

  // Redirect to jobs page if no job ID is provided
  if (!jobId) {
    navigate('/jobs');
    return null;
  }

  // Verify that the job ID is valid
  const { isLoading, error } = useQuery({
    queryKey: [`/api/jobs/${jobId}`],
  });

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <Alert variant="destructive">
          <AlertDescription>Job not found. It may have been deleted or doesn't exist.</AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  return (
    <JobDetails jobId={jobId} />
  );
};

export default JobDetailsPage;
