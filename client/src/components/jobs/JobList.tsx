import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import JobCard from './JobCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { JobWithTags } from '@shared/schema';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocation } from 'wouter';

const JobList = () => {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const { data: jobs, isLoading, error } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs'],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white shadow rounded-lg p-4">
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-2" />
            <Skeleton className="h-4 w-1/3 mb-4" />
            <div className="flex gap-2 mb-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-md text-red-700">
        <p className="font-medium">Error loading jobs</p>
        <p>{error.message}</p>
      </div>
    );
  }

  // Filter jobs based on search query and status filter
  const filteredJobs = jobs?.filter(job => {
    const matchesSearch = 
      job.roleTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.tags.some(tag => tag.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  // Sort jobs
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        const dateA = a.dateApplied ? new Date(a.dateApplied) : new Date(a.dateFound);
        const dateB = b.dateApplied ? new Date(b.dateApplied) : new Date(b.dateFound);
        return dateB.getTime() - dateA.getTime();
      case 'company':
        return a.companyName.localeCompare(b.companyName);
      case 'role':
        return a.roleTitle.localeCompare(b.roleTitle);
      default:
        return 0;
    }
  });

  return (
    <div>
      <div className="mb-6 grid grid-cols-1 gap-y-2 sm:grid-cols-5 sm:gap-x-4">
        <div className="sm:col-span-3">
          <Input
            type="text"
            placeholder="Search jobs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="sm:col-span-1">
          <Select
            value={statusFilter}
            onValueChange={setStatusFilter}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="to-apply">To Apply</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="interviewing">Interviewing</SelectItem>
              <SelectItem value="offer">Offer</SelectItem>
              <SelectItem value="declined">Declined</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-1">
          <Select
            value={sortBy}
            onValueChange={setSortBy}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="company">Company Name</SelectItem>
              <SelectItem value="role">Role Title</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {sortedJobs.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-lg shadow">
          <span className="material-icons text-gray-400 text-4xl mb-2">work_off</span>
          <h3 className="text-lg font-medium text-gray-900">No jobs found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {jobs?.length === 0 
              ? "You haven't added any jobs yet." 
              : "No jobs match your current filters."}
          </p>
          {jobs?.length === 0 && (
            <Button 
              className="mt-4" 
              onClick={() => navigate("/add-job")}
            >
              <span className="material-icons mr-1">add</span>
              Add Your First Job
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;
