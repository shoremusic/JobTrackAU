import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useLocation } from 'wouter';
import { JobWithTags } from '@shared/schema';
import { format } from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

import JobForm from './JobForm';
import JobSummary from '../ai/JobSummary';
import SuitabilityAnalysis from '../ai/SuitabilityAnalysis';
import CoverLetterGenerator from '../ai/CoverLetterGenerator';
import CompanyLogo from '../ui/company-logo';

interface JobDetailsProps {
  jobId: number;
}

const JobDetails: React.FC<JobDetailsProps> = ({ jobId }) => {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Fetch job details
  const { data: job, isLoading, error } = useQuery<JobWithTags>({
    queryKey: [`/api/jobs/${jobId}`],
  });

  // Fetch CVs for suitability analysis
  const { data: cvs } = useQuery({
    queryKey: ['/api/cvs'],
  });

  // Delete job mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      toast({
        title: 'Success',
        description: 'Job deleted successfully',
      });
      navigate('/jobs');
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to delete job: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
    setShowDeleteConfirm(false);
  };

  const getStatusBadgeClass = (status: string): string => {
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
    if (!dateString) return '';
    return format(new Date(dateString), 'PPP');
  };

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-8 w-1/3 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-1/4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-1/5 bg-gray-200 rounded mb-4"></div>
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <Alert variant="destructive">
          <AlertDescription>
            Error loading job details. {error?.message}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{job.roleTitle}</h2>
          <p className="text-md text-gray-600">{job.companyName}</p>
        </div>
        <div className="mt-3 sm:mt-0 space-x-2">
          <Badge className={getStatusBadgeClass(job.status)}>
            {job.status.charAt(0).toUpperCase() + job.status.slice(1).replace('-', ' ')}
          </Badge>
          <Button 
            variant="outline" 
            onClick={() => setIsEditModalOpen(true)}
          >
            <span className="material-icons text-sm mr-1">edit</span>
            Edit
          </Button>
          <Button 
            variant="destructive" 
            onClick={() => setShowDeleteConfirm(true)}
          >
            <span className="material-icons text-sm mr-1">delete</span>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Tabs defaultValue="details">
            <TabsList className="mb-4">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Job Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {job.location && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Location</h4>
                        <p className="mt-1">{job.location}</p>
                      </div>
                    )}
                    
                    {job.salary && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Salary</h4>
                        <p className="mt-1">{job.salary}</p>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Date Found</h4>
                      <p className="mt-1">{formatDate(job.dateFound)}</p>
                    </div>
                    
                    {job.dateApplied && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Date Applied</h4>
                        <p className="mt-1">{formatDate(job.dateApplied)}</p>
                      </div>
                    )}
                    
                    {job.jobSource && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Source</h4>
                        <p className="mt-1">{job.jobSource}</p>
                      </div>
                    )}
                    
                    {job.sourceUrl && (
                      <div className="md:col-span-2">
                        <h4 className="text-sm font-medium text-gray-500">URL</h4>
                        <a 
                          href={job.sourceUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="mt-1 text-primary hover:underline break-all inline-block"
                        >
                          {job.sourceUrl}
                        </a>
                      </div>
                    )}
                    
                    {job.tags && job.tags.length > 0 && (
                      <div className="md:col-span-2">
                        <h4 className="text-sm font-medium text-gray-500">Tags</h4>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {job.tags.map((tag) => (
                            <Badge key={tag.id} variant="outline" className="bg-primary-50">
                              {tag.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {job.notes && (
                      <div className="md:col-span-2">
                        <h4 className="text-sm font-medium text-gray-500">Notes</h4>
                        <p className="mt-1 whitespace-pre-line">{job.notes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="description">
              <Card>
                <CardHeader>
                  <CardTitle>Job Description</CardTitle>
                </CardHeader>
                <CardContent>
                  {job.jobDescription ? (
                    <div className="whitespace-pre-line">
                      {job.jobDescription}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No job description provided</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ai-insights">
              <div className="space-y-6">
                <JobSummary job={job} />
                <SuitabilityAnalysis job={job} cvs={cvs as any[] || []} />
                <CoverLetterGenerator job={job} cvs={cvs as any[] || []} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Edit Job Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
          </DialogHeader>
          <JobForm 
            jobId={job.id} 
            defaultValues={{
              ...job,
              tags: job.tags.map(tag => tag.name),
            }}
            onSuccess={() => setIsEditModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
          </DialogHeader>
          <p>Are you sure you want to delete this job application? This action cannot be undone.</p>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default JobDetails;
