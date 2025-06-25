import { useState, useEffect } from 'react';

interface InterviewTimerProps {
  startTime: Date;
}

export default function InterviewTimer({ startTime }: InterviewTimerProps) {
  const [elapsed, setElapsed] = useState<string>('00:00');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      
      if (hours > 0) {
        setElapsed(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setElapsed(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    };

    updateTimer(); // Initial call
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
      <span className="material-icons text-sm text-gray-600">timer</span>
      <span className="font-mono text-sm">{elapsed}</span>
    </div>
  );
}