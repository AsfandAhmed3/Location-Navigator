import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Home,
  Compass,
  PlusSquare,
  MessageSquare,
  User,
  Search,
  ShieldAlert,
  X,
  Send,
} from 'lucide-react';
import api from '../../services/api';
import VideoSlide from '../../components/visitor/VideoSlide';
import GpsConsentCard from '../../components/visitor/GpsConsentCard';

const DEMO_VIDEOS = [
  {
    id: 'v1',
    username: 'pulse_field',
    avatarInitials: 'PF',
    caption:
      'City-level IP routing vs. device GPS telemetry: understanding how modern web apps request location.',
    hashtags: '#CyberSecurity #Geolocation #WebPrivacy #PulseClip',
    audio: 'Original Audio - Pulse Field',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    fallbackPalette: ['#18181b', '#27272a'],
    fallbackTitle: 'IP vs GPS Geolocation',
    likes: 1420,
    bookmarks: 318,
    comments: [
      { user: 'net_explorer', text: 'Great visual breakdown of ISP routing!' },
      { user: 'privacy_first', text: 'Glad GPS always asks for browser permission first.' },
    ],
  },
  {
    id: 'v2',
    username: 'network_ops',
    avatarInitials: 'NO',
    caption:
      'VPNs and Proxies mask your public IP address, while browser geolocation remains permission-gated.',
    hashtags: '#VPN #NetworkIntelligence #Infosec #Education',
    audio: 'Studio Telemetry - Network Ops',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    fallbackPalette: ['#1c1917', '#292524'],
    fallbackTitle: 'VPN & Proxy Telemetry',
    likes: 892,
    bookmarks: 145,
    comments: [
      { user: 'sec_student', text: 'Helpful for our university cybersecurity project!' },
    ],
  },
  {
    id: 'v3',
    username: 'sec_standards',
    avatarInitials: 'SS',
    caption:
      'HTML5 Geolocation API enforces HTTPS and explicit user consent before sharing coordinates.',
    hashtags: '#WebSecurity #HTML5 #ConsentFirst #PulseClip',
    audio: 'Ambient Mix - Sec Standards',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    fallbackPalette: ['#18181b', '#3f3f46'],
    fallbackTitle: 'Location Consent Architecture',
    likes: 2150,
    bookmarks: 540,
    comments: [
      { user: 'dev_ops', text: 'Zero dark patterns — transparent consent is the right way.' },
    ],
  },
];

