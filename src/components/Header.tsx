import React, { useState } from 'react';
import { Search, RotateCw, Video, LogOut, Compass, Info, CheckCircle2 } from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logoutUser, syncDriveFolderRecursive } from '../firebase';

interface HeaderProps {
  user: User | null;
  onSearch: (query: string) => void;
  onSyncComplete: () => void;
  folderId: string;
  setFolderId: (id: string) => void;
}

export default function Header({
  user,
  onSearch,
  onSyncComplete,
  folderId,
  setFolderId,
}: HeaderProps) {
  const [searchInput, setSearchInput] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>('');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [errorText, setErrorText] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  const clearSearch = () => {
    setSearchInput('');
    onSearch('');
  };

  const handleAuthClick = async () => {
    try {
      setErrorText('');
      await googleSignIn();
    } catch (err: any) {
      setErrorText(err.message || 'Google Authentication failed.');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err: any) {
      console.error(err);
    }
  };

  const triggerSync = async () => {
    try {
      setIsSyncing(true);
      setErrorText('');
      // Secure in-memory oauth credentials retrieved safely
      const credential = localStorage.getItem('google_oauth_temp') || ''; // wait, getAccessToken exists in our auth state
      const { syncDriveFolderRecursive: syncUtility, getAccessToken } = await import('../firebase');
      const token = await getAccessToken();

      if (!token) {
        setErrorText('No Google credentials found. Please Sign In again via Google.');
        setIsSyncing(false);
        return;
      }

      setSyncStatus('Initiating secure drive handshake...');
      const result = await syncUtility(folderId || '1FdT1QS7HGTJ3VBiA-I0vhMr8UgV55q7k', token, (progress) => {
        setSyncStatus(progress);
      });

      setSyncStatus(`Successfully synchronized ${result.channelsCount} channels and ${result.filesCount} file posts!`);
      onSyncComplete();
      
      // Keep modal open for 2s before closing
      setTimeout(() => {
        setShowSyncModal(false);
        setSyncStatus('');
      }, 2500);
    } catch (error: any) {
      console.error(error);
      setErrorText(error.message || 'Synchronization encountered high-frequency api quota limits or permissions problems.');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#0f0f0f]/80 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4 sm:px-8 z-40 text-white">
      {/* Brand Logo */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => { onSearch(''); setSearchInput(''); }}>
        <div className="bg-red-600 p-1.5 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/20">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <span className="font-bold text-xl tracking-tighter italic hidden sm:block">
          Drive<span className="text-red-500 text-sm font-semibold ml-0.5 uppercase tracking-wider bg-white/10 px-1.5 py-0.5 rounded-md border border-white/10">Tube</span>
        </span>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex items-center w-full max-w-xl mx-4">
        <div className="relative w-full flex bg-[#1a1a1a] rounded-full border border-white/10 overflow-hidden focus-within:border-red-600 transition-colors">
          <input
            type="text"
            placeholder="Search gallery..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-transparent px-4 py-2 text-sm text-white placeholder-white/40 focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-white/40 hover:text-white px-2 focus:outline-none text-xs mr-1"
            >
              ✕
            </button>
          )}
          <button
            type="submit"
            className="bg-white/5 hover:bg-white/10 border-l border-white/10 px-6 py-2 transition-colors flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </form>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Sync Controls Option */}
        <button
          onClick={() => setShowSyncModal(true)}
          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/5 border border-white/10 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer shadow-md"
        >
          <RotateCw className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          <span>Sync Drive</span>
        </button>

        {/* User Login indicator */}
        {user ? (
          <div className="flex items-center gap-2">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-8 h-8 rounded-full border border-red-500 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-red-650 text-white font-bold flex items-center justify-center text-sm">
                {user.email?.[0].toUpperCase() || 'A'}
              </div>
            )}
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1 px-2.5 bg-white/10 hover:bg-red-950 hover:border-red-900 border border-white/10 rounded-md transition-colors text-white/70 hover:text-red-400 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAuthClick}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold text-xs py-1.5 px-3.5 rounded-full shadow-md transition-all border border-red-500 cursor-pointer"
          >
            🔑 Admin Login
          </button>
        )}
      </div>

      {/* Google Sync UI Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative overflow-hidden">
            <button
              onClick={() => setShowSyncModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white text-lg focus:outline-none"
            >
              ✕
            </button>

            <h3 className="text-lg font-bold flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
              <Compass className="text-red-500 w-5 h-5 animate-spin" />
              <span>Drive Synchronizer Panel</span>
            </h3>

            <p className="text-white/40 text-xs leading-relaxed mb-4">
              As the administrator, you can synchronize subdirectories as individual visual channels. Regular visitors view direct summaries instantly without requiring any authorization.
            </p>

            <div className="mb-5">
              <label className="block text-white/40 text-xs font-semibold mb-1.5 uppercase tracking-wider">
                Google Drive Folder ID
              </label>
              <input
                type="text"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                placeholder="1FdT1QS7HGTJ3VBiA-I0vhMr8UgV55q7k"
                disabled={isSyncing}
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-red-500 transition-colors"
              />
              <span className="text-[10px] text-white/30 mt-1 block">
                This points to your targeted public Google Drive directory.
              </span>
            </div>

            {/* Error and Feedback display */}
            {errorText && (
              <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-lg text-red-400 text-xs mb-4">
                {errorText}
              </div>
            )}

            {syncStatus && (
              <div className="p-3.5 bg-black/40 border border-white/10 rounded-lg text-white/80 text-xs leading-relaxed mb-4 flex items-start gap-2.5">
                <Video className="w-4 h-4 text-red-500 mt-0.5 animate-pulse shrink-0" />
                <span className="font-mono">{syncStatus}</span>
              </div>
            )}

            {/* Sync trigger button block */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                disabled={isSyncing}
                onClick={() => setShowSyncModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>

              {!user ? (
                <button
                  onClick={handleAuthClick}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/5 text-white border border-white/10 rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.745-.08-1.3-.175-1.854H12.24z"/>
                  </svg>
                  <span>Authorize & Sync</span>
                </button>
              ) : (
                <button
                  disabled={isSyncing}
                  onClick={triggerSync}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 disabled:bg-zinc-700 text-white rounded-lg text-xs font-bold shadow-lg shadow-red-900/50 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {isSyncing ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Syncing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Sync Now</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
