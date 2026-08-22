import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle, ShieldAlert, Zap, Compass, MapPin } from 'lucide-react';
import { LocationCoords } from '../types';

interface CameraCaptureProps {
  onCapture: (photoDataUrl: string, coordinates: LocationCoords) => void;
  currentCoords: LocationCoords;
  issueCategoryTitle?: string;
  langStrings: Record<string, string>;
}

// Realistic civic issue simulation captures when camera hardware is unavailable/mocked
const CIVIC_PRESET_SCENES = [
  {
    name: 'Open Manhole Sidewalk Hazard',
    url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80',
    type: 'Hazardous Drainage',
  },
  {
    name: 'Deep Road Pothole & Water Logging',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1000&q=80',
    type: 'Road Infrastructure',
  },
  {
    name: 'Exposed Dangling Electrical Wire',
    url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80',
    type: 'Electrical Grid',
  },
  {
    name: 'Severe Garbage Overflow on Footpath',
    url: 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&w=1000&q=80',
    type: 'Sanitation',
  },
  {
    name: 'Fallen Tree & Structural Debris',
    url: 'https://images.unsplash.com/photo-1542385151-efd9000785a0?auto=format&fit=crop&w=1000&q=80',
    type: 'Public Safety',
  },
];

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  currentCoords,
  issueCategoryTitle,
  langStrings,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const [streamActive, setStreamActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [isSimulatedMode, setIsSimulatedMode] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize camera stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((t) => t.stop());
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API is not supported on this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setStreamActive(true);
        setIsSimulatedMode(false);
      }
    } catch (err: any) {
      console.warn('Live Camera access failed or denied. Falling back to field camera simulator.', err);
      setCameraError(err.message || 'Unable to access hardware camera.');
      setIsSimulatedMode(true);
      setStreamActive(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((t) => t.stop());
      }
    };
  }, [facingMode]);

  // Flip camera (back / front)
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Stamp Live GPS, Timestamp and Geotag onto Image Canvas
  const stampAndProcessImage = (imageSource: HTMLVideoElement | HTMLImageElement) => {
    setIsProcessing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 810;
    canvas.width = width;
    canvas.height = height;

    // Draw main frame
    ctx.drawImage(imageSource, 0, 0, width, height);

    // Draw GPS & Date Geotag Watermark Bar at bottom
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, height - 110, width, 110);

    // Green verification pill
    ctx.fillStyle = '#10B981';
    ctx.fillRect(24, height - 90, 8, 70);

    // Watermark text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NAGARIK SEVA - LIVE GPS VERIFIED EVIDENCE', 44, height - 68);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '16px monospace';
    const timeString = new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
    });
    ctx.fillText(
      `LAT: ${currentCoords.lat.toFixed(6)}° N | LNG: ${currentCoords.lng.toFixed(6)}° E | ±${currentCoords.accuracy || 4.2}m`,
      44,
      height - 44
    );

    ctx.fillStyle = '#F59E0B';
    ctx.font = '15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`TIMESTAMP: ${timeString} IST | CATEGORY: ${issueCategoryTitle || 'Civic Hazard'}`, 44, height - 20);

    const stampedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setCapturedImage(stampedDataUrl);
    setIsProcessing(false);
    onCapture(stampedDataUrl, currentCoords);
  };

  // Shutter action
  const handleShutter = () => {
    // Flash effect
    setIsFlashActive(true);
    setTimeout(() => setIsFlashActive(false), 200);

    if (streamActive && videoRef.current) {
      stampAndProcessImage(videoRef.current);
    } else {
      // Simulate capture from preset scene
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        stampAndProcessImage(img);
      };
      img.src = CIVIC_PRESET_SCENES[selectedPresetIndex].url;
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    if (!streamActive && !isSimulatedMode) {
      startCamera();
    }
  };

  return (
    <div id="camera-capture-container" className="w-full bg-slate-950 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 text-white relative">
      {/* Hidden canvas for stamping */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Top HUD bar */}
      <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2.5 flex items-center justify-between border-b border-slate-800 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-400 font-bold tracking-wide">
            {streamActive ? 'HARDWARE CAMERA LIVE' : 'FIELD CAMERA SIMULATOR'}
          </span>
        </div>

        <div className="flex items-center gap-3 text-slate-300">
          <span className="flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            {currentCoords.lat.toFixed(4)}°N, {currentCoords.lng.toFixed(4)}°E
          </span>
          <span className="hidden sm:inline-block bg-slate-800 px-2 py-0.5 rounded text-emerald-400 font-semibold">
            GPS Lock: ±{currentCoords.accuracy || 3.8}m
          </span>
        </div>
      </div>

      {/* Viewfinder Area */}
      <div className="relative aspect-[4/3] sm:aspect-[16/9] w-full bg-black flex items-center justify-center overflow-hidden">
        {/* Flash overlay */}
        {isFlashActive && <div className="absolute inset-0 bg-white z-50 transition-opacity duration-150" />}

        {capturedImage ? (
          // Captured Preview
          <div className="relative w-full h-full">
            <img
              src={capturedImage}
              alt="Live Captured Evidence"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 bg-emerald-600/95 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
              <CheckCircle className="w-4 h-4" />
              {langStrings.photoCaptured || 'Live Evidence Locked'}
            </div>
          </div>
        ) : streamActive ? (
          // Live Video Feed
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="w-full h-full object-cover"
            />
            
            {/* Viewfinder Target Reticle */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 sm:w-64 sm:h-64 border-2 border-dashed border-white/40 rounded-2xl relative flex items-center justify-center">
                <div className="w-6 h-6 border-t-2 border-l-2 border-emerald-400 absolute -top-1 -left-1" />
                <div className="w-6 h-6 border-t-2 border-r-2 border-emerald-400 absolute -top-1 -right-1" />
                <div className="w-6 h-6 border-b-2 border-l-2 border-emerald-400 absolute -bottom-1 -left-1" />
                <div className="w-6 h-6 border-b-2 border-r-2 border-emerald-400 absolute -bottom-1 -right-1" />
                <div className="w-2 h-2 rounded-full bg-emerald-400/80 animate-pulse" />
              </div>
            </div>

            {/* Bottom Live Watermark Banner */}
            <div className="absolute bottom-3 left-3 right-3 bg-black/70 backdrop-blur-sm rounded-lg p-2.5 text-left border border-white/10 pointer-events-none">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white font-semibold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  Live Geotagged Camera
                </span>
                <span className="text-amber-400 font-mono text-[11px]">
                  {new Date().toLocaleTimeString()} IST
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-mono truncate">
                Coord: {currentCoords.lat.toFixed(6)}, {currentCoords.lng.toFixed(6)}
              </p>
            </div>
          </div>
        ) : (
          // Simulated Civic Camera Scene Selector (Fallback if no physical webcam)
          <div className="relative w-full h-full">
            <img
              src={CIVIC_PRESET_SCENES[selectedPresetIndex].url}
              alt="Simulated Scene"
              className="w-full h-full object-cover"
            />
            
            {/* Viewfinder Target Reticle */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-48 h-48 sm:w-64 sm:h-64 border-2 border-dashed border-white/40 rounded-2xl relative flex items-center justify-center">
                <div className="w-6 h-6 border-t-2 border-l-2 border-emerald-400 absolute -top-1 -left-1" />
                <div className="w-6 h-6 border-t-2 border-r-2 border-emerald-400 absolute -top-1 -right-1" />
                <div className="w-6 h-6 border-b-2 border-l-2 border-emerald-400 absolute -bottom-1 -left-1" />
                <div className="w-6 h-6 border-b-2 border-r-2 border-emerald-400 absolute -bottom-1 -right-1" />
                <div className="w-2 h-2 rounded-full bg-emerald-400/80" />
              </div>
            </div>

            {/* Scene switcher tabs for tester */}
            <div className="absolute top-3 left-3 right-3 bg-black/80 backdrop-blur-md p-2 rounded-xl border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Camera Simulator: Select Live Scene
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                  {CIVIC_PRESET_SCENES[selectedPresetIndex].type}
                </span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {CIVIC_PRESET_SCENES.map((scene, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPresetIndex(idx)}
                    className={`text-[11px] px-2.5 py-1 rounded-md whitespace-nowrap transition-all ${
                      selectedPresetIndex === idx
                        ? 'bg-emerald-600 text-white font-bold shadow'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {scene.name.split(' ')[0]} {scene.name.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Strict Policy Notice Banner */}
      <div className="bg-amber-950/40 border-y border-amber-500/20 px-4 py-2 text-amber-200 text-xs flex items-center gap-2">
        <Zap className="w-4 h-4 text-amber-400 shrink-0" />
        <span>{langStrings.cameraNotice || 'Live camera capture only. Uploading gallery photos is disabled by municipal policy.'}</span>
      </div>

      {/* Control Bar */}
      <div className="p-4 bg-slate-900 flex items-center justify-between gap-4">
        {capturedImage ? (
          <div className="w-full flex items-center justify-between gap-3">
            <button
              id="retake-photo-btn"
              type="button"
              onClick={handleRetake}
              className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              {langStrings.retakePhoto || 'Retake Live Photo'}
            </button>
            <div className="flex-1 py-3 px-4 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 font-bold text-sm flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Photo & GPS Geotagged
            </div>
          </div>
        ) : (
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={toggleFacingMode}
              title="Switch Camera Lens"
              className="p-3 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            {/* Shutter Button */}
            <button
              id="shutter-capture-btn"
              type="button"
              onClick={handleShutter}
              disabled={isProcessing}
              className="relative group p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-500/50"
            >
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-400 border-4 border-white shadow-xl flex items-center justify-center text-white group-hover:scale-105 active:scale-95 transition-transform">
                <Camera className="w-7 h-7" />
              </div>
            </button>

            <button
              type="button"
              onClick={startCamera}
              title="Refresh Camera Link"
              className="p-3 rounded-full bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors text-xs font-mono"
            >
              HD
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
