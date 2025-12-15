import React, { useRef, useEffect, useState } from 'react';
import { Camera, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { translations } from '../translations';

export default function CameraView({ 
  selectedBackground, 
  isRecording, 
  onStreamReady,
  chromaKeyEnabled = true,
  chromaKeySettings = { keyColor: '#00ff00', sensitivity: 50, smoothing: 10 },
  onCanvasReady,
  orientation = 'portrait',
  language = 'nl'
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const tempCanvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const backgroundImageRef = useRef(null);
  const backgroundVideoRef = useRef(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 255, b: 0 };
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          facingMode: 'user'
        },
        audio: true
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().then(() => {
            setIsLoading(false);
          }).catch(err => {
            console.error('Error playing video:', err);
            setIsLoading(false);
          });
        };
      }
      
      if (onStreamReady) {
        onStreamReady(stream);
      }
      
      setError(null);
    } catch (err) {
      console.error('Camera error:', err);
      setError('Unable to access camera: ' + err.message);
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  useEffect(() => {
    if (!selectedBackground || !selectedBackground.url) {
      backgroundImageRef.current = null;
      if (backgroundVideoRef.current) {
        backgroundVideoRef.current.pause();
        backgroundVideoRef.current = null;
      }
      return;
    }

    // Check if it's a video background
    if (selectedBackground.type === 'video') {
      backgroundImageRef.current = null;
      
      if (!backgroundVideoRef.current) {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.src = selectedBackground.url;
        
        video.onloadeddata = () => {
          video.play().catch(err => console.error('Video play error:', err));
        };
        
        backgroundVideoRef.current = video;
      } else {
        backgroundVideoRef.current.src = selectedBackground.url;
        backgroundVideoRef.current.play().catch(err => console.error('Video play error:', err));
      }
    } else {
      // Image background
      if (backgroundVideoRef.current) {
        backgroundVideoRef.current.pause();
        backgroundVideoRef.current = null;
      }
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        backgroundImageRef.current = img;
      };
      img.onerror = () => {
        backgroundImageRef.current = null;
      };
      img.src = selectedBackground.url;
    }
  }, [selectedBackground]);

  useEffect(() => {
    if (!selectedBackground || !chromaKeyEnabled || !videoRef.current || !canvasRef.current) {
      if (onCanvasReady) {
        onCanvasReady(null);
      }
      return;
    }
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (!tempCanvasRef.current) {
      tempCanvasRef.current = document.createElement('canvas');
    }
    const tempCanvas = tempCanvasRef.current;
    const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
    
    if (onCanvasReady) {
      onCanvasReady(canvas);
    }
    
    const keyColorRgb = hexToRgb(chromaKeySettings.keyColor);
    
    const processFrame = () => {
      if (!video.videoWidth || !video.videoHeight) {
        animationFrameRef.current = requestAnimationFrame(processFrame);
        return;
      }

      // Set dimensions based on orientation
      if (orientation === 'portrait') {
        // Swap dimensions for portrait orientation
        if (canvas.width !== video.videoHeight || canvas.height !== video.videoWidth) {
          canvas.width = video.videoHeight;
          canvas.height = video.videoWidth;
          tempCanvas.width = video.videoHeight;
          tempCanvas.height = video.videoWidth;
        }
      } else {
        // Keep original dimensions for landscape
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          tempCanvas.width = video.videoWidth;
          tempCanvas.height = video.videoHeight;
        }
      }

      const sensitivity = chromaKeySettings.sensitivity;
      const smoothing = chromaKeySettings.smoothing;

      // Apply transformation based on orientation
      tempCtx.save();
      if (orientation === 'portrait') {
        // Rotate the video frame -90 degrees for portrait
        tempCtx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
        tempCtx.rotate(-Math.PI / 2);
        tempCtx.scale(-1, 1); // Mirror horizontally
        tempCtx.drawImage(video, -video.videoWidth / 2, -video.videoHeight / 2, video.videoWidth, video.videoHeight);
      } else {
        // Just mirror for landscape
        tempCtx.translate(tempCanvas.width, 0);
        tempCtx.scale(-1, 1);
        tempCtx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      }
      tempCtx.restore();
      
      const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imageData.data;

      // Use green dominance method - more stable for shadows/highlights
      // Higher sensitivity = removes more green (wider range)
      const threshold = Math.max(10, 100 - sensitivity);
      const edgeSmoothing = smoothing / 100;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Check if green channel is dominant over red and blue
        // This works for all shades of green (dark to bright)
        const greenDominance = g - Math.max(r, b);
        
        // Additional check: green should be reasonably strong
        const isGreenish = greenDominance > 20 && g > 60;
        
        if (isGreenish) {
          // Calculate how much to remove based on green dominance
          // Higher greenDominance = more transparent
          const removalStrength = Math.min(1, greenDominance / threshold);
          
          // Apply edge smoothing - creates gradual transition at edges
          const smoothedStrength = Math.pow(removalStrength, 1 - edgeSmoothing);
          
          // Set alpha: 0 = fully transparent (removed), 255 = fully opaque
          data[i + 3] = (1 - smoothedStrength) * 255;
        }
      }

      tempCtx.putImageData(imageData, 0, 0);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw background (image or video) with proper aspect ratio
      const drawBackground = (source) => {
        const canvasAspect = canvas.width / canvas.height;
        const sourceAspect = source.videoWidth ? source.videoWidth / source.videoHeight : source.width / source.height;

        let drawWidth, drawHeight, drawX, drawY;

        if (sourceAspect > canvasAspect) {
          // Source is wider - fit to height
          drawHeight = canvas.height;
          drawWidth = drawHeight * sourceAspect;
          drawX = (canvas.width - drawWidth) / 2;
          drawY = 0;
        } else {
          // Source is taller - fit to width
          drawWidth = canvas.width;
          drawHeight = drawWidth / sourceAspect;
          drawX = 0;
          drawY = (canvas.height - drawHeight) / 2;
        }

        ctx.drawImage(source, drawX, drawY, drawWidth, drawHeight);
      };

      if (backgroundVideoRef.current && backgroundVideoRef.current.readyState >= 2) {
        drawBackground(backgroundVideoRef.current);
      } else if (backgroundImageRef.current && backgroundImageRef.current.complete) {
        drawBackground(backgroundImageRef.current);
      } else {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(tempCanvas, 0, 0);

      animationFrameRef.current = requestAnimationFrame(processFrame);
    };

    processFrame();
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
    }, [selectedBackground, chromaKeyEnabled, chromaKeySettings, orientation, onCanvasReady]);

  const t = translations[language] || translations.nl;

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-5 w-5" />
          <AlertDescription className="text-lg">{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-30">
          <div className="text-center">
            <Camera className="w-16 h-16 text-[#831f82] mx-auto mb-4 animate-pulse" />
            <p className="text-white text-2xl mb-2">{t.initializingCamera}</p>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={orientation === 'portrait' ? { 
          transform: 'rotate(-90deg) scaleX(-1)',
          transformOrigin: 'center center',
          width: '100vh',
          height: '100vw',
          position: 'absolute',
          left: '50%',
          top: '50%',
          marginLeft: '-50vh',
          marginTop: '-50vw'
        } : {
          transform: 'scaleX(-1)'
        }}
        className={`${orientation === 'landscape' ? 'absolute inset-0 w-full h-full' : ''} object-contain ${
          selectedBackground ? 'hidden' : 'block'
        }`}
      />

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full object-contain ${
          selectedBackground ? 'block' : 'hidden'
        }`}
      />

      {isRecording && (
        <div className="absolute top-8 right-8 flex items-center gap-3 bg-[#831f82] px-6 py-3 rounded-full animate-pulse z-20">
          <div className="w-4 h-4 bg-white rounded-full" />
          <span className="text-white font-bold text-xl">{t.recording}</span>
        </div>
      )}
    </div>
  );
}