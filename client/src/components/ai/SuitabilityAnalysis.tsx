import { useState, useEffect } from 'react';
import { JobWithTags, CV } from '@shared/schema';
import { analyzeJobCvSuitability, SuitabilityResult, hasOpenAIApiKey, getAIContent, saveAIContent } from '@/lib/openai';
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
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisCache, setAnalysisCache] = useState<Map<string, SuitabilityResult>>(new Map());
  const { toast } = useToast();
  
  const hasApiKey = hasOpenAIApiKey();

  // Generate cache key for job-CV combination
  const getCacheKey = (jobId: number, cvId: string) => `suitability_${jobId}_${cvId}`;

  // Fetch cached analysis when CV selection changes
  useEffect(() => {
    const fetchCachedAnalysis = async () => {
      if (selectedCvId && job.id) {
        setIsLoading(true);
        setError(null);
        
        try {
          const cacheKey = getCacheKey(job.id, selectedCvId);
          
          // Check in-memory cache first
          if (analysisCache.has(cacheKey)) {
            setResult(analysisCache.get(cacheKey)!);
            setIsLoading(false);
            return;
          }

          // Check database cache
          const cachedAnalysis = await getAIContent(job.id, `suitability_cv_${selectedCvId}`);
          if (cachedAnalysis) {
            const parsedResult = JSON.parse(cachedAnalysis) as SuitabilityResult;
            setResult(parsedResult);
            
            // Update in-memory cache
            const newCache = new Map(analysisCache);
            newCache.set(cacheKey, parsedResult);
            setAnalysisCache(newCache);
          } else {
            setResult(null);
          }
        } catch (error) {
          console.error('Error fetching cached analysis:', error);
          setError(`Failed to load cached analysis: ${(error as Error).message}`);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResult(null);
      }
    };

    fetchCachedAnalysis();
  }, [selectedCvId, job.id, analysisCache]);

  const handleAnalyze = async (forceRegenerate = false) => {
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

    // Check if we already have cached results and not forcing regeneration
    const cacheKey = getCacheKey(job.id, selectedCvId);
    if (!forceRegenerate && result) {
      toast({
        title: 'Analysis Available',
        description: 'Using cached analysis results. Click "Regenerate" for fresh analysis.',
      });
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await analyzeJobCvSuitability(job.jobDescription, cv.content);
      setResult(analysisResult);
      
      // Save to database cache
      const cacheType = `suitability_cv_${selectedCvId}`;
      await saveAIContent(job.id, cacheType, JSON.stringify(analysisResult));
      
      // Update in-memory cache
      const newCache = new Map(analysisCache);
      newCache.set(cacheKey, analysisResult);
      setAnalysisCache(newCache);
      
      toast({
        title: 'Analysis Complete',
        description: `Your CV scored ${analysisResult.score}/100 for this job. Results saved for future reference.`,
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
        <CardTitle className="flex justify-between items-center">
          <span>CV-Job Suitability Analysis</span>
          {result && selectedCvId && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleAnalyze(true)}
              disabled={isAnalyzing}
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
                onClick={() => handleAnalyze(false)}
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
                    {result ? 'View Analysis' : 'Analyze Suitability'}
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Show loading spinner when fetching cached results */}
          {isLoading && (
            <div className="flex items-center justify-center py-6">
              <span className="material-icons animate-spin mr-2">refresh</span>
              Loading cached analysis...
            </div>
          )}

          {result && !isLoading && (
            <div className="mt-6 space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">Suitability Score</h3>
                <div className={`text-3xl font-bold ${getScoreColor(result.score)}`}>
                  {result.score}/100
                </div>
                <Progress 
                  value={result.score} 
                  className="h-2 mt-2"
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
