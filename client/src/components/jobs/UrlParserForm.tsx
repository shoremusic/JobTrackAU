import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Skeleton } from '@/components/ui/skeleton';

interface UrlParserFormProps {
  onParsedData: (data: any) => void;
}

const UrlParserForm: React.FC<UrlParserFormProps> = ({ onParsedData }) => {
  const [url, setUrl] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a URL',
        variant: 'destructive',
      });
      return;
    }

    setIsParsing(true);
    setParseError(null);

    try {
      const res = await apiRequest('POST', '/api/parse-job-url', { url });
      const data = await res.json();
      
      if (data.parsed) {
        onParsedData(data.data);
        toast({
          title: 'Success',
          description: 'Job details extracted successfully',
        });
      } else {
        setParseError(data.message || 'Failed to parse URL');
        toast({
          title: 'Warning',
          description: data.message || 'Failed to parse URL',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error parsing URL:', error);
      setParseError('Failed to parse URL. Please try again or enter details manually.');
      toast({
        title: 'Error',
        description: 'Failed to parse URL. Please try again or enter details manually.',
        variant: 'destructive',
      });
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add from URL</CardTitle>
        <CardDescription>
          Paste a job URL from LinkedIn or Seek to automatically extract information.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="mt-2 sm:flex sm:items-center">
          <div className="w-full sm:max-w-xs">
            <label htmlFor="url" className="sr-only">Job URL</label>
            <Input 
              type="text" 
              id="url" 
              value={url} 
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.linkedin.com/jobs/view/..." 
              disabled={isParsing}
            />
          </div>
          <Button 
            type="submit" 
            className="mt-3 w-full sm:mt-0 sm:ml-3 sm:w-auto" 
            disabled={isParsing}
          >
            {isParsing ? (
              <>
                <span className="material-icons animate-spin mr-2">refresh</span>
                Extracting...
              </>
            ) : 'Extract'}
          </Button>
        </form>

        {isParsing && (
          <div className="mt-4">
            <p className="text-sm text-gray-500 mb-2">Analyzing URL...</p>
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}

        {parseError && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-md">
            <p className="font-medium">Error</p>
            <p>{parseError}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UrlParserForm;
