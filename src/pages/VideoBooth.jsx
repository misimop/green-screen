import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Clapperboard } from 'lucide-react';
import CameraView from '../components/booth/CameraView';
import BackgroundSelector from '../components/booth/BackgroundSelector';
import RecordingControls from '../components/booth/RecordingControls';
import PlaybackScreen from '../components/booth/PlaybackScreen';
import ChromaKeyControls from '../components/booth/ChromaKeyControls';
import LanguageSwitcher from '../components/LanguageSwitcher';
import InstructionsPanel from '../components/booth/InstructionsPanel';
import { translations } from '../components/translations';

const PASSWORD = '005';

const DEFAULT_CHROMA_SETTINGS = {
  keyColor: '#00ff00',
  sensitivity: 50,
  smoothing: 10
};

export default function VideoBooth() {
  const [selectedBackground, setSelectedBackground] = useState(null);
  const [selectedBackgroundData, setSelectedBackgroundData] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [stream, setStream] = useState(null);
  const [canvas, setCanvas] = useState(null);
  const [language, setLanguage] = useState('nl');
  const [showSettings, setShowSettings] = useState(false);
  const [chromaKeySettings, setChromaKeySettings] = useState(DEFAULT_CHROMA_SETTINGS);
  const [orientation, setOrientation] = useState('portrait');
  
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);

  // Load saved settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('chromaKeySettings');
      if (savedSettings) {
        setChromaKeySettings(JSON.parse(savedSettings));
      }

      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage) {
        setLanguage(savedLanguage);
      }

      const savedOrientation = localStorage.getItem('orientation');
      if (savedOrientation) {
        setOrientation(savedOrientation);
      }
    } catch (error) {
      console.error('Error loading saved settings:', error);
    }
  }, []);

  // Save chroma key settings to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('chromaKeySettings', JSON.stringify(chromaKeySettings));
    } catch (error) {
      console.error('Error saving chroma settings:', error);
    }
  }, [chromaKeySettings]);

  // Save language to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('language', language);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }, [language]);

  // Save orientation to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('orientation', orientation);
    } catch (error) {
      console.error('Error saving orientation:', error);
    }
  }, [orientation]);

  const t = translations[language];

  const handleCornerClick = () => {
    clickCountRef.current += 1;

    if (clickCountRef.current === 1) {
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 500);
    }

    if (clickCountRef.current === 3) {
      clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      
      const password = prompt(t.enterPassword);
      if (password === PASSWORD) {
        setShowSettings(true);
      } else if (password !== null) {
        alert(t.incorrectPassword);
      }
    }
  };

  const handleStreamReady = useCallback((mediaStream) => {
    setStream(mediaStream);
  }, []);

  const handleCanvasReady = useCallback((canvasElement) => {
    setCanvas(canvasElement);
  }, []);

  const startRecording = useCallback(() => {
    const recordSource = canvas ? canvas.captureStream(30) : stream;
    
    if (!recordSource) {
      console.error('No recording source available');
      return;
    }

    if (canvas && stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        recordSource.addTrack(audioTrack);
      }
    }

    chunksRef.current = [];
    
    try {
      // Try most compatible formats for mobile playback
      let mimeType = 'video/webm';
      let fileExtension = '.webm';
      
      // Priority: H.264 codec (best mobile compatibility)
      if (MediaRecorder.isTypeSupported('video/webm;codecs=h264,opus')) {
        mimeType = 'video/webm;codecs=h264,opus';
        fileExtension = '.mp4'; // Use .mp4 extension for better compatibility
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=h264')) {
        mimeType = 'video/webm;codecs=h264';
        fileExtension = '.mp4';
      } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        mimeType = 'video/mp4';
        fileExtension = '.mp4';
      }

      const mediaRecorder = new MediaRecorder(recordSource, {
        mimeType: mimeType,
        videoBitsPerSecond: 5000000 // Higher bitrate for better quality
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        // Store both blob and file extension for download
        blob.fileExtension = fileExtension;
        setRecordedVideo(blob);
        setIsRecording(false);
      };

      mediaRecorder.start(100);
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (err) {
      console.error('Recording error:', err);
      alert('Failed to start recording. Please try again.');
    }
  }, [stream, canvas]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const handleDelete = useCallback(() => {
    setRecordedVideo(null);
  }, []);

  const handleStartOver = useCallback(() => {
    setRecordedVideo(null);
  }, []);

  const handleBackgroundSelect = useCallback((bgUrl, bgData) => {
    setSelectedBackground(bgUrl);
    setSelectedBackgroundData(bgData);
  }, []);

  if (recordedVideo) {
    return (
      <PlaybackScreen
        videoBlob={recordedVideo}
        onDelete={handleDelete}
        onStartOver={handleStartOver}
        backgroundUsed={selectedBackground}
        orientation={orientation}
        language={language}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col overflow-hidden">
      <div className="bg-gradient-to-r from-[#831f82] to-[#8b6faf] p-6 border-b border-gray-800 shadow-xl">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Clapperboard className="w-10 h-10 text-white" />
            <h1 className="text-4xl font-bold text-white tracking-tight">
              {t.appTitle}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <LanguageSwitcher 
              currentLanguage={language}
              onLanguageChange={setLanguage}
            />
            
            {showSettings && (
              <ChromaKeyControls
                settings={chromaKeySettings}
                onSettingsChange={setChromaKeySettings}
                orientation={orientation}
                onOrientationChange={setOrientation}
                disabled={isRecording}
                language={language}
              />
            )}
            
            <div
              onClick={handleCornerClick}
              className="w-8 h-8 cursor-pointer opacity-0 hover:opacity-10 transition-opacity"
              title="Triple-click to access settings"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-3 gap-0">
        <div className="lg:col-span-2 relative bg-black">
          <CameraView
            selectedBackground={selectedBackgroundData}
            isRecording={isRecording}
            onStreamReady={handleStreamReady}
            onCanvasReady={handleCanvasReady}
            chromaKeyEnabled={true}
            chromaKeySettings={chromaKeySettings}
            orientation={orientation}
            language={language}
          />

          {!isRecording && <InstructionsPanel language={language} />}

          <RecordingControls
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
            isRecording={isRecording}
            disabled={!stream}
            selectedBackground={selectedBackground}
            language={language}
          />
        </div>

        <div className="lg:col-span-1 bg-gray-900 border-l border-gray-800 overflow-y-auto max-h-screen">
          <BackgroundSelector
            selectedBackground={selectedBackground}
            onSelect={handleBackgroundSelect}
            disabled={isRecording}
            language={language}
          />
        </div>
      </div>
    </div>
  );
}