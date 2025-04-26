import { useState } from 'react';
import { JobWithTags, CV } from '@shared/schema';
import { analyzeJobCvSuitability, SuitabilityResult, hasOpenAIApiKey } from '@/lib/openai';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SuitabilityAnalysisProps {
  job: JobWithTags;
  cvs: CV[];
}

const SuitabilityAnalysis: React.FC<SuitabilityAnalysisProps> = ({ job, cvs }) => {
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);
  const [result, setResult] = useState<SuitabilityResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const hasApiKey = hasOpenAIApiKey();

  const handleAnalyze = async () => {
    if (!selectedCvId) {
      setError('Please select a CV to analyze.');
      return;
    }

    if (!job.jobDescription) {
      setError('Job description is required for analysis.');
      return;
    }

    if (!hasApiKey) {
      setError('OpenAI API key is not set. Please add your API key in the Settings page.');
      return;
    }

    const cv = cvs.find(cv => cv.id.toString() === selectedCvId);
    if (!cv || !cv.content) {
      setError('CV content not available for analysis.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await analyzeJobCvSuitability(job.jobDescription, cv.content);
      setResult(analysisResult);
      
      toast({
        title: 'Analysis Complete',
        description: `Your CV scored ${analysisResult.score}/100 for this job.`,
      });
    } catch (error) {
      console.error('Error analyzing CV:', error);
      setError(`Failed to analyze CV: ${(error as Error).message}`);
      toast({
        title: 'Error',
        description: `Failed to analyze CV: ${(error as Error).message}`,
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Get color for suitability score
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Get background color for progress bar
  const getProgressColor = (score: number): string => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CV-Job Suitability Analysis</CardTitle>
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

        <div className="space-y-4">
          {cvs.length === 0 ? (
            <Alert>
              <AlertDescription>
                You need to upload at least one CV before you can analyze suitability.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select CV to Analyze
                </label>
                <Select
                  value={selectedCvId ?? ""}
                  onValueChange={setSelectedCvId}
                  disabled={isAnalyzing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a CV" />
                  </SelectTrigger>
                  <SelectContent>
                    {cvs.map((cv) => (
                      <SelectItem key={cv.id} value={cv.id.toString()}>
                        {cv.filename}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || !selectedCvId || !hasApiKey}
                className="w-full"
              >
                {isAnalyzing ? (
                  <>
                    <span className="material-icons animate-spin mr-2">refresh</span>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <span className="material-icons mr-2">analytics</span>
                    Analyze Suitability
                  </>
                )}
              </Button>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">Suitability Score</h3>
                <div className={`text-3xl font-bold ${getScoreColor(result.score)}`}>
                  {result.score}/100
                </div>
                <Progress 
                  value={result.score} 
                  className="h-2 mt-2"
                  indicatorClassName={getProgressColor(result.score)}
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium text-sm mb-2">Matching Skills & Keywords</h4>
                  {result.matches.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                      {result.matches.map((match, index) => (
                        <li key={index} className="text-sm text-gray-700">{match}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No matching skills found.</p>
                  )}
                </div>
                
                <div>
                  <h4 className="font-medium text-sm mb-2">Missing Skills & Requirements</h4>
                  {result.missingSkills.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                      {result.missingSkills.map((skill, index) => (
                        <li key={index} className="text-sm text-gray-700">{skill}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No missing skills identified.</p>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm mb-2">Improvement Suggestions</h4>
                {result.suggestions.length > 0 ? (
                  <ul className="list-disc list-inside space-y-1">
                    {result.suggestions.map((suggestion, index) => (
                      <li key={index} className="text-sm text-gray-700">{suggestion}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic">No specific suggestions available.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SuitabilityAnalysis;
