import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useLocation } from 'wouter';
import { InterviewSession, JobWithTags } from '@shared/schema';
import InterviewSessionCard from '@/components/interview/InterviewSessionCard';
import CreateSessionDialog from '@/components/interview/CreateSessionDialog';
import QuestionTemplateManager from '@/components/interview/QuestionTemplateManager';

export default function InterviewPrep() {
  const [, navigate] = useLocation();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const { data: sessions, isLoading: sessionsLoading } = useQuery<InterviewSession[]>({
    queryKey: ['/api/interview-sessions'],
  });

  const { data: jobs } = useQuery<JobWithTags[]>({
    queryKey: ['/api/jobs'],
  });

  const activeSessions = sessions?.filter(s => s.status === 'active') || [];
  const completedSessions = sessions?.filter(s => s.status === 'completed') || [];

  if (sessionsLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white shadow rounded-lg p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Interview Preparation</h1>
          <p className="text-gray-600 mt-1">Practice with mock interviews and improve your skills</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <span className="material-icons mr-2">add</span>
          New Session
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">
            Active Sessions
            {activeSessions.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeSessions.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="templates">Question Bank</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {activeSessions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <span className="material-icons text-gray-400 text-6xl mb-4">psychology</span>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Sessions</h3>
                <p className="text-gray-500 mb-4">Start your first mock interview session to begin practicing</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <span className="material-icons mr-2">add</span>
                  Create Session
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeSessions.map((session) => (
                <InterviewSessionCard 
                  key={session.id} 
                  session={session} 
                  jobs={jobs || []}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          {completedSessions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <span className="material-icons text-gray-400 text-6xl mb-4">history</span>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Completed Sessions</h3>
                <p className="text-gray-500">Complete some interview sessions to see your progress here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedSessions.map((session) => (
                <InterviewSessionCard 
                  key={session.id} 
                  session={session} 
                  jobs={jobs || []}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <QuestionTemplateManager />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sessions?.length || 0}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedSessions.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {completedSessions.length > 0 
                    ? (completedSessions.reduce((acc, s) => acc + (s.overallRating || 0), 0) / completedSessions.length).toFixed(1)
                    : '—'
                  }
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {sessions?.filter(s => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(s.startTime) >= weekAgo;
                  }).length || 0}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <CreateSessionDialog 
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        jobs={jobs || []}
      />
    </div>
  );
}