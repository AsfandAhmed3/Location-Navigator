import { useEffect, useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  Volume2,
  VolumeX,
  Play,
  Music2,
  Plus,
  Check,
} from 'lucide-react';

function AnimatedCanvasFallback({ palette, title, isPlaying }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId = 0;
    let tick = 0;

    const render = () => {
      if (isPlaying) tick += 0.025;
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, palette[0]);
      grad.addColorStop(0.55, palette[1]);
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural grid lines (industrial/editorial feel)
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1;
      const step = 48;
      const offset = (tick * 12) % step;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = offset; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Clean editorial title block
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 20px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, w / 2, h * 0.44);

      ctx.fillStyle = 'rgba(161,161,170,0.85)';
      ctx.font = '13px Inter, system-ui, sans-serif';
      ctx.fillText('Short-Form Video Stream', w / 2, h * 0.44 + 26);

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [palette, title, isPlaying]);

  return <canvas ref={canvasRef} width={450} height={800} className="h-full w-full object-cover" />;
}

export default function VideoSlide({
  video,
  isActive,
  isMuted,
  onToggleMute,
  onOpenComments,
  onShareToast,
}) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [followed, setFollowed] = useState(false);
  const [likeCount, setLikeCount] = useState(video.likes);
  const [bookmarkCount, setBookmarkCount] = useState(video.bookmarks);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || hasError) return;

    if (isActive) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [isActive, hasError]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handleTogglePlay = () => {
    if (hasError) {
      setIsPlaying((prev) => !prev);
      return;
    }
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleLike = (e) => {
    e.stopPropagation();
    setLiked((prev) => {
      setLikeCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleBookmark = (e) => {
    e.stopPropagation();
    setBookmarked((prev) => {
      setBookmarkCount((c) => (prev ? c - 1 : c + 1));
      return !prev;
    });
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(window.location.href);
      onShareToast?.('Session link copied to clipboard');
    } catch {
      onShareToast?.('Ready to share');
    }
  };

  return (
    <div
      onClick={handleTogglePlay}
      className="relative h-dvh-screen w-full snap-start snap-always bg-black flex items-center justify-center overflow-hidden select-none cursor-pointer"
    >
      {/* Video or Fallback Canvas */}
      {!hasError ? (
        <video
          ref={videoRef}
          src={isActive ? video.src : undefined}
          data-src={video.src}
          poster={video.poster}
          loop
          playsInline
          muted={isMuted}
          preload={isActive ? 'auto' : 'metadata'}
          onLoadStart={() => setIsLoading(true)}
          onCanPlay={() => setIsLoading(false)}
          onPlaying={() => {
            setIsLoading(false);
            setIsPlaying(true);
          }}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <AnimatedCanvasFallback
          palette={video.fallbackPalette}
          title={video.fallbackTitle}
          isPlaying={isPlaying && isActive}
        />
      )}

      {/* Subtle gradient overlays for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/80" />

      {/* Loading Spinner */}
      {isLoading && !hasError && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-white/25 border-t-cyan-400 animate-spin" />
        </div>
      )}

      {/* Paused Center Indicator */}
      {!isPlaying && !isLoading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-16 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center border border-white/20">
            <Play className="h-8 w-8 text-white fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Mute / Unmute Floating Button (Top Right) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
        className="absolute top-14 right-3 z-20 h-9 w-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:bg-black/65 transition"
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {/* Right-Side Interaction Panel */}
      <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-5">
        {/* Creator Avatar */}
        <div className="relative">
          <div
            className="h-12 w-12 rounded-full p-0.5 bg-white/80 shadow-lg"
          >
            <div className="h-full w-full rounded-full bg-zinc-900 flex items-center justify-center text-sm font-bold text-white">
              {video.avatarInitials}
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFollowed((f) => !f);
            }}
            aria-label="Follow creator"
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full flex items-center justify-center text-white shadow transition ${
              followed ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          >
            {followed ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          </button>
        </div>

        {/* Like */}
        <button
          type="button"
          onClick={handleLike}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="h-11 w-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center group-active:scale-90 transition">
            <Heart
              className={`h-7 w-7 transition ${
                liked ? 'text-rose-500 fill-rose-500 scale-110' : 'text-white'
              }`}
            />
          </div>
          <span className="text-xs font-medium text-white drop-shadow">{likeCount}</span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenComments(video);
          }}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="h-11 w-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center group-active:scale-90 transition">
            <MessageCircle className="h-7 w-7 text-white" />
          </div>
          <span className="text-xs font-medium text-white drop-shadow">{video.comments.length}</span>
        </button>

        {/* Bookmark */}
        <button
          type="button"
          onClick={handleBookmark}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="h-11 w-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center group-active:scale-90 transition">
            <Bookmark
              className={`h-7 w-7 transition ${
                bookmarked ? 'text-amber-400 fill-amber-400' : 'text-white'
              }`}
            />
          </div>
          <span className="text-xs font-medium text-white drop-shadow">{bookmarkCount}</span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={handleShare}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="h-11 w-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center group-active:scale-90 transition">
            <Share2 className="h-6 w-6 text-white" />
          </div>
          <span className="text-xs font-medium text-white drop-shadow">Share</span>
        </button>

        {/* Rotating Music Disc */}
        <div
          className={`h-11 w-11 rounded-full bg-gradient-to-tr from-zinc-900 via-zinc-700 to-zinc-900 border-4 border-zinc-800 flex items-center justify-center shadow-lg ${
            isPlaying && isActive ? 'animate-spin-slow' : ''
          }`}
        >
          <div className="h-4 w-4 rounded-full bg-zinc-300" />
        </div>
      </div>

      {/* Bottom-Left Creator & Caption Info */}
      <div className="absolute left-3.5 right-20 bottom-20 z-20 text-white space-y-1.5 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm drop-shadow">@{video.username}</span>
        </div>
        <p className="text-xs sm:text-sm text-zinc-100 leading-snug drop-shadow line-clamp-2">
          {video.caption}
        </p>
        <p className="text-xs font-medium text-zinc-300 drop-shadow">{video.hashtags}</p>
        <div className="flex items-center gap-2 pt-0.5 overflow-hidden max-w-[230px]">
          <Music2 className="h-3.5 w-3.5 text-white shrink-0" />
          <div className="overflow-hidden whitespace-nowrap text-xs text-slate-200">
            <span className="animate-marquee">
              {video.audio} &nbsp;&nbsp;•&nbsp;&nbsp; {video.audio} &nbsp;&nbsp;•&nbsp;&nbsp;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
