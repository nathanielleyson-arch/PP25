import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Compass, Sparkles, FolderIcon, RefreshCw, AlertCircle } from 'lucide-react';
import { 
  db, 
  auth, 
  initAuth, 
  fetchChannelsFromDB, 
  fetchMediaFromDB, 
  DBChannel, 
  DBMediaItem 
} from './firebase';
import { DEMO_CHANNELS, DEMO_MEDIA } from './data';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MediaCard from './components/MediaCard';
import MediaDetail from './components/MediaDetail';
import ShortsViewer from './components/ShortsViewer';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [channels, setChannels] = useState<DBChannel[]>([]);
  const [mediaItems, setMediaItems] = useState<DBMediaItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState<'home' | 'shorts'>('home');
  const [selectedMedia, setSelectedMedia] = useState<DBMediaItem | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'video' | 'image'>('all');
  const [folderId, setFolderId] = useState('1FdT1QS7HGTJ3VBiA-I0vhMr8UgV55q7k');
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'views' | 'likes'>('newest');

  // Initialize Auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser) => {
        setUser(currentUser);
      },
      () => {
        setUser(null);
      }
    );
    return () => {
      unsubscribe();
    };
  }, []);

  // Fetch from DB or fallback statically
  const loadDatabaseContent = async () => {
    setIsLoading(true);
    try {
      const dbChannels = await fetchChannelsFromDB();
      const dbMedia = await fetchMediaFromDB();

      if (dbChannels.length > 0 && dbMedia.length > 0) {
        // Feed live synced data from Firestore
        setChannels(dbChannels);
        setMediaItems(dbMedia);
      } else {
        // Fallback to beautiful stock demo entries for AI Studio preview safety
        setChannels(DEMO_CHANNELS);
        setMediaItems(DEMO_MEDIA);
      }
    } catch (err) {
      console.error("Database read issues, defaulting securely to demo presets.", err);
      setChannels(DEMO_CHANNELS);
      setMediaItems(DEMO_MEDIA);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDatabaseContent();
  }, []);

  // Parse deep-linked video parameters e.g., ?v=some-id
  useEffect(() => {
    if (mediaItems.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const videoId = params.get('v');
    if (videoId) {
      const found = mediaItems.find((itm) => itm.id === videoId);
      if (found) {
        setSelectedMedia(found);
      }
    }
  }, [mediaItems]);

  // Deep-linking update handler
  const handleSelectMediaItem = (item: DBMediaItem) => {
    setSelectedMedia(item);
    // Push state parameter to browser history
    const path = `${window.location.origin}${window.location.pathname}?v=${item.id}`;
    window.history.pushState({ path }, '', path);
  };

  const handleClosePlayer = () => {
    setSelectedMedia(null);
    // Clear state parameter
    const path = `${window.location.origin}${window.location.pathname}`;
    window.history.pushState({ path }, '', path);
  };

  // Filter computation logic
  const filteredActiveFolder = activeChannelId 
    ? mediaItems.filter((m) => m.parentFolderId === activeChannelId)
    : mediaItems;

  const filteredType = filterType === 'all'
    ? filteredActiveFolder
    : filteredActiveFolder.filter((m) => m.type === filterType);

  const finalFilteredList = searchQuery.trim() === ''
    ? filteredType
    : filteredType.filter((m) => {
        const query = searchQuery.toLowerCase();
        return (
          m.title.toLowerCase().includes(query) ||
          m.parentFolderName.toLowerCase().includes(query)
        );
      });

  // Sorting logic based on selection (Newest First by default)
  const sortedFinalList = [...finalFilteredList].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    }
    if (sortBy === 'views') {
      return (b.views || 0) - (a.views || 0);
    }
    if (sortBy === 'likes') {
      return (b.likes || 0) - (a.likes || 0);
    }
    return 0;
  });

  // Filter vertical Shorts specifically
  const shortsList = mediaItems.filter((m) => m.isShort && m.type === 'video');

  // Load target channel for detail viewing
  const activeFocusChannel = channels.find((c) => c.id === activeChannelId);

  return (
    <div className="bg-[#0f0f0f] min-h-screen font-sans text-white selection:bg-red-650 selection:text-white pb-12">
      
      {/* Absolute top Header bar controls */}
      <Header
        user={user}
        onSearch={setSearchQuery}
        onSyncComplete={loadDatabaseContent}
        folderId={folderId}
        setFolderId={setFolderId}
      />

      <div className="flex pt-16">
        {/* Core Side navigation board */}
        <Sidebar
          channels={channels}
          activeChannelId={activeChannelId}
          setActiveChannelId={setActiveChannelId}
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          onFilterType={setFilterType}
          filterType={filterType}
        />

        {/* Content canvas pane */}
        <main className="flex-1 md:ml-64 p-4 sm:p-6 transition-all duration-300">
          
          {currentTab === 'home' ? (
            <div className="flex flex-col gap-6">
              
              {/* Channel Spotlight header if deep focused */}
              {activeFocusChannel && (
                <div className="relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-2xl backdrop-blur-md">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-red-650" />
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/10 text-white font-black text-xl flex items-center justify-center shrink-0 border border-white/10">
                      {activeFocusChannel.name[0]?.toUpperCase() || 'C'}
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{activeFocusChannel.name}</h2>
                      <p className="text-xs text-white/60 mt-1 max-w-xl line-clamp-2 leading-relaxed">
                        {activeFocusChannel.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2.5 text-[10px] sm:text-xs text-white/40 font-semibold font-mono">
                        <span>
                          {activeFocusChannel.subscriberCount >= 1000000 
                            ? `${(activeFocusChannel.subscriberCount / 1000000).toFixed(1)}M subscribers`
                            : activeFocusChannel.subscriberCount >= 1000
                              ? `${(activeFocusChannel.subscriberCount / 1000).toFixed(0)}K subscribers`
                              : `${activeFocusChannel.subscriberCount} subscribers`
                          }
                        </span>
                        <span>•</span>
                        <span className="text-red-400">{activeFocusChannel.videoCount} Videos</span>
                        <span>•</span>
                        <span className="text-emerald-400">{activeFocusChannel.imageCount} Photos</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveChannelId(null)}
                    className="self-start md:self-center px-4 py-1.5 bg-white/10 hover:bg-white/5 text-xs font-bold rounded-lg border border-white/10 transition-colors cursor-pointer shrink-0 text-white"
                  >
                    ← All Channels
                  </button>
                </div>
              )}

              {/* Pills segment filters and Sort Order bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 border border-white/10 p-3 rounded-2xl">
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none pr-1">
                  <button
                    onClick={() => { setFilterType('all'); setActiveChannelId(null); }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                      filterType === 'all' && activeChannelId === null
                        ? 'bg-white text-[#0f0f0f] font-bold shadow-md'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    All Hubs
                  </button>
                  <button
                    onClick={() => setFilterType('video')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                      filterType === 'video'
                        ? 'bg-red-650 text-white font-bold shadow-md'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    Videos
                  </button>
                  <button
                    onClick={() => setFilterType('image')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                      filterType === 'image'
                        ? 'bg-emerald-600 text-white font-bold shadow-md'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    Photos & Images
                  </button>

                  {channels.map((chan) => (
                    <button
                      key={chan.id}
                      onClick={() => setActiveChannelId(chan.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                        activeChannelId === chan.id
                          ? 'bg-white/20 text-white font-bold border border-white/20 shadow-md'
                          : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white/40'
                      }`}
                    >
                      {chan.name}
                    </button>
                  ))}
                </div>

                {/* Sort selector dropdown */}
                <div className="flex items-center gap-2 px-3 md:px-0 self-end md:self-auto shrink-0">
                  <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider font-sans">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e: any) => setSortBy(e.target.value)}
                    className="bg-[#1a1a1a] border border-white/10 hover:border-white/20 text-xs text-white/90 font-semibold px-3 py-1.5 rounded-xl focus:outline-none focus:border-red-600 transition-colors cursor-pointer"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="views">Most Viewed</option>
                    <option value="likes">Most Liked</option>
                  </select>
                </div>
              </div>

              {/* Loader overlay spinner */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center p-20 text-center text-white/40 h-[50vh]">
                  <RefreshCw className="w-10 h-10 animate-spin text-red-500 mb-4" />
                  <p className="text-sm font-semibold text-white/80">Loading catalog libraries from Firestore...</p>
                  <p className="text-xs text-white/30 mt-1 max-w-xs font-mono">Ensuring connection consistency and structural data rules.</p>
                </div>
              ) : (
                <>
                  {/* Grid of uploaded Media postings */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-7">
                    {sortedFinalList.map((item) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        onClick={() => handleSelectMediaItem(item)}
                        onChannelSelect={(id) => setActiveChannelId(id)}
                      />
                    ))}
                  </div>

                  {/* Empty Filter State handler */}
                  {sortedFinalList.length === 0 && (
                    <div className="p-16 text-center bg-white/5 border border-dashed border-white/10 rounded-2xl max-w-2xl mx-auto flex flex-col items-center justify-center gap-3">
                      <AlertCircle className="w-12 h-12 text-white/20 animate-pulse" />
                      <div>
                        <h3 className="font-bold text-base text-white/80">No media uploads available</h3>
                        <p className="text-xs text-white/40 mt-1.5 leading-relaxed max-w-sm">
                          Ensure directories exist within Google Drive folder `{folderId}`. Click "Sync" in top navigation to populate files.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            // Immersive vertical Shorts screen player
            <ShortsViewer shorts={shortsList} />
          )}
        </main>
      </div>

      {/* Complete Floating Detailed modal player */}
      {selectedMedia && (
        <MediaDetail
          item={selectedMedia}
          onClose={handleClosePlayer}
          onSelectRecommendation={handleSelectMediaItem}
          recommendations={mediaItems}
        />
      )}
    </div>
  );
}
