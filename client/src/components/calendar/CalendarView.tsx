import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Calendar as CalendarUI, CalendarProps, DateRange } from '@/components/ui/calendar';
import { format, isSameDay, isWithinInterval, addDays } from 'date-fns';
import { Event, InsertEvent } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Skeleton } from '@/components/ui/skeleton';
import { JobWithTags } from '@shared/schema';

// Form validation schema
const eventFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  date: z.date({
    required_error: 'Date is required',
  }),
  time: z.string().min(1, 'Time is required'),
  jobId: z.number().optional(),
  type: z.string().min(1, 'Type is required'),
  notes: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventFormSchema>;

const CalendarView = () => {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [isViewEventOpen, setIsViewEventOpen] = useState(false);
  
  // Fetch all events
  const { data: events, isLoading: isLoadingEvents, error: eventsError } = useQuery<Event[]>({
    queryKey: ['/api/events'],
  });
  
  // Fetch all jobs for the job selector
  const { data: jobs, isLoading: isLoadingJobs } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs'],
  });

  // Get events for the selected date
  const getEventsForSelectedDate = () => {
    if (!events || !selectedDate) return [];
    
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return isSameDay(eventDate, selectedDate);
    });
  };

  // Form setup
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      date: new Date(),
      time: '09:00',
      type: 'interview',
      notes: '',
    },
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (isAddEventOpen) {
      form.reset({
        title: '',
        date: selectedDate,
        time: '09:00',
        type: 'interview',
        notes: '',
      });
    }
  }, [isAddEventOpen, selectedDate, form]);

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (data: Omit<InsertEvent, 'date'> & { date: Date, time: string }) => {
      // Combine date and time
      const { date, time, ...rest } = data;
      const dateTime = new Date(date);
      const [hours, minutes] = time.split(':').map(Number);
      dateTime.setHours(hours, minutes);
      
      // Format as ISO string
      const eventData: InsertEvent = {
        ...rest,
        date: dateTime.toISOString(),
      };
      
      const res = await apiRequest('POST', '/api/events', eventData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsAddEventOpen(false);
      toast({
        title: 'Success',
        description: 'Event created successfully',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to create event: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Delete event mutation
  const deleteEventMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/events/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsViewEventOpen(false);
      setSelectedEvent(null);
      toast({
        title: 'Success',
        description: 'Event deleted successfully',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to delete event: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: EventFormValues) => {
    createEventMutation.mutate(data);
  };

  // Handle calendar date cell render to show events
  const renderCalendarCell: CalendarProps['components'] = {
    DayContent: (day) => {
      if (!events) return <span>{day.day}</span>;
      
      const eventsOnDay = events.filter(event => isSameDay(new Date(event.date), day.date));
      
      return (
        <div className="flex flex-col items-center">
          <span>{day.day}</span>
          {eventsOnDay.length > 0 && (
            <div className="flex gap-0.5 mt-1">
              {eventsOnDay.slice(0, 3).map((_, i) => (
                <div 
                  key={i}
                  className="w-1 h-1 rounded-full bg-primary"
                />
              ))}
              {eventsOnDay.length > 3 && (
                <div className="w-1 h-1 rounded-full bg-primary" />
              )}
            </div>
          )}
        </div>
      );
    }
  };

  // Handle calendar day click
  const handleDayClick = (date: Date | undefined) => {
    setSelectedDate(date);
  };

  // Handle event click
  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setIsViewEventOpen(true);
  };

  // Get event type display name and color
  const getEventTypeInfo = (type: string): { name: string, color: string } => {
    switch (type) {
      case 'interview':
        return { name: 'Interview', color: 'bg-purple-100 text-purple-800' };
      case 'follow-up':
        return { name: 'Follow-up', color: 'bg-blue-100 text-blue-800' };
      case 'deadline':
        return { name: 'Deadline', color: 'bg-yellow-100 text-yellow-800' };
      default:
        return { name: type.charAt(0).toUpperCase() + type.slice(1), color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (isLoadingEvents) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Skeleton className="h-96 w-full" />
          </div>
          <div>
            <Skeleton className="h-24 w-full mb-4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (eventsError) {
    return (
      <div className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="bg-red-50 p-4 rounded-md text-red-700">
          <p className="font-medium">Error loading calendar events</p>
          <p>{eventsError.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Calendar</h2>
        <Button 
          className="mt-3 sm:mt-0"
          onClick={() => setIsAddEventOpen(true)}
        >
          <span className="material-icons text-sm mr-2">add</span>
          Add Event
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-4">
              <CalendarUI
                mode="single"
                selected={selectedDate}
                onSelect={handleDayClick}
                className="rounded-md border"
                components={renderCalendarCell}
              />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'No Date Selected'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedDate && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium text-gray-700">Events</h3>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setIsAddEventOpen(true)}
                    >
                      <span className="material-icons text-xs mr-1">add</span>
                      Add
                    </Button>
                  </div>
                  
                  {getEventsForSelectedDate().length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-md">
                      <span className="material-icons text-gray-400">event_busy</span>
                      <p className="mt-2 text-sm text-gray-500">No events scheduled for this day</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-200">
                      {getEventsForSelectedDate().map((event) => {
                        const eventTime = new Date(event.date);
                        const eventType = getEventTypeInfo(event.type);
                        
                        return (
                          <li 
                            key={event.id}
                            className="py-3 cursor-pointer hover:bg-gray-50 px-2 rounded-md"
                            onClick={() => handleEventClick(event)}
                          >
                            <div className="flex justify-between">
                              <p className="text-sm font-medium text-gray-900">{event.title}</p>
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${eventType.color}`}>
                                {eventType.name}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                              {format(eventTime, 'h:mm a')}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Event Dialog */}
      <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Event</DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Interview with TechCorp" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          value={field.value ? format(field.value, 'yyyy-MM-dd') : ''} 
                          onChange={(e) => {
                            const date = e.target.value ? new Date(e.target.value) : undefined;
                            if (date) field.onChange(date);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select event type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="interview">Interview</SelectItem>
                        <SelectItem value="follow-up">Follow-up</SelectItem>
                        <SelectItem value="deadline">Deadline</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="jobId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Associated Job (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)}
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a job" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {!isLoadingJobs && jobs?.map((job) => (
                          <SelectItem key={job.id} value={job.id.toString()}>
                            {job.roleTitle} at {job.companyName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Add any details about this event" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddEventOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createEventMutation.isPending}
                >
                  {createEventMutation.isPending ? (
                    <>
                      <span className="material-icons animate-spin mr-2">refresh</span>
                      Saving...
                    </>
                  ) : 'Save Event'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* View Event Dialog */}
      {selectedEvent && (
        <Dialog open={isViewEventOpen} onOpenChange={setIsViewEventOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedEvent.title}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Date & Time</h4>
                <p className="mt-1">{format(new Date(selectedEvent.date), 'PPP')} at {format(new Date(selectedEvent.date), 'h:mm a')}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Type</h4>
                <p className="mt-1">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getEventTypeInfo(selectedEvent.type).color}`}>
                    {getEventTypeInfo(selectedEvent.type).name}
                  </span>
                </p>
              </div>
              
              {selectedEvent.jobId && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Associated Job</h4>
                  <p className="mt-1">
                    {jobs?.find(job => job.id === selectedEvent.jobId)?.roleTitle} at {jobs?.find(job => job.id === selectedEvent.jobId)?.companyName}
                  </p>
                </div>
              )}
              
              {selectedEvent.notes && (
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Notes</h4>
                  <p className="mt-1 whitespace-pre-line">{selectedEvent.notes}</p>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button
                variant="destructive"
                onClick={() => deleteEventMutation.mutate(selectedEvent.id)}
                disabled={deleteEventMutation.isPending}
              >
                {deleteEventMutation.isPending ? (
                  <>
                    <span className="material-icons animate-spin mr-2">refresh</span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <span className="material-icons mr-2">delete</span>
                    Delete
                  </>
                )}
              </Button>
              <Button onClick={() => setIsViewEventOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CalendarView;