export default function TrackFeedPage() {
  const { uniqueId } = useParams();
  const feedRef = useRef(null);

  const [sessionState, setSessionState] = useState({
    loading: true,
    active: true,
    error: '',
    visitId: null,
    campaignName: '',
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [feedMode, setFeedMode] = useState('For You');
  const [showConsentCard, setShowConsentCard] = useState(true);
  const [commentDrawerVideo, setCommentDrawerVideo] = useState(null);
  const [newComment, setNewComment] = useState('');
  const [toast, setToast] = useState('');

  const showToastMsg = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // Register visit on mount
  useEffect(() => {
    let cancelled = false;
    async function initVisit() {
      if (!uniqueId) {
        setSessionState({
          loading: false,
          active: false,
          error: 'Invalid tracking session URL.',
          visitId: null,
          campaignName: '',
        });
        return;
      }

      try {
        const res = await api.post(`/track/${uniqueId}/visit`);
        if (!cancelled) {
          setSessionState({
            loading: false,
            active: res.data.active,
            error: '',
            visitId: res.data.visitId,
            campaignName: res.data.campaignName,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setSessionState({
            loading: false,
            active: false,
            error:
              err.response?.data?.message ||
              'This tracking link is inactive or could not be found.',
            visitId: null,
            campaignName: '',
          });
        }
      }
    }
    initVisit();
    return () => {
      cancelled = true;
    };
  }, [uniqueId]);

  // Observe active video slide during snap scroll
  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;

    const slides = Array.from(container.children);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { root: container, threshold: 0.65 }
    );

    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [sessionState.loading, sessionState.active]);

  const handleConsentResult = async (payload) => {
    if (!sessionState.visitId) return;
    try {
      await api.post(`/track/${uniqueId}/gps`, {
        visitId: sessionState.visitId,
        ...payload,
      });
    } catch {
      // Keep UI responsive even if telemetry fails
    }
  };

  const handleNavClick = (tab) => {
    setActiveTab(tab);
    if (tab !== 'Home') {
      showToastMsg(`${tab} view — Educational PulseClip Demo`);
    }
  };

  if (sessionState.loading) {
    return (
      <div className="h-dvh-screen w-full bg-black flex flex-col items-center justify-center gap-3 text-white">
        <div className="h-10 w-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
        <p className="text-xs text-slate-400 tracking-wide">Loading PulseClip Stream...</p>
      </div>
    );
  }

  if (!sessionState.active) {
    return (
      <div className="min-h-screen bg-[#050a14] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#0b1222] border border-[#1d2b48] p-6 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
            <ShieldAlert className="h-6 w-6 text-rose-400" />
          </div>
          <h1 className="text-lg font-semibold text-white">Tracking Link Unavailable</h1>
          <p className="text-sm text-slate-400">{sessionState.error}</p>
          <Link
            to="/visitor-info"
            className="inline-block px-4 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-medium hover:bg-cyan-500/25 transition"
          >
            Learn About This Platform
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh-screen w-full bg-black flex items-center justify-center overflow-hidden">
      {/* Phone-like 9:16 frame on desktop, edge-to-edge on mobile */}
      <div className="relative h-dvh-screen w-full md:max-w-[430px] md:border-x md:border-zinc-800/80 bg-black overflow-hidden">
        {/* Top Overlay Header */}
        <header className="absolute top-0 inset-x-0 z-30 pt-3 pb-2 px-3 bg-gradient-to-b from-black/70 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
            <span className="text-sm font-bold tracking-tight text-white">PulseClip</span>
          </div>

          <div className="flex items-center gap-4 text-sm font-semibold">
            {['Following', 'For You'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFeedMode(mode)}
                className={`relative pb-1 transition ${
                  feedMode === mode ? 'text-white' : 'text-white/60 hover:text-white/85'
                }`}
              >
                {mode}
                {feedMode === mode && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded-full bg-white" />
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => showToastMsg('Search — PulseClip')}
            aria-label="Search"
            className="h-9 w-9 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition"
          >
            <Search className="h-5 w-5" />
          </button>
        </header>

        {/* Transparent GPS Consent Pop-Up Modal (Appears on Link Open) */}
        {showConsentCard && (
          <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <GpsConsentCard
              onConsentResult={handleConsentResult}
              onDismiss={() => setShowConsentCard(false)}
              onSuccessToast={showToastMsg}
            />
          </div>
        )}

        {/* Vertical Snap-Scroll Video Feed */}
        <div
          ref={feedRef}
          className="h-dvh-screen w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar scroll-smooth"
        >
          {DEMO_VIDEOS.map((video, idx) => (
            <div key={video.id} data-index={idx} className="h-dvh-screen w-full snap-start">
              <VideoSlide
                video={video}
                isActive={idx === activeIndex}
                isMuted={isMuted}
                onToggleMute={() => setIsMuted((m) => !m)}
                onOpenComments={(vid) => setCommentDrawerVideo(vid)}
                onShareToast={showToastMsg}
              />
            </div>
          ))}
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-zinc-900/95 border border-white/15 text-xs text-white shadow-xl whitespace-nowrap">
            {toast}
          </div>
        )}

        {/* Comment Drawer */}
        {commentDrawerVideo && (
          <div
            onClick={() => setCommentDrawerVideo(null)}
            className="absolute inset-0 z-40 bg-black/50 flex items-end"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-2xl bg-[#0e1525] border-t border-white/10 p-4 pb-6 max-h-[60vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-sm font-semibold text-white">
                  Comments ({commentDrawerVideo.comments.length})
                </span>
                <button
                  type="button"
                  onClick={() => setCommentDrawerVideo(null)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-3 space-y-3">
                {commentDrawerVideo.comments.map((c, i) => (
                  <div key={i} className="text-xs space-y-0.5">
                    <span className="font-semibold text-cyan-300">@{c.user}</span>
                    <p className="text-slate-200">{c.text}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newComment.trim()) return;
                  commentDrawerVideo.comments.push({
                    user: 'visitor_you',
                    text: newComment.trim(),
                  });
                  setNewComment('');
                }}
                className="flex items-center gap-2 pt-2 border-t border-white/10"
              >
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-full px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="p-2 rounded-full bg-cyan-500 text-white hover:bg-cyan-400 transition"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Fixed Bottom Navigation Bar */}
        <nav className="absolute bottom-0 inset-x-0 z-30 bg-black/80 backdrop-blur-md border-t border-white/10 pb-safe">
          <div className="flex items-center justify-around h-14 px-2">
            {[
              { name: 'Home', icon: Home },
              { name: 'Discover', icon: Compass },
              { name: 'Upload', icon: PlusSquare, special: true },
              { name: 'Inbox', icon: MessageSquare },
              { name: 'Profile', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = activeTab === item.name;
              if (item.special) {
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleNavClick(item.name)}
                    aria-label={item.name}
                    className="flex flex-col items-center justify-center"
                  >
                    <div className="px-3.5 py-1 rounded-xl bg-white text-zinc-950 shadow-md">
                      <Icon className="h-5 w-5" />
                    </div>
                  </button>
                );
              }
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleNavClick(item.name)}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                    isSelected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isSelected ? 'text-white' : ''}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
