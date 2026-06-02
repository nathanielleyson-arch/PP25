import { Home, Flame, Image, Radio, Library, Folder, CheckSquare } from 'lucide-react';
import { DBChannel } from '../firebase';

interface SidebarProps {
  channels: DBChannel[];
  activeChannelId: string | null;
  setActiveChannelId: (id: string | null) => void;
  currentTab: 'home' | 'shorts';
  setCurrentTab: (tab: 'home' | 'shorts') => void;
  onFilterType: (type: 'all' | 'video' | 'image') => void;
  filterType: 'all' | 'video' | 'image';
}

export default function Sidebar({
  channels,
  activeChannelId,
  setActiveChannelId,
  currentTab,
  setCurrentTab,
  onFilterType,
  filterType,
}: SidebarProps) {
  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-[#0f0f0f] border-r border-white/10 hidden md:flex flex-col text-zinc-300 py-3 px-2 z-35 overflow-y-auto">
      {/* High-level navigation */}
      <div className="flex flex-col gap-1 mb-4">
        <button
          onClick={() => {
            setCurrentTab('home');
            setActiveChannelId(null);
          }}
          className={`flex items-center gap-4 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
            currentTab === 'home' && activeChannelId === null
              ? 'bg-white/10 text-white font-bold'
              : 'hover:bg-white/5 hover:text-white'
          }`}
        >
          <Home className="w-4 h-4 text-red-500" />
          <span>Home</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('shorts');
            setActiveChannelId(null);
          }}
          className={`flex items-center gap-4 px-4 py-2.5 rounded-xl font-medium text-sm transition-all cursor-pointer ${
            currentTab === 'shorts'
              ? 'bg-white/10 text-white font-bold'
              : 'hover:bg-white/5 hover:text-white'
          }`}
        >
          <Flame className="w-4 h-4 text-amber-500" />
          <span>Shorts</span>
        </button>
      </div>

      <hr className="border-white/10 my-2 mx-2" />

      {/* Media Types Section */}
      <div className="px-3 py-2">
        <h4 className="text-[10px] text-white/40 font-bold uppercase tracking-widest mb-2 font-sans">Media Formats</h4>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => onFilterType('all')}
            className={`flex items-center gap-3.5 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              filterType === 'all' ? 'bg-white/10 text-white font-bold' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Library className="w-3.5 h-3.5 text-zinc-400" />
            <span>Show All Media</span>
          </button>
          
          <button
            onClick={() => onFilterType('video')}
            className={`flex items-center gap-3.5 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              filterType === 'video' ? 'bg-white/10 text-white font-bold' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>Videos Only</span>
          </button>

          <button
            onClick={() => onFilterType('image')}
            className={`flex items-center gap-3.5 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              filterType === 'image' ? 'bg-white/10 text-white font-bold' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <Image className="w-3.5 h-3.5 text-emerald-400" />
            <span>Images & Photos</span>
          </button>
        </div>
      </div>

      <hr className="border-white/10 my-2 mx-2" />

      {/* Synchronized Channels list */}
      <div className="flex-1 px-2 pt-2">
        <h4 className="text-[10px] text-white/40 font-bold uppercase tracking-widest px-2 mb-3 font-sans">
          Drive Channels
        </h4>
        <div className="flex flex-col gap-1 max-h-[calc(100vh-22rem)] overflow-y-auto pr-1">
          {channels.map((chan) => {
            const isSelected = activeChannelId === chan.id;
            // Avatar letter
            const firstLetter = chan.name[0].toUpperCase() || 'C';

            return (
              <button
                key={chan.id}
                onClick={() => {
                  setCurrentTab('home');
                  setActiveChannelId(chan.id);
                }}
                className={`flex items-center justify-between w-full px-2 py-2 rounded-lg transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-white/10 text-white font-bold'
                    : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs shrink-0 select-none ${
                    isSelected ? 'bg-red-650 text-white' : 'bg-white/10 text-zinc-300'
                  }`}>
                    {firstLetter}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-medium truncate leading-tight pr-1">{chan.name}</p>
                    <p className="text-[9px] text-white/50 leading-none mt-0.5">
                      {chan.subscriberCount >= 1000000 
                        ? `${(chan.subscriberCount / 1000000).toFixed(1)}M subs`
                        : chan.subscriberCount >= 1000
                          ? `${(chan.subscriberCount / 1000).toFixed(0)}K subs`
                          : `${chan.subscriberCount} subs`
                      }
                    </p>
                  </div>
                </div>
                {(chan.videoCount > 0 || chan.imageCount > 0) && (
                  <span className="text-[9px] bg-white/10 text-white/40 px-1.5 py-0.5 rounded-full font-semibold scale-90">
                    {chan.videoCount + chan.imageCount}
                  </span>
                )}
              </button>
            );
          })}

          {channels.length === 0 && (
            <div className="px-3 py-4 text-center border border-dashed border-white/10 rounded-xl">
              <p className="text-[11px] text-white/40 font-medium">No custom channels scanned.</p>
              <p className="text-[9px] text-white/30 mt-1 mt-1">Sync your Drive folder to build channels.</p>
            </div>
          )}
        </div>
      </div>

      {/* Aesthetic credit banner */}
      <div className="mt-auto p-3 bg-black/40 border border-white/10 rounded-xl mb-2 mx-1.5 text-center flex flex-col gap-1">
        <p className="text-[10px] text-white/40 leading-tight">
          Powered securely via **Google Drive API** read-only integration.
        </p>
        <span className="text-[8px] text-white/30 font-mono">
          Vite • React • Cloud Run
        </span>
      </div>
    </aside>
  );
}
