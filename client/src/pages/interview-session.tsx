import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { InterviewSessionWithQuestions, InterviewQuestion } from '@shared/schema';
import InterviewTimer from '@/components/interview/InterviewTimer';
import QuestionNavigation from '@/components/interview/QuestionNavigation';
import VoiceRecorder from '@/components/interview/VoiceRecorder';
import ProgressTracker from '@/components/interview/ProgressTracker';
import AIFeedbackPanel from '@/components/interview/AIFeedbackPanel';
import { AnswerFeedback } from '@/lib/openai';

export default function InterviewSessionPage() {
  const [, params] = useRoute('/interview-session/:id');
  const sessionId = parseInt(params?.id || '0');
  const { toast } = useToast();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [showAIFeedback, setShowAIFeedback] = useState(false);
  const [questionScores, setQuestionScores] = useState<{[key: number]: number}>({});

  const { data: session, isLoading } = useQuery<InterviewSessionWithQuestions>({
    queryKey: ['/api/interview-sessions', sessionId],
    enabled: !!sessionId,
  });

  const updateAnswerMutation = useMutation({
    mutationFn: async ({ questionId, answer }: { questionId: number; answer: string }) => {
      return await apiRequest(`/api/interview-questions/${questionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ userAnswer: answer }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/interview-sessions', sessionId] });
    },
  });

  const completeQuestionMutation = useMutation({
    mutationFn: async (questionId: number) => {
      return await apiRequest(`/api/interview-questions/${questionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: true }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/interview-sessions', sessionId] });
    },
  });

  const generateQuestionsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/interview-sessions/${sessionId}/generate-questions`, {
        method: 'POST',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/interview-sessions', sessionId] });
      toast({
        title: 'Questions Generated',
        description: 'Interview questions have been generated for this session.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate questions',
        variant: 'destructive',
      });
    },
  });

  useEffect(() => {
    if (session && session.status === 'active' && !sessionStartTime) {
      setSessionStartTime(new Date());
    }
  }, [session, sessionStartTime]);

  useEffect(() => {
    if (session?.questions && session.questions.length > 0) {
      const currentQuestion = session.questions[currentQuestionIndex];
      if (currentQuestion?.userAnswer) {
        setUserAnswer(currentQuestion.userAnswer);
      } else {
        setUserAnswer('');
      }
    }
  }, [currentQuestionIndex, session?.questions]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="text-center py-12">
            <span className="material-icons text-gray-400 text-6xl mb-4">error</span>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Session Not Found</h3>
            <p className="text-gray-500">The interview session you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = session.questions?.[currentQuestionIndex];
  const hasQuestions = session.questions && session.questions.length > 0;

  const handleSaveAnswer = () => {
    if (currentQuestion && userAnswer.trim()) {
      updateAnswerMutation.mutate({
        questionId: currentQuestion.id,
        answer: userAnswer.trim(),
      });
    }
  };

  const handleCompleteQuestion = () => {
    if (currentQuestion) {
      handleSaveAnswer();
      completeQuestionMutation.mutate(currentQuestion.id);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < (session.questions?.length || 0) - 1) {
      handleSaveAnswer();
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowAIFeedback(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      handleSaveAnswer();
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setShowAIFeedback(false);
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    setUserAnswer(prev => prev + (prev ? ' ' : '') + transcript);
  };

  const handleToggleRecording = () => {
    setIsRecording(prev => !prev);
  };

  const handleFeedbackReceived = (feedback: AnswerFeedback) => {
    if (currentQuestion) {
      setQuestionScores(prev => ({
        ...prev,
        [currentQuestion.id]: feedback.score
      }));
    }
  };

  // Calculate progress metrics
  const completedQuestions = session.questions?.filter(q => q.isCompleted).length || 0;
  const totalQuestions = session.questions?.length || 0;
  const averageScore = Object.values(questionScores).length > 0 
    ? Object.values(questionScores).reduce((a, b) => a + b, 0) / Object.values(questionScores).length 
    : 0;

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold">Interview Session</h1>
          <p className="text-gray-600">
            {session.sessionType.charAt(0).toUpperCase() + session.sessionType.slice(1)} Interview
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className={session.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
            {session.status}
          </Badge>
          {sessionStartTime && <InterviewTimer startTime={sessionStartTime} />}
        </div>
      </div>

      {!hasQuestions ? (
        <Card>
          <CardContent className="text-center py-12">
            <span className="material-icons text-gray-400 text-6xl mb-4">psychology</span>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Generated</h3>
            <p className="text-gray-500 mb-4">
              Generate interview questions to start your practice session.
            </p>
            <Button 
              onClick={() => generateQuestionsMutation.mutate()}
              disabled={generateQuestionsMutation.isPending}
            >
              {generateQuestionsMutation.isPending ? 'Generating...' : 'Generate Questions'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Progress Tracker */}
          <ProgressTracker
            totalQuestions={totalQuestions}
            completedQuestions={completedQuestions}
            currentDifficulty={currentQuestion?.difficulty || 'medium'}
            averageScore={averageScore}
          />

          <QuestionNavigation
            questions={session.questions}
            currentIndex={currentQuestionIndex}
            onQuestionSelect={(index) => {
              setCurrentQuestionIndex(index);
              setShowAIFeedback(false);
            }}
          />

          {currentQuestion && (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg leading-relaxed">
                    {currentQuestion.question}
                  </CardTitle>
                  <div className="flex gap-2 ml-4">
                    <Badge variant="outline">
                      {currentQuestion.questionType}
                    </Badge>
                    <Badge className={
                      currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                      currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {currentQuestion.difficulty}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Your Answer
                    </label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAIFeedback(!showAIFeedback)}
                    >
                      <span className="material-icons mr-1 text-sm">psychology</span>
                      {showAIFeedback ? 'Hide' : 'Show'} AI Feedback
                    </Button>
                  </div>
                  
                  <Textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Type your answer here or use voice recording..."
                    rows={8}
                    className="resize-none"
                  />
                </div>

                {/* Voice Recording */}
                <VoiceRecorder
                  onTranscript={handleVoiceTranscript}
                  isRecording={isRecording}
                  onToggleRecording={handleToggleRecording}
                />

                {/* AI Feedback Panel */}
                {showAIFeedback && (
                  <AIFeedbackPanel
                    question={currentQuestion.question}
                    userAnswer={userAnswer}
                    expectedAnswer={currentQuestion.expectedAnswer || ''}
                    keywords={currentQuestion.keywords || []}
                    onFeedbackReceived={handleFeedbackReceived}
                  />
                )}

                <div className="flex justify-between items-center pt-4">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIndex === 0}
                    >
                      <span className="material-icons mr-2">arrow_back</span>
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleNextQuestion}
                      disabled={currentQuestionIndex === (session.questions?.length || 0) - 1}
                    >
                      Next
                      <span className="material-icons ml-2">arrow_forward</span>
                    </Button>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={handleSaveAnswer}>
                      Save Answer
                    </Button>
                    <Button onClick={handleCompleteQuestion}>
                      <span className="material-icons mr-2">check</span>
                      Complete Question
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}