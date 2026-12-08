import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Pause, Play, RotateCw, SkipBack, SkipForward, Sparkles, Star, X } from 'lucide-react';

const VIDEO_URL = 'https://res.cloudinary.com/mrrc7syk/video/upload/lv_0_20260909100114.mp4';
type ScreenOrientationControls = {
  lock?: (value: 'landscape') => Promise<void>;
  unlock?: () => void;
};

function getScreenOrientationControls() {
  return (window.screen as unknown as { orientation?: ScreenOrientationControls }).orientation;
}

interface TodayLessonPageProps {
  onBack: () => void;
}

export default function TodayLessonPage({ onBack }: TodayLessonPageProps) {
  const playerFrameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLandscape, setIsLandscape] = useState(false);
  const [useCssRotation, setUseCssRotation] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasVideoError, setHasVideoError] = useState(false);

  useEffect(() => {
    const orientation = getScreenOrientationControls();
    const handleFullscreenChange = () => {
      if (isLandscape && !useCssRotation && document.fullscreenElement !== playerFrameRef.current) {
        setIsLandscape(false);
        orientation?.unlock?.();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [isLandscape, useCssRotation]);

  useEffect(() => () => {
    if (document.fullscreenElement === playerFrameRef.current) {
      void document.exitFullscreen().catch(() => undefined);
    }
    getScreenOrientationControls()?.unlock?.();
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      void video.play().catch(() => setHasVideoError(true));
    } else {
      video.pause();
    }
  };

  const skipByTenSeconds = (amount: number) => {
    const video = videoRef.current;
    if (!video) return;
    const maxTime = Number.isFinite(video.duration) ? video.duration : video.currentTime + Math.abs(amount);
    video.currentTime = Math.max(0, Math.min(maxTime, video.currentTime + amount));
    setCurrentTime(video.currentTime);
  };

  const seekTo = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  };

  const exitLandscape = async () => {
    const frame = playerFrameRef.current;
    const orientation = getScreenOrientationControls();

    setIsLandscape(false);
    setUseCssRotation(false);
    if (document.fullscreenElement === frame) {
      try {
        await document.exitFullscreen();
      } catch {
        // The CSS orientation fallback still returns to portrait layout.
      }
    }
    orientation?.unlock?.();
  };

  const toggleLandscape = async () => {
    if (isLandscape) {
      await exitLandscape();
      return;
    }

    const frame = playerFrameRef.current;
    const orientation = getScreenOrientationControls();

    let enteredFullscreen = false;
    if (frame?.requestFullscreen) {
      try {
        await frame.requestFullscreen();
        enteredFullscreen = true;
      } catch {
        // Continue with the in-app CSS rotation when fullscreen is unavailable.
      }
    }

    let lockedLandscape = false;
    if (enteredFullscreen && typeof orientation?.lock === 'function') {
      try {
        await orientation.lock('landscape');
        lockedLandscape = true;
      } catch {
        // Some mobile browsers do not allow orientation locking in embedded apps.
      }
    }

    setUseCssRotation(!lockedLandscape);
    setIsLandscape(true);
  };

  const formatTime = (time: number) => {
    const safeTime = Number.isFinite(time) ? Math.max(0, Math.floor(time)) : 0;
    const minutes = Math.floor(safeTime / 60);
    const seconds = String(safeTime % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const frameStyle = isLandscape
    ? useCssRotation
      ? {
          position: 'fixed' as const,
          zIndex: 120,
          left: '50%',
          top: '50%',
          width: '100dvh',
          height: '100vw',
          transform: 'translate(-50%, -50%) rotate(90deg)',
          borderRadius: 0,
          borderWidth: 0,
        }
      : {
          position: 'fixed' as const,
          zIndex: 120,
          inset: 0,
          width: '100vw',
          height: '100dvh',
          borderRadius: 0,
          borderWidth: 0,
        }
    : undefined;

  return (
    <motion.section
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -18 }}
      className="min-h-full px-5 pb-8 pt-5"
      aria-labelledby="today-lesson-title"
    >
      <header className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          data-testid="button-back-home"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition-transform active:scale-95"
        >
          <ArrowLeft size={21} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-xs font-extrabold uppercase tracking-wider text-sky-600">
            እንማር እና እንዝናና!
          </p>
          <h1 id="today-lesson-title" className="font-display text-xl font-extrabold leading-tight text-slate-800">
            የዛሬው ትምህርት
          </h1>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-500">
          <Star size={23} fill="currentColor" />
        </div>
      </header>

      <div className="mb-4 flex items-center gap-3 rounded-[22px] border border-sky-100 bg-white/90 p-4 shadow-sm">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-amber-200 to-amber-400 text-2xl shadow-[0_4px_0_#d97706]">
          📚
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-sans text-xs font-bold text-sky-600">አማርኛ · እናቲቱ ፊደላት</p>
          <h2 className="font-display text-lg font-extrabold text-slate-800">ሀ ሁ ሂ ሃ ሄ ህ ሆ</h2>
        </div>
        <Sparkles className="shrink-0 text-amber-400" size={22} aria-hidden="true" />
      </div>

      <div
        ref={playerFrameRef}
        className={`relative w-full overflow-hidden bg-black ${
          isLandscape
            ? 'fixed z-[120] h-screen rounded-none border-0'
            : 'aspect-video rounded-[26px] border-4 border-white shadow-[0_8px_0_#2563eb,0_14px_30px_#2563eb33]'
        }`}
        style={frameStyle}
        onContextMenu={(event) => event.preventDefault()}
        data-testid="video-frame-today-lesson"
      >
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-contain"
          src={VIDEO_URL}
          title="Amharic letters lesson video"
          controls={false}
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          playsInline
          preload="metadata"
          onContextMenu={(event) => event.preventDefault()}
          onLoadedMetadata={(event) => {
            setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0);
            setHasVideoError(false);
          }}
          onDurationChange={(event) => {
            setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0);
          }}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => setHasVideoError(true)}
          data-testid="video-today-lesson"
        />

        {isLandscape && (
          <button
            type="button"
            onClick={() => void exitLandscape()}
            aria-label="Exit / Close video (መውጫ)"
            data-testid="button-close-fullscreen-video"
            className="absolute right-3 top-3 z-[130] flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-slate-950/85 px-4 font-sans text-sm font-extrabold text-white shadow-lg backdrop-blur active:scale-95"
          >
            <X size={18} />
            <span>መውጫ · Close video</span>
          </button>
        )}

        <div className="absolute inset-x-0 bottom-0 z-[125] bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pb-3 pt-10 text-white">
          <div className="mb-2 flex items-center gap-2">
            <span className="min-w-9 text-right font-sans text-[11px] font-bold tabular-nums">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(duration, 0)}
              step={0.1}
              value={Math.min(currentTime, duration)}
              disabled={duration <= 0}
              onChange={(event) => seekTo(Number(event.currentTarget.value))}
              aria-label="Lesson video progress"
              data-testid="slider-video-progress"
              className="h-2 min-w-0 flex-1 cursor-pointer accent-amber-400 disabled:cursor-default"
            />
            <span className="min-w-9 font-sans text-[11px] font-bold tabular-nums">
              {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={duration <= 0}
                onClick={() => skipByTenSeconds(-10)}
                aria-label="ወደ ኋላ (rewind 10 seconds)"
                data-testid="button-rewind-10"
                className="flex h-11 min-w-12 items-center justify-center gap-1 rounded-full bg-white/15 px-2 font-sans text-xs font-extrabold text-white active:bg-white/25 disabled:opacity-40"
              >
                <SkipBack size={17} />
                <span>10s</span>
              </button>
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Pause lesson' : 'Play lesson'}
                data-testid="button-toggle-playback"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow-[0_3px_0_#b45309] active:scale-95"
              >
                {isPlaying ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" className="ml-0.5" />}
              </button>
              <button
                type="button"
                disabled={duration <= 0}
                onClick={() => skipByTenSeconds(10)}
                aria-label="ወደ ፊት (skip 10 seconds)"
                data-testid="button-forward-10"
                className="flex h-11 min-w-12 items-center justify-center gap-1 rounded-full bg-white/15 px-2 font-sans text-xs font-extrabold text-white active:bg-white/25 disabled:opacity-40"
              >
                <span>10s</span>
                <SkipForward size={17} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => void toggleLandscape()}
              aria-label={isLandscape ? 'Return video to portrait' : 'Full screen and rotate video'}
              data-testid="button-rotate-video"
              className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-slate-900/80 px-3 font-sans text-xs font-extrabold text-white shadow-lg active:scale-95"
            >
              <RotateCw size={18} />
              <span>{isLandscape ? 'Portrait' : 'Rotate'}</span>
            </button>
          </div>
        </div>
      </div>

      {hasVideoError && (
        <p
          role="status"
          data-testid="status-video-error"
          className="mt-4 rounded-[18px] bg-rose-50 px-4 py-3 text-center font-sans text-sm font-bold text-rose-700"
        >
          ቪዲዮው አልተከፈተም። እባክዎ እንደገና ይሞክሩ።
        </p>
      )}

      {!isLandscape && (
        <p className="mt-5 rounded-[20px] bg-white/85 px-4 py-3 text-center font-sans text-sm font-bold text-slate-600 shadow-sm">
          ቪዲዮውን ተመልከት፣ ፊደላቱንም ተማር! ⭐
        </p>
      )}
    </motion.section>
  );
}
