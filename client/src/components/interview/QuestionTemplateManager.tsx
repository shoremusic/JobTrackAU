import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionTemplate } from '@shared/schema';

export default function QuestionTemplateManager() {
  const [selectedCategory, setSelectedCategory] = useState<string>('behavioral');

  const { data: templates, isLoading } = useQuery<QuestionTemplate[]>({
    queryKey: ['/api/question-templates'],
  });

  const categorizedTemplates = templates?.filter(t => t.category === selectedCategory) || [];

  const difficultyColors = {
    'easy': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'hard': 'bg-red-100 text-red-800'
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white shadow rounded-lg p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Question Bank</h3>
        <Button>
          <span className="material-icons mr-2">add</span>
          Add Question
        </Button>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList>
          <TabsTrigger value="behavioral">Behavioral</TabsTrigger>
          <TabsTrigger value="technical">Technical</TabsTrigger>
          <TabsTrigger value="case-study">Case Study</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4">
          {categorizedTemplates.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <span className="material-icons text-gray-400 text-6xl mb-4">quiz</span>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Available</h3>
                <p className="text-gray-500 mb-4">
                  No {selectedCategory} questions in the bank yet.
                </p>
                <Button>
                  <span className="material-icons mr-2">add</span>
                  Add First Question
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {categorizedTemplates.map((template) => (
                <Card key={template.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-base leading-relaxed">
                          {template.question}
                        </CardTitle>
                        {template.subcategory && (
                          <p className="text-sm text-gray-600 mt-1">
                            {template.subcategory}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Badge className={difficultyColors[template.difficulty as keyof typeof difficultyColors]}>
                          {template.difficulty}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  
                  {template.expectedAnswer && (
                    <CardContent className="pt-0">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Expected Answer Guidelines:</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {template.expectedAnswer}
                        </p>
                      </div>
                      
                      {template.tags && template.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {template.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}