"use client";

import { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from "next-auth/react";
import Link from 'next/link';
import { 
  User, Mail, Calendar, Clock, Bell, Palette, Globe, Volume2, 
  Lock, Download, Trash2, ChevronRight, CheckCircle, 
  Flame, Star, Camera, Edit2, Save, Sun, Moon, CalendarDays, X, Check, Loader2
} from 'lucide-react';

export default function Profile() {
  const { data: session, status, update } = useSession();

  // Dynamic Profile Metrics State
  const [profileData, setProfileData] = useState(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(true);

  // Editable Bio States
  const [bioText, setBioText] = useState('');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isSavingBio, setIsSavingBio] = useState(false);

  // Change Password Modal States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStatus, setPasswordStatus] = useState({ loading: false, error: '', success: '' });

  // Live Settings Schema States
  const [settings, setSettings] = useState({
    birthday: "",
    timeZone: "GMT+0 Greenwich Mean Time",
    reminderTime: "Daily at 8:00 AM",
    theme: "Light Green",
    dailyReminder: true,
    motivationalNotifs: true,
    weeklySummary: false,
    soundEffects: false,
    language: "English"
  });

  // Form Field Editing States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [inputName, setInputName] = useState("");
  const [inputEmail, setInputEmail] = useState("");
  const [inputBirthday, setInputBirthday] = useState("");

  // Sync Data on Mount / Authentication
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      const userId = session.user.id;
      
      setInputName(session.user.name || "");
      setInputEmail(session.user.email || "");

      // 1. Fetch Aggregated Garden Metrics
      fetch(`/api/profile?userId=${userId}`)
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setProfileData(data);
            setBioText(data.bio || '');
          }
        })
        .catch(err => console.error("Failed to load profile parameters:", err));

      // 2. Fetch User Preferences & Birthday Meta
      fetch(`/api/profile/settings?userId=${userId}`)
        .then(res => res.json())
        .then(data => {
          if (!data.error) {
            setSettings(data);
            setInputBirthday(data.birthday || "");
          }
          setIsLoadingMetrics(false);
        })
        .catch(err => {
          console.error("Failed to load user settings parameters:", err);
          setIsLoadingMetrics(false);
        });
    } else if (status !== 'loading') {
      setIsLoadingMetrics(false);
    }
  }, [status, session]);

  // Handle Dynamic Toggle Switches
  const handleToggleChange = async (settingsKey, currentBooleanState) => {
    const nextState = !currentBooleanState;
    setSettings(prev => ({ ...prev, [settingsKey]: nextState }));

    try {
      await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, [settingsKey]: nextState })
      });
    } catch (err) {
      console.error(`Failed to sync preference toggle state for ${settingsKey}:`, err);
    }
  };

  // Interactive Theme Toggle Handler
  const handleThemeToggle = async () => {
    const isDark = settings.theme === "Dark Theme";
    const nextTheme = isDark ? "Light Green" : "Dark Theme";
    
    setSettings(prev => ({ ...prev, theme: nextTheme }));

    try {
      await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, theme: nextTheme })
      });
      
      window.dispatchEvent(new Event('theme-change'));
    } catch (err) {
      console.error("Failed to persist theme modification:", err);
    }
  };

  // Direct Selection Dropdown Handler
  const handleDirectSelectChange = async (settingsKey, nextValue) => {
    setSettings(prev => ({ ...prev, [settingsKey]: nextValue }));

    try {
      await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, [settingsKey]: nextValue })
      });
    } catch (err) {
      console.error(`Failed to persist database setting change for ${settingsKey}:`, err);
    }
  };

  // SAVE CORE ACCOUNT PROFILE FIELDS
  const handleSaveProfileFields = async () => {
    setIsEditingProfile(false);
    setSettings(prev => ({ ...prev, birthday: inputBirthday }));

    try {
      await fetch('/api/profile/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: session.user.id, 
          name: inputName,
          email: inputEmail,
          birthday: inputBirthday 
        })
      });

      await update({
        ...session,
        user: {
          ...session.user,
          name: inputName,
          email: inputEmail
        }
      });
    } catch (err) {
      console.error("Failed to persist user fields data:", err);
    }
  };

  // PASSWORD UPDATE REQUEST HANDLER
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordStatus({ loading: true, error: '', success: '' });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ loading: false, error: "New passwords do not match.", success: '' });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({ loading: false, error: "Password must be at least 6 characters long.", success: '' });
      return;
    }

    try {
      const response = await fetch('/api/profile/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setPasswordStatus({ loading: false, error: '', success: "Password securely updated! ✨" });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
      // Auto close modal after brief confirmation message window delay
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordStatus({ loading: false, error: '', success: '' });
      }, 2000);

    } catch (err) {
      setPasswordStatus({ loading: false, error: err.message, success: '' });
    }
  };

  const handleUpdateBio = async () => {
    if (isSavingBio || !session?.user?.id) return;
    setIsSavingBio(true);

    try {
      await fetch(`/api/profile/update-bio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: session.user.id, bio: bioText })
      });
      setProfileData(prev => ({ ...prev, bio: bioText }));
      setIsEditingBio(false);
    } catch (e) {
      console.error("Failed to save bio message:", e);
    } finally {
      setIsSavingBio(false);
    }
  };

  if (status === 'loading' || isLoadingMetrics) {
    return (
      <div className="flex justify-center items-center h-96">
        <p className="text-calm-textLight animate-pulse font-medium">Loading your profile data...</p>
      </div>
    );
  }

  const initialLetter = session?.user?.name ? session.user.name.charAt(0).toUpperCase() : 'G';
  const displayBirthday = settings.birthday 
    ? new Date(settings.birthday).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) 
    : "Not added yet";

  const isDarkActive = settings.theme === "Dark Theme";

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 transition-colors duration-300">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold flex items-center gap-2 text-calm-text dark:text-dark-text">
          Your Profile <span className="text-calm-primary">🌿</span>
        </h2>
        <p className="text-calm-textLight dark:text-dark-textLight mt-2">
          Nurture yourself as well as your garden.
        </p>
      </div>

      {/* Row 1 Grid Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* User Info Card */}
        <div className="lg:col-span-2 bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border flex flex-col justify-between min-h-[250px] transition-colors duration-300">
          <div className="flex items-start gap-4">
            <div className="relative shrink-0 select-none">
              <div className="w-20 h-20 bg-calm-bg dark:bg-dark-bg text-calm-primary rounded-full flex items-center justify-center text-3xl font-black border border-gray-50 dark:border-dark-border shadow-inner">
                {initialLetter}
              </div>
              <button className="absolute bottom-0 right-0 bg-white dark:bg-dark-bg p-1.5 rounded-full shadow-md text-gray-500 dark:text-dark-textLight hover:text-calm-primary transition-colors border border-gray-100 dark:border-dark-border cursor-pointer">
                <Camera size={14} />
              </button>
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-bold text-calm-text dark:text-dark-text flex items-center gap-2 truncate">
                {session?.user?.name || "Guest Friend"} <span className="text-calm-primary">🌿</span>
              </h3>
              <p className="text-sm text-calm-textLight dark:text-dark-textLight truncate mb-2">{session?.user?.email || "Sign in to activate features"}</p>
              {session && (
                <button onClick={signOut} className="text-xs text-red-500 font-bold hover:underline cursor-pointer">Log Out</button>
              )}
            </div>
          </div>
          
          <div className="mt-6 bg-[#F6F8F6] dark:bg-dark-bg/50 p-4 rounded-2xl relative border border-calm-accent/5 dark:border-dark-border/40">
            <span className="absolute top-1 left-2 text-3xl opacity-30 text-calm-primary font-serif">“</span>
            {isEditingBio ? (
              <div className="space-y-2 pt-2">
                <textarea
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  maxLength={130}
                  className="w-full bg-white dark:bg-dark-card p-3 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs focus:outline-none text-calm-text dark:text-dark-text font-medium resize-none min-h-[60px] leading-relaxed"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsEditingBio(false)} className="text-[10px] font-black uppercase text-calm-textLight dark:text-dark-textLight px-2 py-1">Cancel</button>
                  <button onClick={handleUpdateBio} className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-calm-primary text-white px-3 py-1 rounded-md shadow-sm">
                    {isSavingBio ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <p 
                onClick={() => session && setIsEditingBio(true)}
                className={`text-xs text-calm-textLight dark:text-dark-textLight font-medium leading-relaxed pl-5 pr-2 pt-1 italic ${session ? 'cursor-pointer hover:text-calm-text dark:hover:text-dark-text transition-colors' : ''}`}
                title={session ? "Click to customize" : ""}
              >
                {profileData?.bio || "Taking care of myself every day helps me show up as my best self."}
              </p>
            )}
          </div>
        </div>

        {/* Garden Summary */}
        <div className="lg:col-span-3 bg-[#F9FBF9] dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border relative overflow-hidden flex flex-col justify-between min-h-[250px] transition-colors duration-300">
          <div className="absolute right-0 bottom-0 text-9xl opacity-10 dark:opacity-5 translate-x-4 translate-y-8 select-none pointer-events-none">🪴</div>
          <h3 className="text-sm font-bold text-calm-text dark:text-dark-text mb-6">Your Garden Summary</h3>
          <div className="flex flex-wrap md:flex-nowrap gap-4 md:gap-8 mb-6 relative z-10 justify-between sm:justify-start">
            <Stat icon={<CheckCircle className="text-calm-primary" size={20}/>} value={profileData?.stats?.totalCheckIns ?? 0} label="Total Check-ins" />
            <div className="w-px h-12 bg-gray-200 dark:bg-dark-border hidden md:block"></div>
            <Stat icon={<Flame className="text-orange-400" size={20}/>} value={profileData?.stats?.dayStreak ?? 0} label="Day Streak" />
            <div className="w-px h-12 bg-gray-200 dark:bg-dark-border hidden md:block"></div>
            <Stat icon={<span className="text-lg">🌸</span>} value={profileData?.stats?.plantsUnlocked ?? 0} label="Plants Unlocked" />
            <div className="w-px h-12 bg-gray-200 dark:bg-dark-border hidden md:block"></div>
            <Stat icon={<Star className="text-yellow-400" size={20}/>} value={profileData?.xp ?? 0} label="Total XP" />
          </div>
          <div className="relative z-10 shrink-0">
            <Link href="/garden">
              <button className="bg-white text-calm-textLight border border-gray-200 px-6 py-2 rounded-xl text-sm font-bold hover:text-calm-primary hover:border-calm-accent transition-colors shadow-sm cursor-pointer">
                View Progress &gt;
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card A: About You */}
        <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border flex flex-col justify-between transition-colors duration-300">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-calm-text dark:text-dark-text mb-4">About You</h3>
            <div className="space-y-4">
              
              {/* Name Field */}
              {isEditingProfile ? (
                <div className="flex items-center justify-between text-xs font-semibold gap-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
                    <User size={16}/> <span>Name</span>
                  </div>
                  <input 
                    type="text"
                    value={inputName}
                    onChange={(e) => setInputName(e.target.value)}
                    className="bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text px-2 py-1 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs focus:outline-none max-w-[140px] font-bold outline-none"
                  />
                </div>
              ) : (
                <InfoRow icon={<User size={16}/>} label="Name" value={session?.user?.name || "Guest Friend"} />
              )}

              {/* Email Field */}
              {isEditingProfile ? (
                <div className="flex items-center justify-between text-xs font-semibold gap-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
                    <Mail size={16}/> <span>Email</span>
                  </div>
                  <input 
                    type="email"
                    value={inputEmail}
                    onChange={(e) => setInputEmail(e.target.value)}
                    className="bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text px-2 py-1 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs focus:outline-none max-w-[140px] font-bold outline-none"
                  />
                </div>
              ) : (
                <InfoRow icon={<Mail size={16}/>} label="Email" value={session?.user?.email || "Not linked"} />
              )}
              
              {/* Birthday Field */}
              {isEditingProfile ? (
                <div className="flex items-center justify-between text-xs font-semibold gap-2 animate-in fade-in duration-200">
                  <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
                    <Calendar size={16}/> <span>Birthday</span>
                  </div>
                  <input 
                    type="date"
                    value={inputBirthday}
                    onChange={(e) => setInputBirthday(e.target.value)}
                    className="bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text px-2 py-1 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs focus:outline-none text-xs font-bold font-mono outline-none"
                  />
                </div>
              ) : (
                <InfoRow icon={<Calendar size={16}/>} label="Birthday" value={displayBirthday} />
              )}

              <InfoRow icon={<Globe size={16}/>} label="Time Zone" value={settings.timeZone} />

              {/* Reminder Time Dropdown Row */}
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
                  <Clock size={16} className="text-gray-400 dark:text-dark-textLight" /> 
                  <span>Reminder Time</span>
                </div>
                <select
                  value={settings.reminderTime || "Daily at 8:00 AM"}
                  onChange={(e) => handleDirectSelectChange('reminderTime', e.target.value)}
                  className="bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text px-2 py-1 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs font-bold focus:outline-none outline-none cursor-pointer"
                >
                  <option value="Daily at 6:00 AM">6:00 AM 🌅</option>
                  <option value="Daily at 7:00 AM">7:00 AM 🌤️</option>
                  <option value="Daily at 8:00 AM">8:00 AM 🌿</option>
                  <option value="Daily at 9:00 AM">9:00 AM ☕</option>
                  <option value="Daily at 12:00 PM">12:00 PM ☀️</option>
                  <option value="Daily at 6:00 PM">6:00 PM 🌆</option>
                  <option value="Daily at 8:00 PM">8:00 PM 🌙</option>
                  <option value="Daily at 10:00 PM">10:00 PM 🌌</option>
                </select>
              </div>

            </div>
          </div>
          
          <button 
            onClick={() => isEditingProfile ? handleSaveProfileFields() : setIsEditingProfile(true)}
            className="w-full mt-6 bg-calm-bg dark:bg-dark-bg text-calm-primary py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#EBF1ED] dark:hover:bg-dark-border transition-colors flex items-center justify-center gap-2 cursor-pointer border-none shadow-sm"
          >
            {isEditingProfile ? (
              <>
                <Save size={14} /> <span>Save Profile</span>
              </>
            ) : (
              <>
                <Edit2 size={14} /> <span>Edit Profile</span>
              </>
            )}
          </button>
        </div>

        {/* Card B: Preferences */}
        <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border flex flex-col justify-between transition-colors duration-300">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-calm-text dark:text-dark-text mb-4">Preferences</h3>
            <div className="space-y-4">
              
              {/* Theme Toggle Switch */}
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-3 text-calm-text dark:text-dark-text">
                  <Palette size={16} className="text-gray-400 dark:text-dark-textLight" /> 
                  <span>Night Mode ({isDarkActive ? "On" : "Off"})</span>
                </div>
                <button 
                  onClick={handleThemeToggle}
                  className={`w-12 h-6 rounded-full relative transition-colors duration-300 focus:outline-none cursor-pointer flex items-center justify-between px-1 ${
                    isDarkActive ? 'bg-calm-primary' : 'bg-gray-200 dark:bg-neutral-800'
                  }`}
                >
                  <span className={`absolute top-1 bg-white dark:bg-neutral-900 w-4 h-4 rounded-full transition-all duration-300 shadow-sm flex items-center justify-center ${
                    isDarkActive ? 'left-7' : 'left-1'
                  }`}>
                    {isDarkActive ? (
                      <Moon size={10} className="text-calm-primary fill-calm-primary" />
                    ) : (
                      <Sun size={10} className="text-amber-500 fill-amber-500" />
                    )}
                  </span>
                </button>
              </div>

              <ToggleRow icon={<Clock size={16}/>} label="Daily Reminder" isOn={settings.dailyReminder} onToggle={() => handleToggleChange('dailyReminder', settings.dailyReminder)} />
              <ToggleRow icon={<Bell size={16}/>} label="Motivational Notifications" isOn={settings.motivationalNotifs} onToggle={() => handleToggleChange('motivationalNotifs', settings.motivationalNotifs)} />
              <ToggleRow icon={<CalendarDays size={16}/>} label="Weekly Summary" isOn={settings.weeklySummary} onToggle={() => handleToggleChange('weeklySummary', settings.weeklySummary)} />
              <ToggleRow icon={<Volume2 size={16}/>} label="Sound Effects" isOn={settings.soundEffects} onToggle={() => handleToggleChange('soundEffects', settings.soundEffects)} />
              
              {/* Language Selector */}
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-3 text-calm-text dark:text-dark-text">
                  <Globe size={16} className="text-gray-400 dark:text-dark-textLight" /> 
                  <span>Language</span>
                </div>
                <select
                  value={settings.language || "English"}
                  onChange={(e) => handleDirectSelectChange('language', e.target.value)}
                  className="bg-calm-bg dark:bg-dark-bg text-calm-text dark:text-dark-text px-2 py-1 rounded-xl border border-calm-accent/20 dark:border-dark-border text-xs font-bold focus:outline-none outline-none cursor-pointer"
                >
                  <option value="English">English 🇬🇧</option>
                  <option value="Español">Español 🇪🇸</option>
                  <option value="Français">Français 🇫🇷</option>
                </select>
              </div>

            </div>
          </div>
        </div>

        {/* Card C: Utilities & Secure Form Triggers */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border transition-colors duration-300">
            <h3 className="text-sm font-bold text-calm-text dark:text-dark-text mb-4">My Calm Settings</h3>
            <div className="space-y-2">
              <LinkRow label="Stress Check-in Reminders" />
              <LinkRow label="Coping Tool Suggestions" />
              <LinkRow label="Journal Prompts" />
              <LinkRow label="Privacy & Data" />
              <LinkRow label="Connected Devices" />
            </div>
          </div>
          
          {/* Account Utility Row: Styled for Complete Dark Mode Sync */}
          <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm border border-calm-accent/20 dark:border-dark-border transition-colors duration-300">
            <h3 className="text-sm font-bold text-calm-text dark:text-dark-text mb-4">Account</h3>
            <div className="space-y-4">
              
              {/* Change Password Active Trigger Button */}
              <button 
                onClick={() => setShowPasswordModal(true)}
                className="w-full flex items-center justify-between text-sm text-calm-text dark:text-dark-text hover:text-calm-primary dark:hover:text-calm-primary transition-colors group text-left cursor-pointer border-none bg-transparent"
              >
                <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-wider text-calm-textLight dark:text-dark-textLight group-hover:text-calm-primary"><Lock size={14} className="text-gray-400 group-hover:text-calm-primary"/> Change Password</span>
                <ChevronRight size={16} className="text-gray-300" />
              </button>

              <button className="w-full flex items-center justify-between text-sm text-calm-text dark:text-dark-text hover:text-calm-primary dark:hover:text-calm-primary transition-colors group text-left cursor-pointer border-none bg-transparent">
                <span className="flex items-center gap-3 font-semibold text-xs uppercase tracking-wider text-calm-textLight dark:text-dark-textLight group-hover:text-calm-primary"><Download size={14} className="text-gray-400 group-hover:text-calm-primary"/> Export My Data</span>
                <ChevronRight size={16} className="text-gray-300" />
              </button>
              
              <div className="h-px bg-gray-100 dark:bg-dark-border w-full my-1"></div>
              
              <button className="w-full flex items-center justify-between text-sm text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors group text-left cursor-pointer border-none bg-transparent">
                <span className="flex items-center gap-3 font-bold text-xs uppercase tracking-wider"><Trash2 size={14} /> Delete Account</span>
                <ChevronRight size={16} className="text-red-200 group-hover:text-red-400" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* --- REUSABLE SLIDE-OVER PASSWORD OVERLAY MODAL --- */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <form 
            onSubmit={handleChangePasswordSubmit}
            className="bg-white dark:bg-dark-card w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl border border-calm-accent/10 dark:border-dark-border flex flex-col gap-5 animate-in zoom-in-95 duration-300 text-calm-text dark:text-dark-text"
          >
            <div className="flex justify-between items-center border-b border-gray-50 dark:border-dark-border/40 pb-3">
              <h3 className="text-md font-bold flex items-center gap-2">
                <Lock size={16} className="text-calm-primary" /> Security Update
              </h3>
              <button 
                type="button"
                onClick={() => { setShowPasswordModal(false); setPasswordStatus({ loading: false, error: '', success: '' }); }} 
                className="w-8 h-8 rounded-full bg-gray-50 dark:bg-dark-bg flex items-center justify-center text-gray-400 hover:text-calm-text dark:hover:text-dark-text transition-colors cursor-pointer border-none"
              >
                <X size={14} />
              </button>
            </div>

            {/* Error and Success Validation Output Slots */}
            {passwordStatus.error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-semibold leading-relaxed">
                ⚠️ {passwordStatus.error}
              </div>
            )}
            {passwordStatus.success && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold leading-relaxed flex items-center gap-2">
                <Check size={14} /> {passwordStatus.success}
              </div>
            )}

            <div className="space-y-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest">Current Password</label>
                <input 
                  type="password" 
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full bg-calm-bg/50 dark:bg-dark-bg/50 border-none rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 transition-all text-calm-text dark:text-dark-text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest">New Password</label>
                <input 
                  type="password" 
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full bg-calm-bg/50 dark:bg-dark-bg/50 border-none rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 transition-all text-calm-text dark:text-dark-text"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest">Confirm New Password</label>
                <input 
                  type="password" 
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full bg-calm-bg/50 dark:bg-dark-bg/50 border-none rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 transition-all text-calm-text dark:text-dark-text"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-50 dark:border-dark-border/40">
              <button
                type="button"
                onClick={() => { setShowPasswordModal(false); setPasswordStatus({ loading: false, error: '', success: '' }); }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-calm-textLight dark:text-dark-textLight hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors cursor-pointer border-none bg-transparent"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={passwordStatus.loading}
                className="px-6 py-2.5 bg-calm-primary text-white text-xs font-bold uppercase tracking-widest hover:bg-[#5A7A5E] rounded-xl flex items-center gap-2 cursor-pointer border-none shadow-md disabled:opacity-50"
              >
                {passwordStatus.loading && <Loader2 size={12} className="animate-spin" />}
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

// --- Reusable Sub-Components ---

function Stat({ icon, value, label }) {
  return (
    <div className="flex flex-col items-center min-w-[70px]">
      <div className="mb-1.5 drop-shadow-sm h-6 flex items-center">{icon}</div>
      <span className="text-2xl font-black text-calm-text dark:text-dark-text leading-none mb-1.5">{value}</span>
      <span className="text-[9px] uppercase font-black text-gray-400 dark:text-dark-textLight tracking-wider text-center block max-w-[90px] leading-tight">{label}</span>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between text-xs font-semibold">
      <div className="flex items-center gap-3 text-calm-textLight dark:text-dark-textLight">
        <span className="text-gray-400">{icon}</span> <span>{label}</span>
      </div>
      <span className="text-calm-text dark:text-dark-text font-bold truncate max-w-[135px]">{value}</span>
    </div>
  );
}

function ActionRow({ icon, label, value, hasArrow }) {
  return (
    <div className="flex items-center justify-between text-xs font-semibold cursor-pointer group">
      <div className="flex items-center gap-3 text-calm-text dark:text-dark-text group-hover:text-calm-primary transition-colors">
        <span className="text-gray-400 group-hover:text-calm-primary">{icon}</span> {label}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-400 dark:text-dark-textLight font-bold">{value}</span>
        {hasArrow && <ChevronRight size={16} className="text-gray-300" />}
      </div>
    </div>
  );
}

function LinkRow({ label }) {
  return (
    <button className="w-full flex items-center justify-between py-2 text-xs font-bold uppercase tracking-wider text-calm-textLight dark:text-dark-textLight hover:text-calm-primary transition-colors group text-left cursor-pointer border-none bg-transparent">
      <span>{label}</span>
      <ChevronRight size={16} className="text-gray-300 group-hover:text-calm-primary transform group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
}

function ToggleRow({ icon, label, isOn, onToggle }) {
  return (
    <div className="flex items-center justify-between text-xs font-semibold">
      <div className="flex items-center gap-3 text-calm-text dark:text-dark-text">
        <span className="text-gray-400">{icon}</span> {label}
      </div>
      <button 
        onClick={onToggle}
        className={`w-10 h-5 rounded-full relative transition-colors duration-300 focus:outline-none cursor-pointer border-none ${isOn ? 'bg-calm-primary' : 'bg-gray-200 dark:bg-neutral-800'}`}
      >
        <span className={`absolute top-0.5 bg-white w-4 h-4 rounded-full transition-all duration-300 shadow-sm ${isOn ? 'left-5.5' : 'left-0.5'}`}></span>
      </button>
    </div>
  );
}