import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Trash2, RotateCcw } from 'lucide-react';
import { translations } from '../translations';

export default function PlaybackScreen({ 
  videoBlob, 
  onDelete, 
  onStartOver,
  backgroundUsed,
  orientation = 'portrait',
  language = 'nl'
}) {
  const videoRef = useRef(null);
  const t = translations[language];

  useEffect(() => {
    if (videoBlob && videoRef.current) {
      const url = URL.createObjectURL(videoBlob);
      videoRef.current.src = url;
      
      return () => URL.revokeObjectURL(url);
    }
  }, [videoBlob]);

  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-black/50 p-6 border-b border-gray-800">
        <h1 className="text-3xl font-bold text-white text-center">{t.yourRecording}</h1>
      </div>

      {/* Video Player and Side Buttons */}
      <div className="flex-1 flex items-center justify-center p-8 gap-8">
        <div className="flex flex-col gap-6">
          <Button
            onClick={onStartOver}
            size="lg"
            variant="outline"
            className="h-32 w-32 border-2 border-gray-600 hover:bg-gray-800 flex flex-col gap-2 rounded-2xl p-3"
          >
            <RotateCcw className="w-12 h-12" />
            <span className="text-xs leading-tight text-center">{t.recordAgain}</span>
          </Button>

          <Button
            onClick={onDelete}
            size="lg"
            variant="destructive"
            className="h-32 w-32 flex flex-col gap-2 rounded-2xl p-3"
          >
            <Trash2 className="w-12 h-12" />
            <span className="text-xs leading-tight text-center">{t.deleteRecording}</span>
          </Button>
        </div>

        <div 
          className="mx-auto" 
          style={{ 
            aspectRatio: orientation === 'portrait' ? '9/16' : '16/9',
            width: orientation === 'portrait' ? 'auto' : '90%',
            height: orientation === 'portrait' ? '85vh' : 'auto',
            maxWidth: orientation === 'portrait' ? 'none' : '90vw',
            maxHeight: '85vh'
          }}
        >
          <video
            ref={videoRef}
            autoPlay
            loop
            className="w-full h-full rounded-2xl shadow-2xl border-4 border-gray-800 object-cover"
          />
        </div>

        <div className="w-24"></div>
      </div>
    </div>
  );
}