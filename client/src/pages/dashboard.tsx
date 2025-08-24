import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { JobWithTags, Event } from '@shared/schema';
import { format } from 'date-fns';

import StatCard from '@/components/dashboard/StatCard';
import ActivityItem from '@/components/dashboard/ActivityItem';
import ApplicationFunnel from '@/components/dashboard/ApplicationFunnel';
import CalendarEvent from '@/components/dashboard/CalendarEvent';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const Dashboard = () => {
  const [, navigate] = useLocation();

  // Fetch jobs with tags
  const { data: jobs, isLoading: isLoadingJobs } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs'],
  });

  // Fetch recent jobs
  const { data: recentJobs, isLoading: isLoadingRecentJobs } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs/recent/5'],
  });

  // Fetch upcoming events
  const { data: upcomingEvents, isLoading: isLoadingEvents } = useQuery<Event[]>({
    queryKey: ['/api/events/upcoming/5'],
  });

  // Fetch status counts for chart
  const { data: statusCounts, isLoading: isLoadingStatusCounts } = useQuery({
    queryKey: ['/api/analytics/status-counts'],
  });

  // Calculate stats
  const getActiveApplicationsCount = () => {
    if (!jobs) return 0;
    return jobs.filter(job => 
      job.status === 'to-apply' || 
      job.status === 'applied' || 
      job.status === 'interviewing'
    ).length;
  };

  const getRecentlyAppliedCount = () => {
    if (!jobs) return 0;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    return jobs.filter(job => {
      if (!job.dateApplied) return false;
      const appliedDate = new Date(job.dateApplied);
      return appliedDate >= weekAgo && appliedDate <= now;
    }).length;
  };

  const getInterviewsScheduledCount = () => {
    if (!upcomingEvents) return 0;
    return upcomingEvents.filter(event => event.type === 'interview').length;
  };

  const getOffersReceivedCount = () => {
    if (!jobs) return 0;
    return jobs.filter(job => job.status === 'offer').length;
  };

  // Generate activities from recent jobs
  const generateActivities = () => {
    if (!recentJobs) return [];
    
    return recentJobs.map(job => {
      // Determine activity type based on job status
      let activity: 'status-updated' | 'new-application' | 'offer-received';
      if (job.status === 'offer') {
        activity = 'offer-received';
      } else if (job.status === 'applied') {
        activity = 'new-application';
      } else {
        activity = 'status-updated';
      }
      
      // Use date applied if available, otherwise date found
      const date = job.dateApplied || job.dateFound;
      
      return { job, activity, date };
    });
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-foreground">Dashboard</h2>
        <Button 
          className="mt-3 sm:mt-0"
          onClick={() => navigate('/add-job')}
        >
          <span className="material-icons text-sm mr-2">add</span>
          Add Job
        </Button>
      </div>

      {/* At a glance section */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-foreground">At a Glance</h3>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {isLoadingJobs ? (
            <>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          ) : (
            <>
              <StatCard 
                title="Active Applications" 
                value={getActiveApplicationsCount()} 
                icon="work" 
                color="primary" 
              />
              <StatCard 
                title="Applied (Last 7 days)" 
                value={getRecentlyAppliedCount()} 
                icon="send" 
                color="green" 
              />
              <StatCard 
                title="Interviews Scheduled" 
                value={getInterviewsScheduledCount()} 
                icon="event" 
                color="purple" 
              />
              <StatCard 
                title="Offers Received" 
                value={getOffersReceivedCount()} 
                icon="military_tech" 
                color="yellow" 
              />
            </>
          )}
        </div>
      </div>

      {/* Analytics preview */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-foreground">Application Status</h3>
          <a href="/analytics" className="text-sm font-medium text-primary hover:text-primary/80">
            View Analytics
          </a>
        </div>
        <div className="mt-3 bg-card shadow border border-border rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:p-6">
            {isLoadingStatusCounts ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ApplicationFunnel data={statusCounts || []} isLoading={isLoadingStatusCounts} />
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-foreground">Recent Activity</h3>
          <a href="/jobs" className="text-sm font-medium text-primary hover:text-primary/80">
            View All
          </a>
        </div>
        <div className="mt-3 bg-card shadow border border-border overflow-hidden sm:rounded-md">
          {isLoadingRecentJobs ? (
            <div className="p-4 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : recentJobs && recentJobs.length > 0 ? (
            <ul className="divide-y divide-border">
              {generateActivities().map((activity, index) => (
                <ActivityItem 
                  key={index}
                  job={activity.job}
                  activity={activity.activity}
                  date={activity.date}
                />
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No recent activity. Start by adding your first job application.</p>
              <Button onClick={() => navigate('/add-job')} className="mt-4">
                Add Job
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Calendar Events */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-foreground">Upcoming Events</h3>
          <a href="/calendar" className="text-sm font-medium text-primary hover:text-primary/80">
            View Calendar
          </a>
        </div>
        <div className="mt-3 bg-card shadow border border-border overflow-hidden sm:rounded-md">
          {isLoadingEvents ? (
            <div className="p-4 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : upcomingEvents && upcomingEvents.length > 0 ? (
            <ul className="divide-y divide-border">
              {upcomingEvents.map((event) => (
                <CalendarEvent key={event.id} event={event} />
              ))}
            </ul>
          ) : (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No upcoming events. Schedule your first interview or follow-up.</p>
              <Button onClick={() => navigate('/calendar')} className="mt-4">
                Add Event
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
