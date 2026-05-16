"use client";

import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav'; 
import { Bell, Leaf, LogIn, Pause, Music } from 'lucide-react';
import { useAudio } from '@/context/AudioContext';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isLoginPage = pathname === '/login';
  const { playingId, playingName, toggleSound } = useAudio();

  if (isLoginPage) {
    return <main className="w-full min-h-screen bg-calm-bg dark:bg-dark-bg">{children}</main>;
  }

  return (
    <div className="flex h-screen bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text overflow-hidden w-full flex-col md:flex-row transition-colors duration-200">
      
      {/* Sidebar: Desktop Only */}
      <div className="hidden md:block shrink-0">
        <Sidebar />
      </div>

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header Layout Component Wrapper */}
        <header className="flex justify-between items-center px-6 md:px-8 py-4 md:py-6 shrink-0 z-30 bg-transparent">
          <div>
            <h1 className="md:hidden text-lg font-bold text-calm-primary">Calm Garden 🌿</h1>
          </div>
          
          <div className="flex items-center space-x-3 md:space-x-4">
            {session ? (
              <>
                <div className="flex items-center space-x-2 bg-white dark:bg-dark-card border border-transparent dark:border-dark-border px-3 md:px-4 py-1.5 md:py-2 rounded-full shadow-sm text-xs md:text-sm font-semibold transition-colors">
                  <Leaf size={14} className="text-calm-primary md:w-4 md:h-4" />
                  <span className="text-calm-text dark:text-dark-text">{session.user.xp || 0}</span>
                </div>
                <button className="text-calm-textLight dark:text-dark-textLight hover:text-calm-text dark:hover:text-dark-text transition-colors">
                  <Bell size={18} className="md:w-5 md:h-5" />
                </button>
                <Link href="/profile">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-calm-accent rounded-full border-2 border-white dark:border-dark-border shadow-sm flex items-center justify-center text-white text-xs md:text-sm font-bold cursor-pointer hover:opacity-90 transition-all">
                    {session.user.name?.charAt(0) || 'U'}
                  </div>
                </Link>
              </>
            ) : (
              <Link 
                href="/login" 
                className="flex items-center gap-2 bg-calm-primary text-white px-5 md:px-6 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-bold hover:bg-[#5A7A5E] transition-all shadow-sm"
              >
                <LogIn size={14} className="md:w-4 md:h-4" />
                Log In
              </Link>
            )}
          </div>
        </header>

        {/* Content Area Viewport Canvas wrapper */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-20 md:pb-8">
          {children}
        </div>

        {/* --- Floating Mini Audio Ambient Player --- */}
        {playingId && (
          <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white/90 dark:bg-dark-card/90 backdrop-blur-md border border-calm-accent/20 dark:border-dark-border px-4 md:px-6 py-3 md:py-4 rounded-[2rem] shadow-2xl flex items-center gap-3 md:gap-4 group transition-colors">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-calm-primary rounded-full flex items-center justify-center text-white animate-spin-slow">
                <Music size={14} className="md:w-[18px] md:h-[18px]" />
              </div>
              <div className="max-w-[100px] md:max-w-none">
                <p className="text-[8px] md:text-[10px] font-black text-calm-primary uppercase tracking-widest">Now Playing</p>
                <p className="text-xs md:text-sm font-bold text-calm-text dark:text-dark-text truncate">{playingName}</p>
              </div>
              <button 
                onClick={() => toggleSound(playingId)}
                className="w-8 h-8 md:w-10 md:h-10 bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 rounded-full flex items-center justify-center transition-all"
              >
                <Pause size={16} className="md:w-5 md:h-5" fill="currentColor" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation: Mobile Only */}
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}