import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { InterviewSession, JobWithTags } from '@shared/schema';
import { useLocation } from 'wouter';

interface InterviewSessionCardProps {
  session: InterviewSession;
  jobs: JobWithTags[];
}

export default function InterviewSessionCard({ session, jobs }: InterviewSessionCardProps) {
  const [, navigate] = useLocation();
  
  const job = jobs.find(j => j.id === session.jobId);
  const sessionTypeLabels = {
    'behavioral': 'Behavioral',
    'technical': 'Technical',
    'case-study': 'Case Study',
    'mixed': 'Mixed'
  };

  const difficultyColors = {
    'easy': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'hard': 'bg-red-100 text-red-800'
  };

  const statusColors = {
    'active': 'bg-blue-100 text-blue-800',
    'completed': 'bg-green-100 text-green-800',
    'paused': 'bg-yellow-100 text-yellow-800'
  };

  const formatDuration = (start: string, end?: string) => {
    const startTime = new Date(start);
    const endTime = end ? new Date(end) : new Date();
    const diff = Math.floor((endTime.getTime() - startTime.getTime()) / 60000); // minutes
    
    if (diff < 60) return `${diff}m`;
    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">
              {sessionTypeLabels[session.sessionType as keyof typeof sessionTypeLabels]} Session
            </CardTitle>
            {job && (
              <p className="text-sm text-gray-600 mt-1">
                {job.roleTitle} at {job.companyName}
              </p>
            )}
          </div>
          <Badge className={statusColors[session.status as keyof typeof statusColors]}>
            {session.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Duration:</span>
          <span>{formatDuration(session.startTime, session.endTime)}</span>
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Started:</span>
          <span>{new Date(session.startTime).toLocaleDateString()}</span>
        </div>
        
        {session.overallRating && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Rating:</span>
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <span 
                  key={i} 
                  className={`material-icons text-sm ${
                    i < session.overallRating! ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                >
                  star
                </span>
              ))}
              <span className="ml-1">({session.overallRating}/5)</span>
            </div>
          </div>
        )}
        
        <div className="flex gap-2 pt-2">
          {session.status === 'active' ? (
            <Button 
              className="flex-1"
              onClick={() => navigate(`/interview-session/${session.id}`)}
            >
              <span className="material-icons mr-2">play_arrow</span>
              Continue
            </Button>
          ) : (
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => navigate(`/interview-session/${session.id}`)}
            >
              <span className="material-icons mr-2">visibility</span>
              Review
            </Button>
          )}
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate(`/interview-session/${session.id}/edit`)}
          >
            <span className="material-icons">edit</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}