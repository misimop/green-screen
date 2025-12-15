import React, { useState, useEffect } from 'react';
import { Circle, Square, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { translations } from '../translations';

const MAX_DURATION = 60; // 60 seconds

export default function RecordingControls({ 
  onStartRecording, 
  onStopRecording,
  isRecording,
  disabled,
  selectedBackground,
  language = 'nl'
}) {
  const [countdown, setCountdown] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const t = translations[language];

  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCountdown(null);
      onStartRecording();
    }
  }, [countdown, onStartRecording]);

  useEffect(() => {
    if (!isRecording) {
      setRecordingTime(0);
      return;
    }

    const interval = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= MAX_DURATION) {
          onStopRecording();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRecording, onStopRecording]);

  const handleStartClick = () => {
    if (!selectedBackground) {
      alert(t.selectBackgroundFirst);
      return;
    }
    setCountdown(3);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (countdown !== null) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 pointer-events-none">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-white text-[20rem] font-bold"
        >
          {countdown || 'GO!'}
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {isRecording && (
        <div className="absolute top-24 right-8 z-30">
          <div className="bg-black/80 rounded-xl p-4 min-w-[280px]">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-white text-lg font-semibold">
                  {formatTime(recordingTime)}
                </span>
                <span className="text-gray-400 text-sm">
                  / {formatTime(MAX_DURATION)}
                </span>
              </div>
              <Progress 
                value={(recordingTime / MAX_DURATION) * 100} 
                className="h-2 bg-gray-700"
              />
            </div>
          </div>
        </div>
      )}

      <div className="absolute bottom-8 left-0 right-0 z-30">
        <div className="flex justify-center">
          {!isRecording ? (
            <Button
              onClick={handleStartClick}
              disabled={disabled || !selectedBackground}
              className="w-40 h-40 rounded-full bg-[#831f82] hover:bg-[#6d1a6d] border-8 border-white shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <div className="flex flex-col items-center gap-2">
                <Circle className="w-16 h-16 text-white fill-current" />
                <span className="text-white font-bold text-xl">{t.recordButton}</span>
              </div>
            </Button>
          ) : (
            <Button
              onClick={onStopRecording}
              className="w-40 h-40 rounded-full bg-[#8b6faf] hover:bg-[#7a5e9e] border-8 border-white shadow-2xl transition-all hover:scale-105"
            >
              <div className="flex flex-col items-center gap-2">
                <Square className="w-16 h-16 text-white fill-current" />
                <span className="text-white font-bold text-xl">{t.stopButton}</span>
              </div>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}