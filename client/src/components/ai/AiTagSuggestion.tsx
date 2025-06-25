import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { suggestTags } from '@/lib/openai';
import { hasOpenAIApiKey } from '@/lib/openai';
import { useToast } from '@/hooks/use-toast';

interface AiTagSuggestionProps {
  jobDescription: string;
  onSuggest: (tags: string[]) => void;
}

const AiTagSuggestion: React.FC<AiTagSuggestionProps> = ({ jobDescription, onSuggest }) => {
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();
  const hasApiKey = hasOpenAIApiKey();

  const handleSuggestTags = async () => {
    if (!jobDescription.trim()) {
      toast({
        title: 'Job Description Required',
        description: 'Please enter a job description to suggest tags.',
        variant: 'destructive',
      });
      return;
    }

    if (!hasApiKey) {
      toast({
        title: 'API Key Required',
        description: 'Please add your OpenAI API key in Settings to use this feature.',
        variant: 'destructive',
      });
      return;
    }

    setIsSuggesting(true);

    try {
      const suggestedTags = await suggestTags(jobDescription);
      console.log('Suggested tags response:', suggestedTags);
      
      if (suggestedTags && suggestedTags.length > 0) {
        onSuggest(suggestedTags);
        toast({
          title: 'Tags Suggested',
          description: `${suggestedTags.length} tags suggested based on the job description.`,
        });
      } else {
        toast({
          title: 'No Tags Found',
          description: 'No relevant tags could be extracted from the job description.',
        });
      }
    } catch (error) {
      console.error('Error suggesting tags:', error);
      toast({
        title: 'Error',
        description: `Failed to suggest tags: ${(error as Error).message}`,
        variant: 'destructive',
      });
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="inline-flex items-center"
      onClick={handleSuggestTags}
      disabled={isSuggesting || !jobDescription.trim() || !hasApiKey}
    >
      {isSuggesting ? (
        <span className="material-icons animate-spin text-xs mr-1">refresh</span>
      ) : (
        <span className="material-icons text-xs mr-1">smart_toy</span>
      )}
      {isSuggesting ? 'Suggesting...' : 'Suggest Tags with AI'}
    </Button>
  );
};

export default AiTagSuggestion;
