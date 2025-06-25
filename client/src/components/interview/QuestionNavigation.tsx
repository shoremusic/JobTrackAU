import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InterviewQuestion } from '@shared/schema';

interface QuestionNavigationProps {
  questions: InterviewQuestion[];
  currentIndex: number;
  onQuestionSelect: (index: number) => void;
}

export default function QuestionNavigation({ 
  questions, 
  currentIndex, 
  onQuestionSelect 
}: QuestionNavigationProps) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">Questions Progress</h3>
        <Badge variant="outline">
          {currentIndex + 1} of {questions.length}
        </Badge>
      </div>
      
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {questions.map((question, index) => (
          <Button
            key={question.id}
            variant={index === currentIndex ? "default" : "outline"}
            size="sm"
            className={`h-8 w-8 p-0 ${
              question.isCompleted 
                ? 'bg-green-100 text-green-800 border-green-300' 
                : question.userAnswer 
                ? 'bg-blue-100 text-blue-800 border-blue-300'
                : ''
            }`}
            onClick={() => onQuestionSelect(index)}
          >
            {index + 1}
            {question.isCompleted && (
              <span className="material-icons text-xs ml-1">check</span>
            )}
          </Button>
        ))}
      </div>
      
      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>Completed: {questions.filter(q => q.isCompleted).length}</span>
        <span>Answered: {questions.filter(q => q.userAnswer).length}</span>
      </div>
    </div>
  );
}