import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { JobWithTags } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

import KanbanColumn from './KanbanColumn';
import { Skeleton } from '@/components/ui/skeleton';

// Define status columns
const DEFAULT_COLUMNS = [
  { id: 'to-apply', name: 'To Apply', color: 'bg-gray-200' },
  { id: 'applied', name: 'Applied', color: 'bg-blue-500' },
  { id: 'interviewing', name: 'Interviewing', color: 'bg-purple-500' },
  { id: 'offer', name: 'Offer', color: 'bg-green-500' },
  { id: 'declined', name: 'Declined', color: 'bg-red-500' },
  { id: 'accepted', name: 'Accepted', color: 'bg-emerald-500' },
];

const KanbanBoard = () => {
  const { toast } = useToast();
  const [columns] = useState(DEFAULT_COLUMNS);
  const [jobsByStatus, setJobsByStatus] = useState<Record<string, JobWithTags[]>>({});

  // Fetch all jobs
  const { data: jobs, isLoading, error } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs'],
  });

  // Organize jobs by status
  useEffect(() => {
    if (!jobs) return;

    const grouped: Record<string, JobWithTags[]> = {};
    
    // Initialize all columns with empty arrays
    columns.forEach(column => {
      grouped[column.id] = [];
    });
    
    // Group jobs by status
    jobs.forEach(job => {
      if (grouped[job.status]) {
        grouped[job.status].push(job);
      } else {
        // If status doesn't match any column, add to "To Apply"
        grouped['to-apply'].push(job);
      }
    });
    
    setJobsByStatus(grouped);
  }, [jobs, columns]);

  // Handle drag end event
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const jobId = Number(active.id);
    const newStatus = String(over.id);
    
    // Find the job being dragged
    const job = jobs?.find(job => job.id === jobId);
    
    if (!job || job.status === newStatus) return;
    
    // Optimistically update UI
    setJobsByStatus(prev => {
      const updated = { ...prev };
      // Remove from current status
      updated[job.status] = updated[job.status].filter(j => j.id !== jobId);
      // Add to new status with updated status
      updated[newStatus] = [...updated[newStatus], { ...job, status: newStatus }];
      return updated;
    });
    
    try {
      // Update job status in backend
      await apiRequest('PATCH', `/api/jobs/${jobId}`, { status: newStatus });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: [`/api/jobs/${jobId}`] });
      
      toast({
        title: 'Status Updated',
        description: `Job moved to ${columns.find(c => c.id === newStatus)?.name}`,
      });
    } catch (error) {
      console.error('Error updating job status:', error);
      toast({
        title: 'Update Failed',
        description: 'Failed to update job status. Please try again.',
        variant: 'destructive',
      });
      
      // Revert the optimistic update
      if (jobs) {
        const grouped: Record<string, JobWithTags[]> = {};
        columns.forEach(column => {
          grouped[column.id] = jobs.filter(job => job.status === column.id);
        });
        setJobsByStatus(grouped);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex overflow-x-auto pb-6 no-scrollbar">
        {columns.map((column) => (
          <div key={column.id} className="flex-shrink-0 w-72 mr-4">
            <div className={`bg-gray-100 rounded-md p-3`}>
              <h3 className="font-medium text-gray-900 flex items-center justify-between">
                <span>{column.name}</span>
                <span className="bg-gray-200 text-gray-700 text-xs font-semibold rounded-full px-2 py-1">
                  <Skeleton className="h-4 w-6" />
                </span>
              </h3>
              <div className="mt-3 space-y-3">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-md text-red-700">
        <p className="font-medium">Error loading kanban board</p>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="flex overflow-x-auto pb-6 no-scrollbar">
        <SortableContext items={columns.map(col => col.id)} strategy={horizontalListSortingStrategy}>
          {columns.map((column) => (
            <KanbanColumn 
              key={column.id}
              id={column.id}
              name={column.name}
              color={column.color}
              jobs={jobsByStatus[column.id] || []}
            />
          ))}
        </SortableContext>
      </div>
    </DndContext>
  );
};

export default KanbanBoard;
