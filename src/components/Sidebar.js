"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  BookOpen, 
  Flower2, 
  MessageCircle, 
  Settings, 
  LogOut, 
  Sparkles,
  Toolbox,
  User,
  Palette,
  Sun,
  Moon,
  TrendingUp // <-- Native clean vector for progress metrics tracking dashboard views
} from 'lucide-react';

// Unified Navigation Layout Map Structure Array
const navItems = [
  { name: 'Home', href: '/', icon: LayoutDashboard },
  { name: 'My Garden', href: '/garden', icon: Flower2 },
  { name: 'Wellness Tools', href: '/tools', icon: Toolbox },
  { name: 'Journal', href: '/journal', icon: BookOpen },
  { name: 'Progress', href: '/progress', icon: TrendingUp },    // <-- SWAPPED TO TRENDINGUP ICON
  { name: 'Sprout AI', href: '/sprout', icon: MessageCircle },  // <-- UNIQUE KEY TO SPROUT CHAT
  { name: 'Profile', href: '/profile', icon: User }, 
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  
  const [currentTheme, setCurrentTheme] = useState("Light Green");

  const fetchCurrentThemeSetting = () => {
    if (status === 'authenticated' && session?.user?.id) {
      fetch(`/api/profile/settings?userId=${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (!data.error && data.theme) {
            setCurrentTheme(data.theme);
          }
        })
        .catch(err => console.error("Sidebar theme fetch failure:", err));
    }
  };

  useEffect(() => {
    fetchCurrentThemeSetting();
  }, [status, session]);

  useEffect(() => {
    window.addEventListener("theme-change", fetchCurrentThemeSetting);
    return () => window.removeEventListener("theme-change", fetchCurrentThemeSetting);
  }, [session]);

  const handleThemeToggle = async () => {
    const isDark = currentTheme === "Dark Theme";
    const nextTheme = isDark ? "Light Green" : "Dark Theme";
    
    setCurrentTheme(nextTheme);

    try {
      await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, theme: nextTheme })
      });
      
      window.dispatchEvent(new Event('theme-change'));
    } catch (err) {
      console.error("Sidebar theme switch persistence failed:", err);
    }
  };

  const isDarkActive = currentTheme === "Dark Theme";

  return (
    <div className="w-64 bg-white dark:bg-dark-sidebar h-screen border-r border-calm-accent/20 dark:border-dark-border flex flex-col p-6 shadow-sm select-none transition-colors duration-200">
      
      {/* Branding Logo */}
      <Link href="/" className="flex items-center gap-3 mb-10 px-2 group cursor-pointer">
        <div className="w-10 h-10 bg-calm-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-calm-primary/20 group-hover:scale-105 transition-transform">
          <Flower2 size={24} />
        </div>
        <h1 className="text-xl font-bold text-calm-text dark:text-dark-text tracking-tight group-hover:text-calm-primary transition-colors">Calm Garden</h1>
      </Link>

      {/* Navigation Main Block Links */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-calm-primary text-white shadow-md' 
                  : 'text-calm-textLight dark:text-dark-textLight hover:bg-calm-bg dark:hover:bg-dark-bg hover:text-calm-primary dark:hover:text-calm-primary'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-white' : 'text-calm-textLight dark:text-dark-textLight group-hover:text-calm-primary group-hover:scale-110 transition-transform'} />
              <span className="font-bold text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Settings & Authentication Controls Hub */}
      <div className="mt-auto pt-4 space-y-1 border-t border-gray-50 dark:border-dark-border/40">

        {/* Sidebar Inline Night Mode Switch Toggle */}
        {session && (
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-bold text-calm-textLight dark:text-dark-textLight transition-all">
            <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
              <Palette size={20} />
              <span>Night Mode</span>
            </div>
            <button 
              onClick={handleThemeToggle}
              className={`w-11 h-6 rounded-full relative transition-colors duration-300 focus:outline-none cursor-pointer flex items-center justify-between px-1 shrink-0 ${
                isDarkActive ? 'bg-calm-primary' : 'bg-gray-200 dark:bg-neutral-800'
              }`}
            >
              <span className={`absolute top-1 bg-white dark:bg-neutral-900 w-4 h-4 rounded-full transition-all duration-300 shadow-sm flex items-center justify-center ${
                isDarkActive ? 'left-6' : 'left-1'
              }`}>
                {isDarkActive ? (
                  <Moon size={10} className="text-calm-primary fill-calm-primary" />
                ) : (
                  <Sun size={10} className="text-amber-500 fill-amber-500" />
                )}
              </span>
            </button>
          </div>
        )}

        {/* Re-introduced System Standard Configuration Link Anchor */}
        

        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-4 py-3 text-calm-textLight dark:text-dark-textLight hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl transition-all font-bold text-sm group text-left cursor-pointer"
        >
          <LogOut size={20} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
      
    </div>
  );
}