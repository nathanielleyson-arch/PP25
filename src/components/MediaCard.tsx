import React from 'react';
import { Play, Image, Eye, ThumbsUp } from 'lucide-react';
import { DBMediaItem } from '../firebase';

interface MediaCardProps {
  key?: any;
  item: DBMediaItem;
  onClick: () => void;
  onChannelSelect: (id: string) => void;
}

export default function MediaCard({ item, onClick, onChannelSelect }: MediaCardProps) {
  // Format views
  const formatViews = (val: number) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M views`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}K views`;
    return `${val} views`;
  };

  // Convert ISO duration or timestamps nicely
  const getRelativeTime = (isoString?: string) => {
    if (!isoString) return "Recently";
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffHrs = Math.floor(diffMs / 3600000);
      
      if (diffHrs < 1) return "Just now";
      if (diffHrs < 24) return `${diffHrs} hours ago`;
      const diffDays = Math.floor(diffHrs / 24);
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 30) return `${diffDays} days ago`;
      const diffMonths = Math.floor(diffDays / 30);
      return `${diffMonths} months ago`;
    } catch {
      return "Recently";
    }
  };

  // Human file sizes
  const formatSize = (bytes: number): string => {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    if (mb >= 102) return `${(mb / 1024).toFixed(1)} GB`;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className="flex flex-col gap-3 group px-1 py-1 text-white">
      {/* Thumbnail block with interaction preview */}
      <div 
        onClick={onClick}
        className="relative aspect-video rounded-xl bg-black overflow-hidden cursor-pointer border border-white/10 focus:outline-none transition-transform duration-200 ease-out hover:scale-[1.02] shadow-md shadow-black/80"
      >
        <img
          src={item.thumbnailUrl}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-opacity duration-300 pointer-events-none"
          loading="lazy"
          onError={(e) => {
            // Placeholder backup image
            (e.currentTarget as HTMLImageElement).src = item.type === 'video' 
              ? 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800' 
              : 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?q=80&w=800';
          }}
        />

        {/* Hover translucent overlay play actions */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <div className="bg-red-600 hover:bg-red-500 p-3 rounded-full scale-90 group-hover:scale-100 transition-transform duration-200 shadow-lg shadow-red-900/40">
            {item.type === 'video' ? (
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            ) : (
              <Image className="w-5 h-5 text-white" />
            )}
          </div>
        </div>

        {/* corner media type/dimension descriptors */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-black/80 backdrop-blur px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider">
          {item.type === 'video' ? (
            <>
              {item.isShort ? (
                <span className="text-red-400 font-extrabold uppercase scale-90">Short</span>
              ) : (
                <span className="text-amber-400 uppercase">Video</span>
              )}
              {formatSize(item.size) && (
                <span className="border-l border-white/10 pl-1.5 text-white/40">{formatSize(item.size)}</span>
              )}
            </>
          ) : (
            <>
              <span className="text-emerald-400 uppercase">Photo</span>
              {formatSize(item.size) && (
                <span className="border-l border-white/10 pl-1.5 text-white/40">{formatSize(item.size)}</span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Media Meta Info Block */}
      <div className="flex gap-3">
        {/* Channel avatar display initials */}
        <div 
          onClick={() => onChannelSelect(item.parentFolderId)}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-red-600 transition-colors text-white font-bold flex items-center justify-center text-xs cursor-pointer select-none shrink-0"
        >
          {item.parentFolderName[0]?.toUpperCase() || 'C'}
        </div>

        {/* Text descriptions */}
        <div className="flex flex-col gap-1 overflow-hidden">
          <h3 
            onClick={onClick}
            className="text-sm font-semibold text-white line-clamp-1 leading-tight cursor-pointer hover:text-red-500 transition-colors"
            title={item.title}
          >
            {item.title}
          </h3>

          <div className="flex flex-col text-xs text-white/50 leading-normal">
            <span 
              onClick={() => onChannelSelect(item.parentFolderId)}
              className="hover:text-white transition-colors cursor-pointer truncate font-medium flex items-center gap-1"
            >
              {item.parentFolderName}
            </span>

            {/* views and sync metrics */}
            <div className="flex items-center gap-1.5 font-sans mt-0.5 text-white/40 scale-95 origin-left">
              <span className="flex items-center gap-0.5 shrink-0">
                <Eye className="w-3 h-3 text-white/30" />
                {formatViews(item.views)}
              </span>
              <span className="text-[10px]">•</span>
              <span className="truncate">{getRelativeTime(item.createdAt)}</span>
            </div>

            {/* Brief Description */}
            {item.description && (
              <p className="text-[11px] text-white/50 line-clamp-2 mt-1 leading-normal font-normal cursor-pointer" onClick={onClick} title={item.description}>
                {item.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
