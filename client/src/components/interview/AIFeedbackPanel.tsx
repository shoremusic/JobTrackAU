import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { analyzeAnswer, AnswerFeedback } from '@/lib/openai';

interface AIFeedbackPanelProps {
  question: string;
  userAnswer: string;
  expectedAnswer: string;
  keywords: string[];
  onFeedbackReceived: (feedback: AnswerFeedback) => void;
}

export default function AIFeedbackPanel({ 
  question, 
  userAnswer, 
  expectedAnswer, 
  keywords,
  onFeedbackReceived 
}: AIFeedbackPanelProps) {
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!userAnswer.trim()) {
      setError('Please provide an answer before requesting feedback.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const result = await analyzeAnswer(question, userAnswer, expectedAnswer, keywords);
      setFeedback(result);
      onFeedbackReceived(result);
    } catch (error) {
      console.error('Error analyzing answer:', error);
      setError(`Failed to analyze answer: ${(error as Error).message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 4) return 'Excellent';
    if (score >= 3) return 'Good';
    if (score >= 2) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>AI Feedback</span>
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !userAnswer.trim()}
            size="sm"
          >
            {isAnalyzing ? (
              <>
                <span className="material-icons animate-spin mr-1 text-sm">refresh</span>
                Analyzing...
              </>
            ) : (
              <>
                <span className="material-icons mr-1 text-sm">psychology</span>
                Get AI Feedback
              </>
            )}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!feedback && !isAnalyzing && (
          <div className="text-center py-8 text-gray-500">
            <span className="material-icons text-4xl mb-2 block">psychology</span>
            <p>Provide your answer and click "Get AI Feedback" for detailed analysis</p>
          </div>
        )}

        {feedback && (
          <div className="space-y-6">
            {/* Score Overview */}
            <div className="text-center space-y-2">
              <div className={`text-3xl font-bold ${getScoreColor(feedback.score)}`}>
                {feedback.score}/5
              </div>
              <Badge className={getScoreColor(feedback.score).replace('text-', 'bg-').replace('-600', '-100')}>
                {getScoreLabel(feedback.score)}
              </Badge>
              <Progress value={feedback.score * 20} className="h-2" />
            </div>

            {/* Detailed Feedback */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-medium text-green-700 mb-2 flex items-center">
                  <span className="material-icons text-sm mr-1">thumb_up</span>
                  Strengths
                </h4>
                {feedback.strengths.length > 0 ? (
                  <ul className="space-y-1">
                    {feedback.strengths.map((strength, index) => (
                      <li key={index} className="text-sm text-gray-700 flex items-start">
                        <span className="text-green-500 mr-2">•</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic">No specific strengths identified.</p>
                )}
              </div>

              <div>
                <h4 className="font-medium text-orange-700 mb-2 flex items-center">
                  <span className="material-icons text-sm mr-1">trending_up</span>
                  Areas for Improvement
                </h4>
                {feedback.improvements.length > 0 ? (
                  <ul className="space-y-1">
                    {feedback.improvements.map((improvement, index) => (
                      <li key={index} className="text-sm text-gray-700 flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        {improvement}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500 italic">No specific improvements suggested.</p>
                )}
              </div>
            </div>

            {/* Keywords Used */}
            {feedback.keywords.length > 0 && (
              <div>
                <h4 className="font-medium text-blue-700 mb-2 flex items-center">
                  <span className="material-icons text-sm mr-1">key</span>
                  Keywords You Mentioned
                </h4>
                <div className="flex flex-wrap gap-2">
                  {feedback.keywords.map((keyword, index) => (
                    <Badge key={index} variant="outline" className="bg-blue-50">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Overall Assessment */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-700 mb-2 flex items-center">
                <span className="material-icons text-sm mr-1">assessment</span>
                Overall Assessment
              </h4>
              <p className="text-sm text-gray-700">{feedback.overall}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}