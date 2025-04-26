import { useState } from 'react';
import { CV } from '@shared/schema';
import { getCvFeedback, CvFeedback } from '@/lib/openai';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { hasOpenAIApiKey } from '@/lib/openai';

interface CvAnalysisProps {
  cv: CV;
}

const CvAnalysis: React.FC<CvAnalysisProps> = ({ cv }) => {
  const [feedback, setFeedback] = useState<CvFeedback | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addressedItems, setAddressedItems] = useState<Record<string, boolean>>({});
  
  const hasApiKey = hasOpenAIApiKey();

  const handleGetFeedback = async () => {
    if (!hasApiKey) {
      setError("OpenAI API key is not set. Please add your API key in the Settings page.");
      return;
    }
    
    if (!cv.content) {
      setError("CV content is not available for analysis.");
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const result = await getCvFeedback(cv.content);
      setFeedback(result);
      
      // Initialize all feedback items as not addressed
      const initialAddressedState: Record<string, boolean> = {};
      
      for (const category in result) {
        if (Array.isArray(result[category as keyof CvFeedback])) {
          (result[category as keyof CvFeedback] as string[]).forEach((item, index) => {
            initialAddressedState[`${category}-${index}`] = false;
          });
        }
      }
      
      setAddressedItems(initialAddressedState);
    } catch (err) {
      setError(`Failed to analyze CV: ${(err as Error).message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleAddressed = (key: string) => {
    setAddressedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Count addressed items per category
  const getAddressedCount = (category: keyof CvFeedback): { addressed: number, total: number } => {
    if (!feedback) return { addressed: 0, total: 0 };
    
    const items = feedback[category];
    if (!Array.isArray(items)) return { addressed: 0, total: 0 };
    
    const total = items.length;
    let addressed = 0;
    
    items.forEach((_, index) => {
      if (addressedItems[`${category}-${index}`]) {
        addressed++;
      }
    });
    
    return { addressed, total };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CV Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasApiKey && (
          <Alert className="mb-4">
            <AlertDescription>
              OpenAI API key is not set. Please add your API key in the Settings page to use the CV analysis feature.
            </AlertDescription>
          </Alert>
        )}
        
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {!feedback ? (
          <div className="text-center py-6">
            <p className="text-gray-600 mb-4">
              Get AI-powered feedback on your CV to improve your chances of landing interviews.
            </p>
            <Button 
              onClick={handleGetFeedback} 
              disabled={isAnalyzing || !hasApiKey}
            >
              {isAnalyzing ? (
                <>
                  <span className="material-icons animate-spin mr-2">refresh</span>
                  Analyzing...
                </>
              ) : (
                <>
                  <span className="material-icons mr-2">analytics</span>
                  Analyze CV
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Accordion type="multiple" defaultValue={['clarity']}>
              <AccordionItem value="clarity">
                <AccordionTrigger>
                  <div className="flex items-center">
                    <span>Clarity & Readability</span>
                    <span className="ml-2 text-xs bg-primary-100 text-primary rounded-full px-2">
                      {getAddressedCount('clarity').addressed}/{getAddressedCount('clarity').total}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {feedback.clarity.map((item, index) => (
                      <li key={`clarity-${index}`} className="flex items-start">
                        <Checkbox 
                          id={`clarity-${index}`}
                          checked={addressedItems[`clarity-${index}`]}
                          onCheckedChange={() => toggleAddressed(`clarity-${index}`)}
                          className="mt-1 mr-2"
                        />
                        <label 
                          htmlFor={`clarity-${index}`}
                          className={`text-sm ${addressedItems[`clarity-${index}`] ? 'line-through text-gray-400' : 'text-gray-700'}`}
                        >
                          {item}
                        </label>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="impact">
                <AccordionTrigger>
                  <div className="flex items-center">
                    <span>Impact & Effectiveness</span>
                    <span className="ml-2 text-xs bg-primary-100 text-primary rounded-full px-2">
                      {getAddressedCount('impact').addressed}/{getAddressedCount('impact').total}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {feedback.impact.map((item, index) => (
                      <li key={`impact-${index}`} className="flex items-start">
                        <Checkbox 
                          id={`impact-${index}`}
                          checked={addressedItems[`impact-${index}`]}
                          onCheckedChange={() => toggleAddressed(`impact-${index}`)}
                          className="mt-1 mr-2"
                        />
                        <label 
                          htmlFor={`impact-${index}`}
                          className={`text-sm ${addressedItems[`impact-${index}`] ? 'line-through text-gray-400' : 'text-gray-700'}`}
                        >
                          {item}
                        </label>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="ats">
                <AccordionTrigger>
                  <div className="flex items-center">
                    <span>ATS Compatibility</span>
                    <span className="ml-2 text-xs bg-primary-100 text-primary rounded-full px-2">
                      {getAddressedCount('atsCompatibility').addressed}/{getAddressedCount('atsCompatibility').total}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {feedback.atsCompatibility.map((item, index) => (
                      <li key={`atsCompatibility-${index}`} className="flex items-start">
                        <Checkbox 
                          id={`atsCompatibility-${index}`}
                          checked={addressedItems[`atsCompatibility-${index}`]}
                          onCheckedChange={() => toggleAddressed(`atsCompatibility-${index}`)}
                          className="mt-1 mr-2"
                        />
                        <label 
                          htmlFor={`atsCompatibility-${index}`}
                          className={`text-sm ${addressedItems[`atsCompatibility-${index}`] ? 'line-through text-gray-400' : 'text-gray-700'}`}
                        >
                          {item}
                        </label>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="improvements">
                <AccordionTrigger>
                  <div className="flex items-center">
                    <span>General Improvements</span>
                    <span className="ml-2 text-xs bg-primary-100 text-primary rounded-full px-2">
                      {getAddressedCount('improvements').addressed}/{getAddressedCount('improvements').total}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {feedback.improvements.map((item, index) => (
                      <li key={`improvements-${index}`} className="flex items-start">
                        <Checkbox 
                          id={`improvements-${index}`}
                          checked={addressedItems[`improvements-${index}`]}
                          onCheckedChange={() => toggleAddressed(`improvements-${index}`)}
                          className="mt-1 mr-2"
                        />
                        <label 
                          htmlFor={`improvements-${index}`}
                          className={`text-sm ${addressedItems[`improvements-${index}`] ? 'line-through text-gray-400' : 'text-gray-700'}`}
                        >
                          {item}
                        </label>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="grammar">
                <AccordionTrigger>
                  <div className="flex items-center">
                    <span>Grammar & Typos</span>
                    <span className="ml-2 text-xs bg-primary-100 text-primary rounded-full px-2">
                      {getAddressedCount('grammar').addressed}/{getAddressedCount('grammar').total}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2">
                    {feedback.grammar.length === 0 ? (
                      <li className="text-sm text-gray-600 italic">No grammar or typo issues found. Great job!</li>
                    ) : (
                      feedback.grammar.map((item, index) => (
                        <li key={`grammar-${index}`} className="flex items-start">
                          <Checkbox 
                            id={`grammar-${index}`}
                            checked={addressedItems[`grammar-${index}`]}
                            onCheckedChange={() => toggleAddressed(`grammar-${index}`)}
                            className="mt-1 mr-2"
                          />
                          <label 
                            htmlFor={`grammar-${index}`}
                            className={`text-sm ${addressedItems[`grammar-${index}`] ? 'line-through text-gray-400' : 'text-gray-700'}`}
                          >
                            {item}
                          </label>
                        </li>
                      ))
                    )}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            
            <div className="border-t pt-4">
              <Button 
                onClick={handleGetFeedback} 
                variant="outline"
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <span className="material-icons animate-spin mr-2">refresh</span>
                ) : (
                  <span className="material-icons mr-2">refresh</span>
                )}
                Refresh Analysis
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                After making changes to your CV, upload the new version and get a fresh analysis.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CvAnalysis;
