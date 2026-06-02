import React, { useState, useEffect } from 'react';
import { ThumbsUp, MessageSquare, Share2, Compass, ArrowUp, ArrowDown, Check, Send, RotateCw, Eye } from 'lucide-react';
import { 
  DBMediaItem, 
  DBComment, 
  fetchCommentsForMedia, 
  submitComment, 
  toggleLikeMedia 
} from '../firebase';
import { getMediaPlayUrl } from '../data';

interface ShortsViewerProps {
  shorts: DBMediaItem[];
}

export default function ShortsViewer({ shorts }: ShortsViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [comments, setComments] = useState<DBComment[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likesState, setLikesState] = useState<{ [id: string]: number }>({});
  const [likedMap, setLikedMap] = useState<{ [id: string]: boolean }>({});
  const [subscribedMap, setSubscribedMap] = useState<{ [id: string]: boolean }>({});
  const [isCopied, setIsCopied] = useState(false);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Focus item
  const currentShort = shorts[activeIndex];

  // Select next Short
  const nextShort = () => {
    if (activeIndex < shorts.length - 1) {
      setActiveIndex(activeIndex + 1);
      setShowComments(false);
      setUseIframeFallback(false);
    }
  };

  const prevShort = () => {
    if (activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
      setShowComments(false);
      setUseIframeFallback(false);
    }
  };

  // Seamless keyboard (Up/Down) & mouse-scroll transitions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        nextShort();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        prevShort();
      }
    };

    let lastScrollTime = 0;
    const handleWheel = (e: WheelEvent) => {
      const now = Date.now();
      if (now - lastScrollTime < 1000) return; // Debounce triggers
      
      if (e.deltaY > 60) {
        nextShort();
        lastScrollTime = now;
      } else if (e.deltaY < -60) {
        prevShort();
        lastScrollTime = now;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [activeIndex, shorts.length]);

  // Load comments
  useEffect(() => {
    if (!currentShort) return;
    let active = true;
    const loadComments = async () => {
      try {
        const list = await fetchCommentsForMedia(currentShort.id);
        if (active) {
          setComments(list);
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadComments();
    return () => {
      active = false;
    };
  }, [currentShort, activeIndex]);

  // Sync likes and interactions for active item
  useEffect(() => {
    if (!currentShort) return;
    if (likesState[currentShort.id] === undefined) {
      setLikesState((prev) => ({ ...prev, [currentShort.id]: currentShort.likes || 0 }));
    }
  }, [currentShort, activeIndex]);

  if (!currentShort) {
    return (
      <div className="flex-1 bg-zinc-950 p-6 flex flex-col items-center justify-center text-center text-white h-[80vh]">
        <Compass className="w-12 h-12 text-red-500 animate-bounce mb-3" />
        <h3 className="font-bold text-lg">No Shorts Synced Yet</h3>
        <p className="text-zinc-500 text-xs mt-1.5 max-w-sm">
          Vertical aspect-ratio videos will appear in this format. Go to Home or trigger Admin sync to load folders.
        </p>
      </div>
    );
  }

  // Handle Likes
  const handleLike = async () => {
    const isCurrentlyLiked = likedMap[currentShort.id] || false;
    try {
      await toggleLikeMedia(currentShort.id, isCurrentlyLiked);
      setLikesState((prev) => ({
        ...prev,
        [currentShort.id]: (prev[currentShort.id] || 0) + (isCurrentlyLiked ? -1 : 1)
      }));
      setLikedMap((prev) => ({ ...prev, [currentShort.id]: !isCurrentlyLiked }));
    } catch (err) {
      console.error(err);
    }
  };

  // Subscribe state
  const handleSubscribe = () => {
    const isSub = subscribedMap[currentShort.id] || false;
    setSubscribedMap((prev) => ({ ...prev, [currentShort.id]: !isSub }));
  };

  // Save comment
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    const author = newCommentName.trim() || 'Shorts Enthusiast';
    try {
      const added = await submitComment(currentShort.id, author, newCommentText.trim());
      setComments((prev) => [added, ...prev]);
      setNewCommentText('');
    } catch (err) {
      console.error(err);
    }
  };

  // Copy share links
  const handleShare = () => {
    const link = `${window.location.origin}/?v=${currentShort.id}`;
    navigator.clipboard.writeText(link);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const isDemo = currentShort.id.startsWith('demo-');
  const videoPlayUrl = getMediaPlayUrl(currentShort);

  return (
    <div className="flex-1 bg-[#0f0f0f] text-white min-h-[calc(100vh-4rem)] flex lg:items-center justify-center p-4">
      
      {/* Container holding vertical player & floating actions sidebar */}
      <div className="relative flex items-end sm:items-center gap-4 w-full max-w-[450px] lg:max-w-[550px] justify-center">
        
        {/* Navigation Indicators floating on left */}
        <div className="absolute left-[-50px] top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3 z-20">
          <button
            onClick={prevShort}
            disabled={activeIndex === 0}
            className="w-10 h-10 bg-[#1a1a1a] border border-white/10 hover:bg-white/5 disabled:opacity-30 rounded-full flex items-center justify-center cursor-pointer text-zinc-300 transition-colors"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <span className="text-center font-mono text-xs text-white/40 font-bold">
            {activeIndex + 1}/{shorts.length}
          </span>
          <button
            onClick={nextShort}
            disabled={activeIndex === shorts.length - 1}
            className="w-10 h-10 bg-[#1a1a1a] border border-white/10 hover:bg-white/5 disabled:opacity-30 rounded-full flex items-center justify-center cursor-pointer text-zinc-300 transition-colors"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>

        {/* Vertical Player Box: aspect-[9/16] */}
        <div className="relative aspect-[9/16] w-full max-w-[360px] sm:max-w-[380px] bg-black rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
          {!useIframeFallback ? (
            <div className="w-full h-full relative group">
              <video
                src={isDemo ? videoPlayUrl : `https://drive.google.com/uc?export=download&confirm=no_antivirus&id=${currentShort.id}`}
                loop={false}
                autoPlay
                controls
                muted={isMuted}
                onEnded={nextShort}
                onError={() => {
                  console.warn("Direct stream error fallback to preview iframe");
                  setUseIframeFallback(true);
                }}
                className="w-full h-full object-cover outline-none"
              />
              
              {/* Custom floating sound toggle */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full cursor-pointer transition-colors border border-white/10 z-20 pointer-events-auto"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>
            </div>
          ) : (
            <div className="w-full h-full relative">
              <iframe
                src={`https://drive.google.com/file/d/${currentShort.id}/preview`}
                className="w-full h-full border-0 rounded-2xl pointer-events-auto"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title={currentShort.title}
              />
              <div className="absolute top-2 left-2 bg-black/75 backdrop-blur px-2 py-0.5 text-[9px] text-yellow-400 font-bold border border-yellow-500/20 rounded">
                Backup Viewer Active
              </div>
            </div>
          )}

          {/* Bottom metadata overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-5 pt-16 flex flex-col gap-2.5 pointer-events-none z-10">
            {/* Publisher info */}
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="w-7 h-7 rounded-full bg-red-650 font-bold text-xs flex items-center justify-center select-none text-white">
                {currentShort.parentFolderName[0]?.toUpperCase() || 'C'}
              </div>
              <span className="font-bold text-xs shadow-zinc-950/40 text-white truncate max-w-32">{currentShort.parentFolderName}</span>
              <button
                onClick={handleSubscribe}
                className={`text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider select-none leading-none border transition-all ${
                  subscribedMap[currentShort.id]
                    ? 'bg-white/10 text-white/60 border-white/10'
                    : 'bg-red-600 text-white border-red-500 hover:bg-red-500'
                }`}
              >
                {subscribedMap[currentShort.id] ? 'Subbed' : 'Subscribe'}
              </button>
            </div>

            {/* Shorts Title */}
            <p className="text-[12px] font-medium leading-snug break-words text-white/90">
              {currentShort.title}
            </p>

            {/* Scrolling music identifier */}
            <div className="flex items-center gap-1.5 text-white/40 text-[10px] font-medium select-none overflow-hidden truncate">
              <span className="animate-pulse">🎵</span>
              <span className="truncate">Original audio - {currentShort.parentFolderName}</span>
            </div>
          </div>
        </div>

        {/* Floating Sidebar Action panel */}
        <div className="flex flex-col gap-4 self-end sm:self-center mb-6 pl-1 pr-3 sm:px-0 z-20 shrink-0">
          
          {/* Like */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={handleLike}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 border ${
                likedMap[currentShort.id]
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-white/10 hover:bg-white/5 border-white/10 text-white'
              }`}
            >
              <ThumbsUp className={`w-4.5 h-4.5 ${likedMap[currentShort.id] ? 'fill-white' : ''}`} />
            </button>
            <span className="text-[11px] font-semibold text-white/40 select-none">
              {likesState[currentShort.id] || 0}
            </span>
          </div>

          {/* Comments Panel Toggle */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => setShowComments(!showComments)}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 border ${
                showComments ? 'bg-white/20 text-white border-white/10' : 'bg-white/10 hover:bg-white/5 border-white/10 text-white'
              }`}
            >
              <MessageSquare className="w-4.5 h-4.5" />
            </button>
            <span className="text-[11px] font-semibold text-white/40 select-none">
              {comments.length}
            </span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={handleShare}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105 border ${
                isCopied ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-white/10 hover:bg-white/5 border-white/10 text-white'
              }`}
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>
            <span className="text-[11px] font-semibold text-white/40 select-none">
              Share
            </span>
          </div>

        </div>

      </div>

      {/* Floating Comments Drawer (overlay style) for Shorts */}
      {showComments && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[350px] bg-[#0f0f0f] border-l border-white/10 shadow-2xl z-40 p-4 pt-20 flex flex-col gap-4 text-white">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-bold text-sm">Discussions ({comments.length})</h3>
            <button
              onClick={() => setShowComments(false)}
              className="text-white/40 hover:text-white text-xs font-semibold focus:outline-none"
            >
              ✕ Close
            </button>
          </div>

          {/* Comment thread list */}
          <div className="flex-1 overflow-y-auto flex flex-col gap-3 py-1 pr-1 font-sans">
            {comments.map((co) => (
              <div key={co.id} className="bg-white/5 p-3 rounded-lg flex gap-2.5 border border-white/10">
                <div className="w-6 h-6 rounded-full bg-white/10 text-white font-bold text-[10px] flex items-center justify-center shrink-0 border border-white/10">
                  {co.authorName[0]?.toUpperCase() || 'A'}
                </div>
                <div className="flex flex-col gap-1 overflow-hidden">
                  <span className="text-[10px] font-bold text-white/40">{co.authorName}</span>
                  <p className="text-[11px] text-white/80 leading-normal break-words">{co.text}</p>
                </div>
              </div>
            ))}

            {comments.length === 0 && (
              <div className="text-center p-6 text-white/30 font-mono text-[10px] mt-4 border border-dashed border-white/10 rounded-lg">
                No discussion. Be the first to comment below!
              </div>
            )}
          </div>

          {/* Form write in commenting */}
          <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2 mt-auto border-t border-white/10 pt-3">
            <input
              type="text"
              value={newCommentName}
              onChange={(e) => setNewCommentName(e.target.value)}
              placeholder="Guest Name"
              className="bg-black border border-white/10 rounded-md px-2.5 py-1 text-[11px] text-white placeholder-white/20 focus:outline-none"
            />
            <div className="flex bg-black border border-white/10 rounded-md overflow-hidden focus-within:border-red-500">
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Talk about this..."
                required
                className="w-full bg-transparent px-3 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-500 px-3 text-white flex items-center justify-center cursor-pointer font-bold text-xs"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
