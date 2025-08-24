import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { startSpeechRecognition } from '@/lib/openai';

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
  isRecording: boolean;
  onToggleRecording: () => void;
}

export default function VoiceRecorder({ onTranscript, isRecording, onToggleRecording }: VoiceRecorderProps) {
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  const handleStartRecording = () => {
    setError(null);
    
    const speechRecognition = startSpeechRecognition(
      (transcript, isFinal) => {
        if (isFinal) {
          onTranscript(transcript);
        }
      },
      (errorMessage) => {
        setError(errorMessage);
        onToggleRecording();
      }
    );

    if (speechRecognition) {
      setRecognition(speechRecognition);
      speechRecognition.start();
      onToggleRecording();
    }
  };

  const handleStopRecording = () => {
    if (recognition) {
      recognition.stop();
      setRecognition(null);
    }
    onToggleRecording();
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <div className="flex items-center justify-center">
        <Button
          variant={isRecording ? "destructive" : "default"}
          size="lg"
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          className={`rounded-full h-16 w-16 ${isRecording ? 'animate-pulse' : ''}`}
        >
          <span className="material-icons text-2xl">
            {isRecording ? 'stop' : 'mic'}
          </span>
        </Button>
      </div>
      
      <p className="text-center text-sm text-gray-600">
        {isRecording ? 'Recording... Click to stop' : 'Click to start recording your answer'}
      </p>
    </div>
  );
}