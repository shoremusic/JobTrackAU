import { useState, useEffect } from 'react';
import { JobWithTags } from '@shared/schema';
import { generateJobSummary, getAIContent, saveAIContent } from '@/lib/openai';
import { hasOpenAIApiKey } from '@/lib/openai';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

interface JobSummaryProps {
  job: JobWithTags;
}

const JobSummary: React.FC<JobSummaryProps> = ({ job }) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEdited, setIsEdited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const hasApiKey = hasOpenAIApiKey();

  // Fetch existing summary on mount
  useEffect(() => {
    const fetchSummary = async () => {
      if (job.id) {
        setIsLoading(true);
        setError(null);
        try {
          console.log('Fetching summary for job ID:', job.id);
          const existingSummary = await getAIContent(job.id, 'summary');
          console.log('Fetched summary:', existingSummary);
          if (existingSummary) {
            setSummary(existingSummary);
            setIsEdited(false);
          } else {
            setSummary(null);
          }
        } catch (error) {
          console.error('Error fetching summary:', error);
          setError(`Failed to load existing summary: ${(error as Error).message}`);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchSummary();
  }, [job.id]);

  const handleGenerateSummary = async () => {
    if (!job.jobDescription) {
      setError('Job description is required to generate a summary.');
      return;
    }

    if (!hasApiKey) {
      setError('OpenAI API key is not set. Please add your API key in the Settings page.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const generatedSummary = await generateJobSummary(job.jobDescription);
      setSummary(generatedSummary);
      setIsEdited(true); // Mark as edited but not saved
      
      toast({
        title: 'Summary Generated',
        description: 'Job summary has been generated. Click Save to persist it.',
      });
    } catch (error) {
      console.error('Error generating summary:', error);
      setError(`Failed to generate summary: ${(error as Error).message}`);
      toast({
        title: 'Error',
        description: `Failed to generate summary: ${(error as Error).message}`,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveSummary = async () => {
    if (!summary) return;

    setIsSaving(true);
    try {
      console.log('Saving summary for job ID:', job.id);
      await saveAIContent(job.id, 'summary', summary);
      setIsEdited(false);
      
      // Immediately verify the save worked by fetching
      const savedSummary = await getAIContent(job.id, 'summary');
      console.log('Verification - saved summary:', savedSummary);
      
      toast({
        title: 'Summary Saved',
        description: 'Job summary has been saved successfully.',
      });
    } catch (error) {
      console.error('Error saving summary:', error);
      toast({
        title: 'Error',
        description: `Failed to save summary: ${(error as Error).message}`,
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Job Summary</span>
          {summary && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleGenerateSummary}
              disabled={isGenerating}
            >
              <span className="material-icons text-sm mr-1">refresh</span>
              Regenerate
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasApiKey && (
          <Alert className="mb-4">
            <AlertDescription>
              OpenAI API key is not set. Please add your API key in the Settings page to use this feature.
            </AlertDescription>
          </Alert>
        )}
        
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : summary ? (
          <div className="space-y-4">
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-line">{summary}</p>
            </div>
            {isEdited && (
              <div className="flex gap-2 pt-2 border-t">
                <Button 
                  onClick={handleSaveSummary}
                  disabled={isSaving}
                  size="sm"
                >
                  {isSaving ? (
                    <>
                      <span className="material-icons animate-spin mr-1 text-sm">refresh</span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <span className="material-icons mr-1 text-sm">save</span>
                      Save Summary
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setSummary(null);
                    setIsEdited(false);
                  }}
                  disabled={isSaving}
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-gray-600 mb-4">
              Generate a concise summary of the job description to quickly understand the key requirements and responsibilities.
            </p>
            <Button 
              onClick={handleGenerateSummary}
              disabled={isGenerating || !hasApiKey || !job.jobDescription}
            >
              {isGenerating ? (
                <>
                  <span className="material-icons animate-spin mr-2">refresh</span>
                  Generating...
                </>
              ) : (
                <>
                  <span className="material-icons mr-2">summarize</span>
                  Generate Summary
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default JobSummary;