import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { insertJobSchema } from '@shared/schema';
import { useLocation } from 'wouter';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import AiTagSuggestion from '../ai/AiTagSuggestion';

// Extending the schema to add validation rules
const jobFormSchema = insertJobSchema.extend({
  companyName: z.string().min(1, 'Company name is required'),
  roleTitle: z.string().min(1, 'Role title is required'),
  dateFound: z.string().min(1, 'Date found is required'),
  tags: z.array(z.string()).optional(),
});

// Type for form values
type JobFormValues = z.infer<typeof jobFormSchema>;

// Props
interface JobFormProps {
  jobId?: number;
  defaultValues?: Partial<JobFormValues>;
  onSuccess?: () => void;
}

const JobForm: React.FC<JobFormProps> = ({ 
  jobId, 
  defaultValues,
  onSuccess
}) => {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [tagInput, setTagInput] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(defaultValues?.tags || []);
  
  // Get all CVs for the dropdown
  const { data: cvs } = useQuery({
    queryKey: ['/api/cvs'],
    staleTime: 300000, // 5 minutes
  });

  // Form initialization
  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      companyName: '',
      roleTitle: '',
      salary: '',
      location: '',
      jobDescription: '',
      sourceUrl: '',
      dateFound: new Date().toISOString().split('T')[0],
      dateApplied: '',
      status: 'to-apply',
      jobSource: '',
      notes: '',
      ...defaultValues,
    },
  });

  // Set selected tags when defaultValues change
  useEffect(() => {
    if (defaultValues?.tags) {
      setSelectedTags(defaultValues.tags);
    }
  }, [defaultValues?.tags]);

  // Create job mutation
  const createMutation = useMutation({
    mutationFn: async (data: JobFormValues) => {
      const res = await apiRequest('POST', '/api/jobs', {
        ...data,
        tags: selectedTags,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      toast({
        title: 'Success',
        description: 'Job created successfully',
      });
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/jobs');
      }
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to create job: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Update job mutation
  const updateMutation = useMutation({
    mutationFn: async (data: JobFormValues) => {
      const res = await apiRequest('PATCH', `/api/jobs/${jobId}`, {
        ...data,
        tags: selectedTags,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/jobs'] });
      queryClient.invalidateQueries({ queryKey: [`/api/jobs/${jobId}`] });
      toast({
        title: 'Success',
        description: 'Job updated successfully',
      });
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/jobs');
      }
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to update job: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Form submission handler
  const onSubmit = (values: JobFormValues) => {
    if (jobId) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  // Handle tag addition
  const addTag = () => {
    if (tagInput.trim() && !selectedTags.includes(tagInput.trim())) {
      setSelectedTags([...selectedTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  // Handle tag removal
  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  // Handle tags suggestion from AI
  const handleTagsFromAI = (tags: string[]) => {
    setSelectedTags([...new Set([...selectedTags, ...tags])]);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem className="sm:col-span-3">
                <FormLabel>Company Name</FormLabel>
                <FormControl>
                  <Input placeholder="Company Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roleTitle"
            render={({ field }) => (
              <FormItem className="sm:col-span-3">
                <FormLabel>Role Title</FormLabel>
                <FormControl>
                  <Input placeholder="Role Title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="salary"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Salary Range</FormLabel>
                <FormControl>
                  <Input placeholder="$80,000 - $100,000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="Location" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="jobSource"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Job Board/Source</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                    <SelectItem value="seek">Seek</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                    <SelectItem value="company">Company Website</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateFound"
            render={({ field }) => (
              <FormItem className="sm:col-span-3">
                <FormLabel>Date Found</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateApplied"
            render={({ field }) => (
              <FormItem className="sm:col-span-3">
                <FormLabel>Date Applied</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="sm:col-span-6">
                <FormLabel>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="to-apply">To Apply</SelectItem>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="interviewing">Interviewing</SelectItem>
                    <SelectItem value="offer">Offer Received</SelectItem>
                    <SelectItem value="declined">Declined</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sourceUrl"
            render={({ field }) => (
              <FormItem className="sm:col-span-6">
                <FormLabel>Source URL</FormLabel>
                <FormControl>
                  <Input type="url" placeholder="https://www.example.com/jobs/..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="jobDescription"
            render={({ field }) => (
              <FormItem className="sm:col-span-6">
                <FormLabel>Job Description</FormLabel>
                <FormControl>
                  <Textarea 
                    rows={4} 
                    placeholder="Paste the job description here..." 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="sm:col-span-6">
            <FormLabel htmlFor="tags">Tags</FormLabel>
            <div className="mt-1 flex rounded-md">
              <Input
                type="text"
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="React, JavaScript, Remote..."
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button 
                type="button" 
                variant="secondary" 
                className="ml-2"
                onClick={addTag}
              >
                Add
              </Button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedTags.map((tag) => (
                <div
                  key={tag}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 text-primary-600 hover:text-primary-900 focus:outline-none"
                  >
                    <span className="material-icons text-xs">close</span>
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2">
              <AiTagSuggestion 
                jobDescription={form.watch('jobDescription')} 
                onSuggest={handleTagsFromAI} 
              />
            </div>
          </div>

          <FormField
            control={form.control}
            name="cvId"
            render={({ field }) => (
              <FormItem className="sm:col-span-6">
                <FormLabel>Associated CV</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))}
                  defaultValue={field.value?.toString() || "none"}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a CV" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {cvs?.map((cv: any) => (
                      <SelectItem key={cv.id} value={cv.id.toString()}>
                        {cv.filename}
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
              <FormItem className="sm:col-span-6">
                <FormLabel>Notes</FormLabel>
                <FormControl>
                  <Textarea 
                    rows={3} 
                    placeholder="Add any personal notes about this job..." 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="pt-5">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              className="mr-3"
              onClick={() => navigate('/jobs')}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <span className="material-icons animate-spin mr-2">refresh</span>
              ) : null}
              {jobId ? 'Update' : 'Save'}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default JobForm;
