import React, { useState, useEffect } from 'react';
import { ThumbsUp, Share2, Download, Check, Send, ChevronDown, ChevronUp, Clock, Eye, SendHorizontal } from 'lucide-react';
import { 
  DBMediaItem, 
  DBComment, 
  fetchCommentsForMedia, 
  submitComment, 
  toggleLikeMedia, 
  incrementViewCount 
} from '../firebase';
import { getMediaPlayUrl } from '../data';

interface MediaDetailProps {
  item: DBMediaItem;
  onClose: () => void;
  onSelectRecommendation: (newItem: DBMediaItem) => void;
  recommendations: DBMediaItem[];
}

export default function MediaDetail({
  item,
  onClose,
  onSelectRecommendation,
  recommendations,
}: MediaDetailProps) {
  const [comments, setComments] = useState<DBComment[]>([]);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentText, setNewCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(item.likes || 0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  // Trigger increment view count on entry
  useEffect(() => {
    incrementViewCount(item.id);
  }, [item.id]);

  // Load comments
  useEffect(() => {
    let active = true;
    const loadComments = async () => {
      try {
        const list = await fetchCommentsForMedia(item.id);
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
  }, [item.id]);

  // Initialize interactive state
  useEffect(() => {
    setLikesCount(item.likes || 0);
    setIsLiked(false);
  }, [item]);

  // Handle Like trigger
  const handleLikeClick = async () => {
    try {
      await toggleLikeMedia(item.id, isLiked);
      setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
      setIsLiked(!isLiked);
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment submission
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const author = newCommentName.trim() || 'Anonymous Viewer';
    setIsSubmittingComment(true);
    try {
      const added = await submitComment(item.id, author, newCommentText.trim());
      setComments((prev) => [added, ...prev]);
      setNewCommentText('');
    } catch (err) {
      alert("Firestore security rules require accurate comment schema definitions.");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Copy app link
  const handleShareClick = () => {
    const shareUrl = `${window.location.origin}/?v=${item.id}`;
    navigator.clipboard.writeText(shareUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Human view counts
  const formatViews = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M views`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}K views`;
    return `${val} views`;
  };

  const getRelativeTime = (isoString?: string) => {
    if (!isoString) return "Recently";
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffHrs = Math.floor(diffMs / 3600000);
      if (diffHrs < 24) return "Today";
      const diffDays = Math.floor(diffHrs / 24);
      if (diffDays === 1) return "Yesterday";
      return `${diffDays} days ago`;
    } catch {
      return "Recently";
    }
  };

  const playUrl = getMediaPlayUrl(item);
  const isDemo = item.id.startsWith('demo-');

  return (
    <div className="fixed inset-0 top-16 bg-[#0f0f0f] z-30 overflow-y-auto text-white">
      {/* Top action header */}
      <div className="sticky top-0 bg-[#0f0f0f]/95 backdrop-blur-md h-12 flex items-center justify-between px-4 sm:px-6 border-b border-white/10 z-10">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-white/40 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
        >
          ✕ Close Player
        </button>
        <span className="text-white/30 font-mono text-[10px] hidden sm:block">
          Playing File ID: {item.id}
        </span>
      </div>

      {/* Main player layout grid */}
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Player, Title, Comment thread */}
        <div className="lg:col-span-2 flex flex-col gap-5">
          
          {/* Active Canvas player wrapper */}
          <div className="bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
            {item.type === 'video' ? (
              isDemo ? (
                // Use default video stream directly for mock/demos
                <video
                  src={playUrl}
                  controls
                  autoPlay
                  className="w-full aspect-video outline-none"
                />
              ) : (
                // Render secure Drive file inside inline frame
                <div className="w-full aspect-video bg-black flex items-center justify-center">
                  <iframe
                    src={`https://drive.google.com/file/d/${item.id}/preview`}
                    className="w-full h-full border-0 rounded-2xl"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title={item.title}
                  />
                </div>
              )
            ) : (
              // Lightbox image previewer
              <div className="w-full min-h-[400px] max-h-[600px] bg-black flex items-center justify-center py-4 relative">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[500px] object-contain rounded-lg shadow-xl"
                />
              </div>
            )}
          </div>

          {/* Title description segment */}
          <div className="flex flex-col gap-3">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight leading-tight">
              {item.title}
            </h1>            {/* Author actions control panel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              
              {/* Channel metadata */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-650 text-white font-bold text-sm flex items-center justify-center">
                  {item.parentFolderName[0]?.toUpperCase() || 'C'}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">{item.parentFolderName}</h3>
                  <p className="text-[11px] text-white/40">Synced Channel Spotlight</p>
                </div>
                
                {/* Simulated subscription action */}
                <button
                  onClick={() => setIsSubscribed(!isSubscribed)}
                  className={`ml-3 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isSubscribed 
                      ? 'bg-white/10 hover:bg-white/5 text-white' 
                      : 'bg-white hover:bg-zinc-205 text-black'
                  }`}
                >
                  {isSubscribed ? '✓ Subscribed' : 'Subscribe'}
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Like Button */}
                <button
                  onClick={handleLikeClick}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isLiked 
                      ? 'bg-red-950/40 text-red-400 border border-red-900/40' 
                      : 'bg-white/10 hover:bg-white/5 border border-white/10 text-white'
                  }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-400' : ''}`} />
                  <span>{likesCount}</span>
                </button>

                {/* Share Button */}
                <button
                  onClick={handleShareClick}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/5 border border-white/10 text-white px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
                      <span className="text-emerald-400 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </>
                  )}
                </button>

                {/* External Download link from API */}
                {!isDemo && (
                  <a
                    href={`https://drive.google.com/uc?export=download&id=${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/5 border border-white/10 text-white/80 hover:text-white px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                )}
              </div>
            </div>

            {/* Expandable Meta details panel box */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-2">
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="text-white/80">{formatViews(item.views + (isLiked ? 1 : 0))} views</span>
                <span className="text-white/30">•</span>
                <span className="text-white/80">{getRelativeTime(item.createdAt)}</span>
                <span className="text-white/30">•</span>
                <span className="text-red-400 text-[10px] bg-white/10 border border-white/10 px-2 py-0.5 rounded-full font-bold tracking-wide uppercase">
                  {item.type}
                </span>
              </div>

              {/* description block */}
              <div className={`text-xs text-white/70 leading-relaxed font-sans overflow-hidden transition-all duration-300 ${
                isDescExpanded ? 'max-h-[500px]' : 'max-h-16'
              }`}>
                <p>
                  Welcome to this creative upload hosted on the DriveTube platform dashboard. This post represents the media title: <strong className="text-white">"{item.title}"</strong>.
                </p>
                <p className="mt-2 text-white/50">
                  Folder context: {item.parentFolderName} ({item.parentFolderId}). Sycned from secure public directories safely on the server. You can find more uploads on this specific channel page in the sidebar catalog.
                </p>
                <div className="mt-3 flex gap-2 font-semibold text-red-400">
                  <span>#DriveTube</span>
                  <span>#{item.parentFolderName.replace(/\s+/g, '')}</span>
                  <span>#{item.type}</span>
                </div>
              </div>

              <button
                onClick={() => setIsDescExpanded(!isDescExpanded)}
                className="flex items-center gap-1.5 text-xs font-bold text-white/40 hover:text-white mt-1 pt-1.5 self-start border-t border-white/10 w-full"
              >
                {isDescExpanded ? (
                  <>
                    <span>Show Less</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Show More</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>  </div>
                    {/* Comments section block */}
          <div className="flex flex-col gap-4 mt-4">
            <h3 className="text-lg font-bold border-b border-white/10 pb-3">
              Discussion Thread ({comments.length})
            </h3>

            {/* Form writing new comment */}
            <form onSubmit={handleCommentSubmit} className="flex flex-col gap-3 bg-white/5 border border-white/10 p-4 rounded-xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-widest font-semibold font-sans">Your Name</label>
                  <input
                    type="text"
                    value={newCommentName}
                    onChange={(e) => setNewCommentName(e.target.value)}
                    placeholder="Guest Commenter"
                    className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] text-white/40 uppercase tracking-widest font-semibold font-sans">Message</label>
                <div className="flex bg-black border border-white/10 rounded-lg p-1.5 focus-within:border-red-500 transition-colors">
                  <textarea
                    rows={2}
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    required
                    className="w-full bg-transparent px-2.5 py-1.5 text-xs text-white placeholder-white/25 focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingComment}
                    className="bg-red-650 hover:bg-red-500 disabled:bg-white/10 self-end p-2.5 rounded-lg text-white transition-all cursor-pointer"
                  >
                    <SendHorizontal className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>

            {/* List comment stream */}
            <div className="flex flex-col gap-3 min-h-24">
              {comments.map((comm) => (
                <div key={comm.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/10 text-white font-bold text-xs flex items-center justify-center shrink-0 border border-white/10">
                    {comm.authorName[0]?.toUpperCase() || 'A'}
                  </div>
                  <div className="flex flex-col gap-1.5 overflow-hidden">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-white/90">{comm.authorName}</span>
                      <span className="text-white/20">•</span>
                      <span className="text-[10px] text-white/40">{getRelativeTime(comm.createdAt)}</span>
                    </div>
                    <p className="text-xs text-white/80 leading-relaxed break-words">{comm.text}</p>
                  </div>
                </div>
              ))}

              {comments.length === 0 && (
                <div className="text-center p-8 bg-white/5 border border-dashed border-white/10 rounded-xl">
                  <p className="text-xs text-white/30 font-mono">No comments posted yet. Be the first to start the discussion!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Recommendations Sidebar list */}
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-white/40 font-sans">Suggested Uploads</h2>
          <div className="flex flex-col gap-3.5 max-h-[800px] overflow-y-auto pr-1">
            {recommendations
              .filter((rec) => rec.id !== item.id)
              .map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => onSelectRecommendation(rec)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/15 rounded-xl overflow-hidden flex gap-3 p-1.5 cursor-pointer transition-all hover:scale-[1.01] shadow-sm select-none"
                >
                  <div className="relative aspect-video w-28 rounded-lg overflow-hidden shrink-0 border border-white/10">
                    <img
                      src={rec.thumbnailUrl}
                      alt={rec.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 right-1 bg-black/80 px-1 rounded text-[8px] font-bold text-white/60 uppercase tracking-widest leading-none py-0.5">
                      {rec.type}
                    </div>
                  </div>
                  <div className="flex flex-col justify-between overflow-hidden py-0.5">
                    <div>
                      <h4 className="text-xs font-bold text-white line-clamp-2 leading-tight pr-1 hover:text-red-500">
                        {rec.title}
                      </h4>
                      <p className="text-[10px] text-white/40 truncate mt-1">{rec.parentFolderName}</p>
                    </div>
                    <p className="text-[9px] text-white/30 font-mono mt-0.5">
                      {formatViews(rec.views)}
                    </p>
                  </div>
                </div>
              ))}

            {recommendations.length <= 1 && (
              <div className="p-4 text-center border border-dashed border-white/10 rounded-xl font-sans text-xs text-white/40">
                No items recommended
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
