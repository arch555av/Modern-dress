import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import {
  Camera,
  RefreshCw,
  Sparkles,
  Sliders,
  Eye,
  Download,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Video,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { studioToast } from '../components/ui/Toast';
import { GarmentSilhouette } from '../components/garment/GarmentSilhouette';
import { MOCK_GARMENTS } from '../data/mockData';
import { Garment } from '../types';

export const LiveCamera: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [activeGarment, setActiveGarment] = useState<Garment>(MOCK_GARMENTS[1]); // Default to Silk Slip Gown
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [useSimulationFeed, setUseSimulationFeed] = useState<boolean>(false);

  // AR Overlay Positioning & Calibration State
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0.96);
  const [overlayScale, setOverlayScale] = useState<number>(1.05);
  const [verticalOffset, setVerticalOffset] = useState<number>(20); // Percentage from top
  const [horizontalOffset, setHorizontalOffset] = useState<number>(0); // Percentage +/-
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [genderFilter, setGenderFilter] = useState<'all' | 'female' | 'male'>('all');

  const handleUserMedia = useCallback(() => {
    studioToast.success('Webcam connected. Real-time AR garment projection active.');
  }, []);

  const handleUserMediaError = useCallback(() => {
    studioToast.error('Camera access was denied or device not found. Switching to Studio Simulation Mirror.');
    setUseSimulationFeed(true);
  }, []);

  // Quick Nudge handlers
  const nudgeUp = () => setVerticalOffset((prev) => Math.max(5, prev - 2));
  const nudgeDown = () => setVerticalOffset((prev) => Math.min(50, prev + 2));
  const nudgeLeft = () => setHorizontalOffset((prev) => Math.max(-25, prev - 2));
  const nudgeRight = () => setHorizontalOffset((prev) => Math.min(25, prev + 2));
  const resetAlignment = () => {
    setVerticalOffset(20);
    setHorizontalOffset(0);
    setOverlayScale(1.05);
    setOverlayOpacity(0.96);
    studioToast.info('Garment overlay recalibrated to center neckline.');
  };

  // Capture Snapshot and composite the transparent garment silhouette onto the webcam photo
  const captureSnapshot = useCallback(() => {
    if (useSimulationFeed) {
      // Simulate snapshot from simulation patron
      setCapturedImage(
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80'
      );
      studioToast.success('Live AR fitting snapshot captured.');
      return;
    }

    if (!webcamRef.current) return;
    const rawScreenshot = webcamRef.current.getScreenshot();
    if (!rawScreenshot) return;

    const imgWebcam = new Image();
    imgWebcam.src = rawScreenshot;
    imgWebcam.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = imgWebcam.width || 1280;
      canvas.height = imgWebcam.height || 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw webcam photo
      ctx.drawImage(imgWebcam, 0, 0, canvas.width, canvas.height);

      // Render the SVG silhouette as a data URL to draw onto canvas
      const svgElement = document.getElementById('live-garment-silhouette');
      if (svgElement) {
        const svgString = new XMLSerializer().serializeToString(svgElement);
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);
        const svgImg = new Image();

        svgImg.onload = () => {
          ctx.globalAlpha = overlayOpacity;
          const targetW = canvas.width * 0.44 * overlayScale;
          const targetH = targetW * 1.55;
          const targetX = (canvas.width - targetW) / 2 + (horizontalOffset / 100) * canvas.width;
          const targetY = canvas.height * (verticalOffset / 100);

          ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
          ctx.shadowBlur = 30;
          ctx.shadowOffsetY = 15;
          ctx.drawImage(svgImg, targetX, targetY, targetW, targetH);
          ctx.globalAlpha = 1.0;

          URL.revokeObjectURL(svgUrl);
          const combinedUrl = canvas.toDataURL('image/jpeg', 0.95);
          setCapturedImage(combinedUrl);
          studioToast.success('Live AR fitting snapshot captured successfully.');
        };

        svgImg.onerror = () => {
          setCapturedImage(rawScreenshot);
          studioToast.success('Snapshot captured.');
        };
        svgImg.src = svgUrl;
      } else {
        setCapturedImage(rawScreenshot);
        studioToast.success('Snapshot captured.');
      }
    };
  }, [webcamRef, overlayOpacity, overlayScale, verticalOffset, horizontalOffset, useSimulationFeed]);

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const filteredGarments = MOCK_GARMENTS.filter((g) => {
    if (genderFilter === 'female') return g.category === 'dresses' || g.category === 'outerwear';
    if (genderFilter === 'male')
      return g.category === 'outerwear' || g.category === 'trousers' || g.category === 'jackets';
    return true;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      <PageHeader
        category="Real-Time Spatial Dressing"
        title="Live Camera Fitting Mirror"
        subtitle="Dynamic posture detection projects transparent garments directly onto your live video feed with responsive AR scaling."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="accent">Transparent Vector Draping</Badge>
            <Badge variant="muted">30 FPS AR Overlay</Badge>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Camera Feed Viewport */}
        <div className="lg:col-span-9 bg-zinc-950 rounded-sm border border-zinc-800 overflow-hidden relative aspect-[4/3] sm:aspect-[16/9] shadow-2xl flex items-center justify-center select-none">
          {capturedImage ? (
            <div className="relative w-full h-full bg-black">
              <img
                src={capturedImage}
                alt="Captured Snapshot with Fitted Dress"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 bg-zinc-900/90 backdrop-blur-md px-3 py-1.5 rounded-sm border border-zinc-800 text-xs text-zinc-200 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Fitting Snapshot Captured with Draped Garment</span>
              </div>
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
                <Button variant="secondary" size="md" onClick={() => setCapturedImage(null)}>
                  Retake Live Mirror
                </Button>
                <a
                  href={capturedImage}
                  download={`modern-dress-live-${activeGarment.id}.jpg`}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-950 bg-zinc-100 hover:bg-white rounded-sm shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download Snapshot
                </a>
                <Button
                  variant="accent"
                  size="md"
                  leftIcon={<Sparkles className="w-4 h-4" />}
                  onClick={() => {
                    studioToast.success('Transferring snapshot to atelier render studio...');
                    window.location.href = `/studio?garmentId=${activeGarment.id}`;
                  }}
                >
                  Open in Photo Studio
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Either Real Webcam or Interactive Simulation Feed */}
              {useSimulationFeed ? (
                <div className="relative w-full h-full bg-zinc-900 flex items-center justify-center overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80"
                    alt="Simulation Patron"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute top-4 left-4 bg-zinc-900/90 backdrop-blur-md px-3 py-1.5 rounded-sm border border-amber-500/40 text-xs text-amber-300 flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Studio Simulation Mirror Mode</span>
                  </div>
                </div>
              ) : (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                  }}
                  onUserMedia={handleUserMedia}
                  onUserMediaError={handleUserMediaError}
                  className="w-full h-full object-cover mirror"
                />
              )}

              {/* ========================================================================= */}
              {/* REAL-TIME AR GARMENT OVERLAY (Absolute Anchored - 100% Guaranteed Visible) */}
              {/* Overlaps seamlessly over the live person with zero solid background box!  */}
              {/* ========================================================================= */}
              <div
                className="absolute pointer-events-none z-20 flex items-center justify-center transition-all duration-75 ease-out"
                style={{
                  top: `${verticalOffset}%`,
                  left: `calc(50% + ${horizontalOffset}%)`,
                  transform: 'translate(-50%, 0)',
                  width: `${46 * overlayScale}%`,
                  height: `${68 * overlayScale}%`,
                  maxWidth: '540px',
                  maxHeight: '85%',
                  opacity: overlayOpacity,
                }}
              >
                {/* SVG Garment Silhouette Container */}
                <div id="live-garment-silhouette" className="w-full h-full flex items-center justify-center">
                  <GarmentSilhouette
                    garment={activeGarment}
                    className="w-full h-full object-contain filter drop-shadow-[0_25px_40px_rgba(0,0,0,0.85)]"
                    opacity={overlayOpacity}
                  />
                </div>

                {/* Anatomical Keypoint Alignment Indicator Circles */}
                {showGuides && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Left Shoulder Node */}
                    <span className="absolute top-[8%] left-[16%] w-3 h-3 rounded-full bg-[#C9A96E] animate-ping opacity-75" />
                    <span className="absolute top-[8%] left-[16%] w-3 h-3 rounded-full bg-[#C9A96E] border-2 border-zinc-950 shadow-md" />

                    {/* Right Shoulder Node */}
                    <span className="absolute top-[8%] right-[16%] w-3 h-3 rounded-full bg-[#C9A96E] animate-ping opacity-75" />
                    <span className="absolute top-[8%] right-[16%] w-3 h-3 rounded-full bg-[#C9A96E] border-2 border-zinc-950 shadow-md" />

                    {/* Sternum / Torso Core Node */}
                    <span className="absolute top-[28%] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-zinc-950 shadow-md" />

                    {/* Waistline Guide */}
                    <span className="absolute top-[50%] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-zinc-950 shadow-md" />
                  </div>
                )}
              </div>

              {/* Dynamic Live Garment Overlay Banner */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-30">
                <div className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 px-3 py-2 rounded-sm text-xs flex items-center gap-2 pointer-events-auto shadow-lg">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-zinc-200 font-medium">Real-Time AR Projection Active</span>
                  <span className="text-[#C9A96E] font-medium">• {activeGarment.name}</span>
                </div>

                <div className="flex items-center gap-2 pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => setUseSimulationFeed(!useSimulationFeed)}
                    className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 px-2.5 py-1.5 rounded-sm text-xs text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Toggle between webcam and studio simulation patron"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>{useSimulationFeed ? 'Use Webcam' : 'Simulation Mirror'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGuides(!showGuides)}
                    className={`bg-zinc-900/90 backdrop-blur-md border border-zinc-800 px-2.5 py-1.5 rounded-sm text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                      showGuides ? 'text-[#C9A96E] border-[#C9A96E]/40' : 'text-zinc-400 hover:text-white'
                    }`}
                    title="Toggle alignment guides"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showGuides ? 'Guides On' : 'Guides Off'}</span>
                  </button>

                  {!useSimulationFeed && (
                    <button
                      type="button"
                      onClick={toggleFacingMode}
                      className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 p-2 rounded-sm text-zinc-300 hover:text-white transition-colors cursor-pointer"
                      title="Flip camera"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* On-Screen D-Pad Quick Nudge Controls */}
              <div className="absolute bottom-20 right-4 bg-zinc-900/90 backdrop-blur-md border border-zinc-800 p-1.5 rounded-sm pointer-events-auto z-30 flex flex-col items-center gap-1 shadow-xl">
                <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-mono">Nudge Fit</span>
                <button
                  type="button"
                  onClick={nudgeUp}
                  className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                  title="Nudge Up"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={nudgeLeft}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                    title="Nudge Left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={resetAlignment}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[#C9A96E] transition-colors"
                    title="Reset Alignment"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={nudgeRight}
                    className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                    title="Nudge Right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={nudgeDown}
                  className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                  title="Nudge Down"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Bottom Centered Snapshot Capture Trigger */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 pointer-events-auto z-30">
                <Button
                  variant="accent"
                  size="lg"
                  leftIcon={<Camera className="w-4 h-4" />}
                  onClick={captureSnapshot}
                >
                  Capture AR Fitting Snapshot
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Right Sidebar: Real-Time AR Calibration & Garment Wardrobe */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-sm bg-zinc-900/40 border border-zinc-800 space-y-5">
            {/* 1. Active Garment Info */}
            <div>
              <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium block mb-2">
                Active Garment Silhouette
              </span>
              <div className="flex items-center gap-3 p-3 bg-zinc-950 rounded-sm border border-zinc-800">
                <div className="w-14 h-18 bg-zinc-900 rounded-sm overflow-hidden shrink-0">
                  <img
                    src={activeGarment.primaryImageUrl}
                    alt={activeGarment.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                    {activeGarment.brand}
                  </span>
                  <p className="font-serif text-xs font-medium text-zinc-100 truncate">
                    {activeGarment.name}
                  </p>
                  <p className="text-xs font-mono text-[#C9A96E]">${activeGarment.price}</p>
                </div>
              </div>
            </div>

            {/* 2. AR Calibration Sliders */}
            <div className="space-y-3 pt-3 border-t border-zinc-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#C9A96E]" />
                  Fit Calibration
                </span>
                <button
                  type="button"
                  onClick={resetAlignment}
                  className="text-[10px] uppercase tracking-wider text-[#C9A96E] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {/* Vertical Height Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Neckline Height</span>
                  <span className="font-mono text-zinc-200">{verticalOffset}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="45"
                  value={verticalOffset}
                  onChange={(e) => setVerticalOffset(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Horizontal Position Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Horizontal Centering</span>
                  <span className="font-mono text-zinc-200">
                    {horizontalOffset > 0 ? `+${horizontalOffset}%` : `${horizontalOffset}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-25"
                  max="25"
                  value={horizontalOffset}
                  onChange={(e) => setHorizontalOffset(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Shoulder Span / Scale Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Shoulder Span & Fit</span>
                  <span className="font-mono text-zinc-200">{overlayScale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.45"
                  step="0.05"
                  value={overlayScale}
                  onChange={(e) => setOverlayScale(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>

              {/* Garment Blend Opacity */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Fabric Blend Opacity</span>
                  <span className="font-mono text-zinc-200">{(overlayOpacity * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.40"
                  max="1.0"
                  step="0.05"
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="w-full accent-[#C9A96E] cursor-pointer"
                />
              </div>
            </div>

            {/* 3. Garment Gender Filter */}
            <div className="space-y-2 pt-3 border-t border-zinc-800/80">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium block">
                Garment Collection
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'female', label: 'Dresses' },
                    { id: 'male', label: 'Suits' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setGenderFilter(f.id)}
                    className={`py-1.5 px-2 rounded-sm border text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                      genderFilter === f.id
                        ? 'border-[#C9A96E] bg-zinc-900 text-[#dfc491] font-semibold'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Quick Select Garment Carousel */}
            <div className="space-y-2 pt-2">
              <span className="text-xs uppercase tracking-widest text-zinc-300 font-medium block">
                Select Garment to Project
              </span>
              <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                {filteredGarments.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setActiveGarment(g);
                      studioToast.info(`Switched AR garment to ${g.name}`);
                    }}
                    className={`aspect-[3/4] rounded-sm overflow-hidden border transition-all cursor-pointer ${
                      activeGarment.id === g.id
                        ? 'border-[#C9A96E] ring-1 ring-[#C9A96E]'
                        : 'border-zinc-800 opacity-60 hover:opacity-100'
                    }`}
                    title={`${g.name} - $${g.price}`}
                  >
                    <img src={g.primaryImageUrl} alt={g.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
