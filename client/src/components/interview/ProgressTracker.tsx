import { useState, useEffect } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface ProgressTrackerProps {
  totalQuestions: number;
  completedQuestions: number;
  currentDifficulty: string;
  averageScore: number;
}

export default function ProgressTracker({ 
  totalQuestions, 
  completedQuestions, 
  currentDifficulty,
  averageScore 
}: ProgressTrackerProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  const progressPercentage = (completedQuestions / totalQuestions) * 100;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progressPercentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [progressPercentage]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600">
                {completedQuestions} of {totalQuestions} completed
              </span>
            </div>
            <Progress 
              value={animatedProgress} 
              className="h-3"
            />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Current Difficulty */}
            <div className="text-center">
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Current Difficulty</p>
                <Badge 
                  className={`${getDifficultyColor(currentDifficulty)} text-white`}
                >
                  {currentDifficulty}
                </Badge>
              </div>
            </div>

            {/* Average Score */}
            <div className="text-center">
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Average Score</p>
                <div className={`text-2xl font-bold ${getScoreColor(averageScore)}`}>
                  {averageScore.toFixed(1)}/5
                </div>
              </div>
            </div>
          </div>

          {/* Performance Indicators */}
          <div className="flex justify-center space-x-2">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className={`h-2 w-8 rounded-full transition-all duration-500 ${
                  index < Math.floor(averageScore)
                    ? 'bg-green-500'
                    : index < averageScore
                    ? 'bg-yellow-500'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}