import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

// Form validation schema
const formSchema = z.object({
  version: z.string().optional(),
  file: z.instanceof(FileList).refine(files => files.length === 1, {
    message: 'Please select a file',
  }),
});

type FormValues = z.infer<typeof formSchema>;

interface CvUploadProps {
  onSuccess: () => void;
}

const CvUpload: React.FC<CvUploadProps> = ({ onSuccess }) => {
  const { toast } = useToast();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Form initialization
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      version: '',
    },
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      setIsUploading(true);
      setUploadProgress(10); // Start progress

      const formData = new FormData();
      formData.append('file', data.file[0]);
      if (data.version) {
        formData.append('version', data.version);
      }

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const increment = Math.floor(Math.random() * 10) + 5;
          const newProgress = Math.min(prev + increment, 90);
          return newProgress;
        });
      }, 500);

      try {
        const response = await fetch('/api/cvs', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });

        clearInterval(progressInterval);
        setUploadProgress(100);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ message: response.statusText }));
          throw new Error(errorData.message || response.statusText);
        }

        return await response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      } finally {
        setTimeout(() => {
          setIsUploading(false);
        }, 500);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cvs'] });
      toast({
        title: 'Success',
        description: 'CV uploaded successfully',
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: `Failed to upload CV: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Form submission handler
  const onSubmit = (values: FormValues) => {
    uploadMutation.mutate(values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="file"
          render={({ field: { onChange, value, ...rest } }) => (
            <FormItem>
              <FormLabel>CV File</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={(e) => onChange(e.target.files)}
                  disabled={isUploading}
                  {...rest}
                />
              </FormControl>
              <p className="text-xs text-gray-500">
                Accepted formats: PDF, DOCX. Maximum size: 10MB.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="version"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Version Label (Optional)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="e.g., Tech_Lead_CV_v2, General_Purpose_CV"
                  disabled={isUploading}
                  {...field}
                />
              </FormControl>
              <p className="text-xs text-gray-500">
                Add a label to help you identify different versions of your CV.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {isUploading && (
          <div className="space-y-2">
            <Progress value={uploadProgress} />
            <p className="text-xs text-gray-500 text-center">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        <div className="flex justify-end space-x-2">
          <Button
            type="button"
            variant="outline"
            onClick={onSuccess}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isUploading}
          >
            {isUploading ? (
              <span className="material-icons animate-spin mr-2">refresh</span>
            ) : (
              <span className="material-icons mr-2">upload</span>
            )}
            Upload
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CvUpload;
