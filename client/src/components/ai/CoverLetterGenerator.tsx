import { useState } from 'react';
import { JobWithTags, CV } from '@shared/schema';
import { generateCoverLetter, CoverLetterInput, hasOpenAIApiKey } from '@/lib/openai';
import { useToast } from '@/hooks/use-toast';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CoverLetterGeneratorProps {
  job: JobWithTags;
  cvs: CV[];
}

const CoverLetterGenerator: React.FC<CoverLetterGeneratorProps> = ({ job, cvs }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCvId, setSelectedCvId] = useState<string | null>(null);
  const [keyStrengths, setKeyStrengths] = useState('');
  const [whyRole, setWhyRole] = useState('');
  const [whyCompany, setWhyCompany] = useState('');
  const [specificAlignment, setSpecificAlignment] = useState('');
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const hasApiKey = hasOpenAIApiKey();

  const handleGenerateCoverLetter = async () => {
    if (!selectedCvId) {
      setError('Please select a CV.');
      return;
    }

    if (!keyStrengths) {
      setError('Please enter your key strengths.');
      return;
    }

    if (!whyRole) {
      setError('Please explain why you\'re interested in this role.');
      return;
    }

    if (!whyCompany) {
      setError('Please explain why you\'re interested in this company.');
      return;
    }

    if (!hasApiKey) {
      setError('OpenAI API key is not set. Please add your API key in the Settings page.');
      return;
    }

    const cv = cvs.find(cv => cv.id.toString() === selectedCvId);
    if (!cv || !cv.content) {
      setError('CV content not available.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const input: CoverLetterInput = {
        jobTitle: job.roleTitle,
        companyName: job.companyName,
        cvContent: cv.content,
        keyStrengths,
        whyRole,
        whyCompany,
        specificAlignment: specificAlignment || undefined,
      };

      const generatedCoverLetter = await generateCoverLetter(input);
      setCoverLetter(generatedCoverLetter);
      
      toast({
        title: 'Cover Letter Generated',
        description: 'Your cover letter has been generated successfully.',
      });
    } catch (error) {
      console.error('Error generating cover letter:', error);
      setError(`Failed to generate cover letter: ${(error as Error).message}`);
      toast({
        title: 'Error',
        description: `Failed to generate cover letter: ${(error as Error).message}`,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (coverLetter) {
      navigator.clipboard.writeText(coverLetter);
      toast({
        title: 'Copied',
        description: 'Cover letter copied to clipboard.',
      });
    }
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else {
      handleGenerateCoverLetter();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="font-medium">Step 1: Select CV</h3>
            <p className="text-sm text-gray-600">
              Choose the CV you want to use as a reference for your cover letter.
            </p>
            <Select
              value={selectedCvId ?? ""}
              onValueChange={setSelectedCvId}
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
        );
      case 2:
        return (
          <div className="space-y-4">
            <h3 className="font-medium">Step 2: Key Strengths</h3>
            <p className="text-sm text-gray-600">
              What are 1-3 key strengths or experiences you want to highlight for this role?
            </p>
            <Textarea
              value={keyStrengths}
              onChange={(e) => setKeyStrengths(e.target.value)}
              placeholder="e.g., 5 years of frontend development experience, proficiency in React, successful team leadership"
              rows={4}
            />
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <h3 className="font-medium">Step 3: Why This Role?</h3>
            <p className="text-sm text-gray-600">
              Why are you interested in this specific role?
            </p>
            <Textarea
              value={whyRole}
              onChange={(e) => setWhyRole(e.target.value)}
              placeholder="e.g., I'm passionate about creating user-friendly interfaces and this role allows me to focus on that while expanding my skills..."
              rows={4}
            />
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h3 className="font-medium">Step 4: Why This Company?</h3>
            <p className="text-sm text-gray-600">
              Why are you interested in working at {job.companyName}?
            </p>
            <Textarea
              value={whyCompany}
              onChange={(e) => setWhyCompany(e.target.value)}
              placeholder={`e.g., I admire ${job.companyName}'s innovative approach to solving problems in the industry...`}
              rows={4}
            />
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <h3 className="font-medium">Step 5: Specific Alignment (Optional)</h3>
            <p className="text-sm text-gray-600">
              Is there anything specific in the job description you want to emphasize your fit for?
            </p>
            <Textarea
              value={specificAlignment}
              onChange={(e) => setSpecificAlignment(e.target.value)}
              placeholder="e.g., The job requires experience with microservices architecture, which I implemented in my previous role..."
              rows={4}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cover Letter Generator</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasApiKey && (
          <Alert className="mb-4">
            <AlertDescription>
              OpenAI API key is not set. Please add your API key in the Settings page to use this feature.
            </AlertDescription>
          </Alert>
        )}
        
        {coverLetter ? (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 whitespace-pre-line">
              {coverLetter}
            </div>
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  setCoverLetter(null);
                  setIsDialogOpen(true);
                }}
              >
                <span className="material-icons mr-2">refresh</span>
                Regenerate
              </Button>
              <Button onClick={handleCopyToClipboard}>
                <span className="material-icons mr-2">content_copy</span>
                Copy to Clipboard
              </Button>
            </div>
          </div>
        ) : (
          <Button 
            onClick={() => setIsDialogOpen(true)}
            disabled={!hasApiKey}
            className="w-full"
          >
            <span className="material-icons mr-2">description</span>
            Generate Cover Letter
          </Button>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Generate Cover Letter</DialogTitle>
            </DialogHeader>
            
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {renderStepContent()}
            
            <DialogFooter className="flex justify-between">
              {currentStep > 1 && (
                <Button variant="outline" onClick={prevStep}>
                  Back
                </Button>
              )}
              <div>
                <Button
                  variant="ghost"
                  onClick={() => setIsDialogOpen(false)}
                  className="mr-2"
                >
                  Cancel
                </Button>
                <Button
                  onClick={currentStep < 5 ? nextStep : handleGenerateCoverLetter}
                  disabled={
                    isGenerating ||
                    (currentStep === 1 && !selectedCvId) ||
                    (currentStep === 2 && !keyStrengths) ||
                    (currentStep === 3 && !whyRole) ||
                    (currentStep === 4 && !whyCompany)
                  }
                >
                  {isGenerating ? (
                    <>
                      <span className="material-icons animate-spin mr-2">refresh</span>
                      Generating...
                    </>
                  ) : currentStep < 5 ? (
                    'Next'
                  ) : (
                    'Generate'
                  )}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default CoverLetterGenerator;
