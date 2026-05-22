"use client";

import { useState, useEffect, useRef } from 'react';
import { 
  Wind, Music, Play, Pause, ChevronRight, BookHeart, 
  Heart, Moon, Clock, Smile, CalendarCheck, LifeBuoy, Sparkles, X, RotateCcw,
  CheckCircle2, RefreshCw, AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useAudio } from '@/context/AudioContext';
import XPToast from '@/components/XPToast';

const SOUND_FILES = {
  'Rain': '/sounds/rain.mp3',
  'Ocean Waves': '/sounds/waves.mp3',
  'Forest': '/sounds/forest.mp3',
  'Birds': '/sounds/birds.mp3',
};

const RELAXATION_VIDEOS = {
  '2-Minute Stretch': { title: '2-Minute Stretch', desc: 'Gentle somatic desk stretches to release physical tension.', icon: '🚶‍♂️', videoUrl: 'https://www.youtube.com/watch?v=RT5YRw0CM0Q' },
  'Grounding Exercise': { title: 'Grounding Exercise', desc: '5-4-3-2-1 sensory method to calm an anxious mind.', icon: '🌱', videoUrl: 'https://www.youtube.com/embed/30VMIEmA114' },
  'Body Scan': { title: 'Body Scan', desc: 'A progressive muscle awareness guide for nervous system regulation.', icon: '🧘‍♀️', videoUrl: 'https://www.youtube.com/watch?v=6iDKF-TrAfE' },
  'Visualization': { title: 'Visualization', desc: 'Mental journey through a tranquil forest canopy.', icon: '👁️', videoUrl: 'https://www.youtube.com/watch?v=TWI639oEzmE' },
};

const AFFIRMATIONS_LIST = [
  "I am grounded, I am present, I am growing.",
  "Mistakes are just milestones of my growth.",
  "I have control over how I respond to this day.",
  "My peace is worth protecting.",
  "I am doing the best I can, and that is completely enough."
];

export default function Tools() {
  const { data: session, update } = useSession();
  const { playingId, toggleSound } = useAudio();

  // Core Page States
  const [isExercising, setIsExercising] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [showXP, setShowXP] = useState(false);

  // More Tools Interactive Modals Tracking
  const [activeMiniTool, setActiveMiniTool] = useState(null); // 'affirmations', 'sleep', 'timer', 'sos'
  
  // Affirmation Index State
  const [affirmationIdx, setAffirmationIdx] = useState(0);

  // Focus Timer States (Pomodoro)
  const [timerSeconds, setTimerSeconds] = useState(1500); // 25 mins
  const [timerRunning, setTimerRunning] = useState(false);
  const timerIntervalRef = useRef(null);

  const handleBreathingComplete = async () => {
    setIsExercising(false);
    if (!session?.user) return;

    setShowXP(true);
    const currentXP = session.user.xp || 0;

    await update({
      ...session,
      user: { ...session.user, xp: currentXP + 20 }
    });

    await fetch('/api/xp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: session.user.id, earnedXP: 20 })
    });

    setTimeout(() => setShowXP(false), 3000);
  };

  // Focus Timer Counter Logic
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            setTimerRunning(false);
            alert("Focus block complete! Take a step away and breathe.");
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerIntervalRef.current);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [timerRunning]);

  const rotateAffirmation = () => {
    setAffirmationIdx(prev => (prev + 1) % AFFIRMATIONS_LIST.length);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 relative transition-colors duration-300">
      <XPToast show={showXP} amount={20} />
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold flex items-center gap-2 text-calm-text dark:text-dark-text">
          Tools <span className="text-calm-primary">🌿</span>
        </h2>
        <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">Explore science-backed tools to manage stress and support your well-being.</p>
      </div>

      {/* Recommended Section Grid Layout */}
      <section>
        <h3 className="text-lg font-bold mb-5 text-calm-text dark:text-dark-text px-1">Recommended for you</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Breathing Exercise Card */}
          <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col justify-between group hover:shadow-md transition-all min-h-[420px]">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Wind className="text-calm-primary" size={20} />
                <h4 className="font-bold text-sm text-calm-text dark:text-dark-text">Breathing Exercises</h4>
              </div>
              <p className="text-xs text-calm-textLight dark:text-dark-textLight mb-6">Calm your mind and slow your breath.</p>
              
              <div className="flex flex-col items-center justify-center min-h-[190px] mb-4">
                {isExercising ? (
                  <InlineBreathing onComplete={handleBreathingComplete} />
                ) : (
                  <div className="flex flex-col items-center animate-in fade-in duration-300">
                    <span className="text-[10px] font-bold text-calm-primary uppercase tracking-widest mb-4">4-2-4 Breathing Cycle</span>
                    <div className="w-20 h-20 rounded-full border-4 border-calm-accent/20 dark:border-dark-border flex items-center justify-center relative">
                      <div className="w-14 h-14 rounded-full bg-calm-accent/10 dark:bg-[#2A332B] group-hover:scale-110 transition-transform duration-[3000ms] ease-in-out"></div>
                    </div>
                    <span className="text-[10px] font-bold text-calm-textLight dark:text-dark-textLight mt-5 flex items-center gap-1">
                      <Clock size={10} /> 1:00 session
                    </span>
                  </div>
                )}
              </div>
            </div>
            {!isExercising && (
              <button 
                onClick={() => setIsExercising(true)}
                className="w-full bg-calm-primary text-white py-3 rounded-xl text-xs font-bold hover:bg-[#5A7A5E] transition-all shadow-sm active:scale-95 shrink-0 cursor-pointer"
              >
                Start Exercise
              </button>
            )}
          </div>

          {/* Calming Sounds Card */}
          <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Music className="text-calm-primary" size={20} />
                <h4 className="font-bold text-sm text-calm-text dark:text-dark-text">Calming Sounds</h4>
              </div>
              <p className="text-xs text-calm-textLight dark:text-dark-textLight mb-4">Relax with soothing nature sounds.</p>
              
              <div className="space-y-1 mb-6">
                <SoundItem icon="🌧️" name="Rain" isPlaying={playingId === 'Rain'} onToggle={() => toggleSound('Rain', 'Rain', SOUND_FILES['Rain'])} />
                <SoundItem icon="🌊" name="Ocean Waves" isPlaying={playingId === 'Ocean Waves'} onToggle={() => toggleSound('Ocean Waves', 'Ocean Waves', SOUND_FILES['Ocean Waves'])} />
                <SoundItem icon="🌲" name="Forest" isPlaying={playingId === 'Forest'} onToggle={() => toggleSound('Forest', 'Forest', SOUND_FILES['Forest'])} />
                <SoundItem icon="🐦" name="Birds" isPlaying={playingId === 'Birds'} onToggle={() => toggleSound('Birds', 'Birds', SOUND_FILES['Birds'])} />
              </div>
            </div>
            <Link href="/tools/sounds">
              <button className="w-full bg-calm-bg dark:bg-dark-bg text-calm-primary dark:text-calm-primary py-3 rounded-xl text-xs font-bold hover:bg-calm-accent/20 dark:hover:bg-[#2A332B] transition-colors uppercase tracking-widest cursor-pointer">
                Explore Mixer
              </button>
            </Link>
          </div>

          {/* Quick Relaxation Card */}
          <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col justify-between hover:shadow-md transition-all">
             <div>
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="text-orange-400" size={20} />
                <h4 className="font-bold text-sm text-calm-text dark:text-dark-text">Quick Relaxation</h4>
              </div>
              <p className="text-xs text-calm-textLight dark:text-dark-textLight mb-4">Short activities to help you reset and relax.</p>
              
              <div className="space-y-1 mb-6">
                {Object.keys(RELAXATION_VIDEOS).map((key) => (
                  <ActivityItem 
                    key={key}
                    icon={RELAXATION_VIDEOS[key].icon} 
                    name={RELAXATION_VIDEOS[key].title} 
                    onClick={() => setActiveVideo(RELAXATION_VIDEOS[key])}
                  />
                ))}
              </div>
            </div>
            <Link href="/tools/relaxation" className="w-full">
              <button className="w-full bg-calm-bg dark:bg-dark-bg text-calm-primary dark:text-calm-primary py-3 rounded-xl text-xs font-bold hover:bg-calm-accent/20 dark:hover:bg-[#2A332B] transition-colors uppercase tracking-widest cursor-pointer">
                View All
              </button>
            </Link>
          </div>

          {/* Stress Journal Card */}
          <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <BookHeart className="text-calm-primary" size={20} />
                <h4 className="font-bold text-sm text-calm-text dark:text-dark-text">Stress Journal</h4>
              </div>
              <p className="text-xs text-calm-textLight dark:text-dark-textLight mb-6">Write your thoughts and reflect.</p>
              
              <div className="flex-1 flex items-center justify-center mb-10 mt-4">
                 <div className="w-20 h-28 bg-[#F9F5EE] dark:bg-[#2D2B26] rounded-r-lg border-l-[6px] border-calm-primary shadow-md relative flex flex-col justify-evenly py-2 px-3 group-hover:rotate-2 transition-transform">
                    <div className="w-full h-[1.5px] bg-gray-200 dark:bg-neutral-800"></div>
                    <div className="w-full h-[1.5px] bg-gray-200 dark:bg-neutral-800"></div>
                    <div className="w-full h-[1.5px] bg-gray-200 dark:bg-neutral-800"></div>
                    <div className="w-full h-[1.5px] bg-gray-200 dark:bg-neutral-800"></div>
                    <div className="absolute -right-4 top-1/2 transform -translate-y-1/2 rotate-12 text-2xl drop-shadow-sm">🖊️</div>
                 </div>
              </div>
            </div>
            <Link href="/journal">
              <button className="w-full bg-calm-bg dark:bg-dark-bg text-calm-primary dark:text-calm-primary py-3 rounded-xl text-xs font-bold hover:bg-calm-accent/20 dark:hover:bg-[#2A332B] transition-colors uppercase tracking-widest cursor-pointer">
                Open Journal
              </button>
            </Link>
          </div>

        </div>
      </section>

      {/* --- MORE TOOLS SECTION --- */}
      <section>
        <h3 className="text-lg font-bold mb-5 text-calm-text dark:text-dark-text px-1">More tools to support you</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <MiniToolCard icon={<Heart size={24} />} title="Affirmations" desc="Read positive words." action="View" onClick={() => setActiveMiniTool('affirmations')} />
          <MiniToolCard icon={<Moon size={24} />} title="Sleep Stories" desc="Drift off easily." action="Listen" onClick={() => setActiveMiniTool('sleep')} />
          <MiniToolCard icon={<Clock size={24} />} title="Focus Timer" desc="Stay productive." action="Start" onClick={() => setActiveMiniTool('timer')} />
          <MiniToolCard icon={<Smile size={24} />} title="Mood Tracker" desc="Identify patterns." action="Track" href="/journal" />
          <MiniToolCard icon={<CalendarCheck size={24} />} title="Habit Tracker" desc="Build routine." action="Open" href="/garden" />
          
          {/* Emergency SOS Help Module Panel */}
          <div 
            onClick={() => setActiveMiniTool('sos')}
            className="bg-[#FFF5F5] dark:bg-[#251A1A] p-6 rounded-2xl border border-red-50 dark:border-red-950/40 shadow-sm flex flex-col items-center text-center hover:shadow-md hover:border-red-200 dark:hover:border-red-900 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 bg-red-50 dark:bg-red-950/60 rounded-2xl flex items-center justify-center text-red-500 mb-4 group-hover:scale-110 transition-transform">
              <LifeBuoy size={24} />
            </div>
            <h4 className="text-xs font-bold mb-1 text-red-900 dark:text-red-300 uppercase tracking-tighter">SOS Help</h4>
            <p className="text-[10px] text-red-700/60 dark:text-red-400/60 mb-4 flex-1 font-medium">Need immediate support?</p>
            <button className="w-full bg-white dark:bg-dark-card text-red-600 dark:text-red-400 border border-red-200 dark:border-red-950 py-2 rounded-xl text-[10px] font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer">
              Get Help
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Educational Banner */}
      <div className="bg-gradient-to-r from-[#EBF1ED] to-[#D5E5D8] dark:from-[#1D261E] dark:to-[#161F17] rounded-[2.5rem] p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8 border border-white dark:border-dark-border/40">
        <div className="flex items-center gap-8 z-10">
          <div className="text-6xl animate-bounce duration-[3000ms] inline-block">🪴</div>
          <div>
            <h4 className="font-bold text-calm-primary text-sm mb-1 uppercase tracking-widest">Remember 🌿</h4>
            <p className="text-sm text-calm-text dark:text-dark-text leading-relaxed max-w-md font-medium">
              Small, consistent steps lead to a calmer mind. Your garden grows a little more with every tool you use.
            </p>
          </div>
        </div>
        <div className="gap-8 text-calm-primary/40 dark:text-calm-primary/20 z-10 hidden md:flex">
          <div className="flex flex-col items-center gap-1"><Wind size={20}/><span className="text-[9px] font-bold uppercase tracking-widest">Breathe</span></div>
          <div className="flex flex-col items-center gap-1"><Sparkles size={20}/><span className="text-[9px] font-bold uppercase tracking-widest">Reset</span></div>
          <div className="flex flex-col items-center gap-1"><BookHeart size={20}/><span className="text-[9px] font-bold uppercase tracking-widest">Reflect</span></div>
        </div>
      </div>

      {/* --- LIGHTBOX VIDEO OVERLAY --- */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-calm-accent/10 dark:border-dark-border flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-5 bg-calm-bg/50 dark:bg-dark-bg/40 flex justify-between items-start gap-4 border-b border-gray-50 dark:border-dark-border/40">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xl">{activeVideo.icon}</span>
                  <h3 className="font-bold text-md text-calm-text dark:text-dark-text">{activeVideo.title}</h3>
                </div>
                <p className="text-xs text-calm-textLight dark:text-dark-textLight font-medium">{activeVideo.desc}</p>
              </div>
              <button onClick={() => setActiveVideo(null)} className="w-8 h-8 rounded-full bg-white dark:bg-dark-bg flex items-center justify-center text-gray-400 hover:text-calm-text dark:hover:text-dark-text shadow-sm transition-colors shrink-0 cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <div className="relative w-full aspect-video bg-black">
              <iframe src={activeVideo.videoUrl} title={activeVideo.title} className="absolute top-0 left-0 w-full h-full border-none" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
            </div>
          </div>
        </div>
      )}

      {/* --- DYNAMIC MICRO-TOOL OVERLAY MODAL PORTALS --- */}
      {activeMiniTool && (
        <div className="fixed inset-0 z-50 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card w-full max-w-md rounded-[2.5rem] p-6 shadow-2xl border border-calm-accent/10 dark:border-dark-border flex flex-col gap-6 animate-in zoom-in-95 duration-300">
            
            {/* Modal Heading Header */}
            <div className="flex justify-between items-center border-b border-gray-50 dark:border-dark-border/60 pb-3">
              <h3 className="font-bold text-sm text-calm-text dark:text-dark-text capitalize flex items-center gap-2">
                {activeMiniTool === 'affirmations' && <Heart size={16} className="text-calm-primary" />}
                {activeMiniTool === 'sleep' && <Moon size={16} className="text-indigo-400" />}
                {activeMiniTool === 'timer' && <Clock size={16} className="text-emerald-500" />}
                {activeMiniTool === 'sos' && <AlertCircle size={16} className="text-red-500" />}
                {activeMiniTool === 'sleep' ? 'Sleep Soundscapes' : activeMiniTool === 'timer' ? 'Focus Counter' : activeMiniTool}
              </h3>
              <button onClick={() => setActiveMiniTool(null)} className="w-8 h-8 rounded-full bg-gray-50 dark:bg-dark-bg text-gray-400 hover:text-calm-text dark:hover:text-dark-text flex items-center justify-center transition-colors cursor-pointer">
                <X size={14} />
              </button>
            </div>

            {/* INTERACTIVE MODAL BODY CONTROLLERS */}
            {activeMiniTool === 'affirmations' && (
              <div className="text-center py-6 space-y-6 animate-in fade-in duration-300">
                <p className="text-md font-medium text-calm-text dark:text-dark-text leading-relaxed px-4 italic">
                  "{AFFIRMATIONS_LIST[affirmationIdx]}"
                </p>
                <button 
                  onClick={rotateAffirmation}
                  className="inline-flex items-center gap-2 text-xs font-bold text-calm-primary bg-calm-bg/60 dark:bg-dark-bg px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  <RefreshCw size={12} /> Next Word
                </button>
              </div>
            )}

            {activeMiniTool === 'sleep' && (
              <div className="space-y-4 py-2 animate-in fade-in duration-300">
                <p className="text-xs text-calm-textLight dark:text-dark-textLight leading-relaxed font-medium">Stream high-fidelity deep relaxation tracks directly through your global audio player context:</p>
                <div className="bg-calm-bg/40 dark:bg-dark-bg/40 p-4 rounded-2xl flex items-center justify-between border border-calm-accent/10 dark:border-dark-border">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🌌</span>
                    <div>
                      <h4 className="text-xs font-bold text-calm-text dark:text-dark-text">Deep Sleep Lofi Ambient</h4>
                      <p className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase mt-0.5">Recommended Track</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleSound('SleepLofi', 'Deep Sleep Lofi', '/sounds/rain.mp3')} 
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-white ${playingId === 'SleepLofi' ? 'bg-indigo-500' : 'bg-calm-primary hover:scale-105'} shadow-sm transition-all cursor-pointer`}
                  >
                    {playingId === 'SleepLofi' ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
                  </button>
                </div>
              </div>
            )}

            {activeMiniTool === 'timer' && (
              <div className="text-center py-4 space-y-6 animate-in fade-in duration-300">
                <div className="font-mono text-4xl font-black text-calm-text dark:text-dark-text tracking-widest bg-calm-bg/50 dark:bg-dark-bg/50 py-3 rounded-2xl border border-white dark:border-dark-border/40 shadow-inner max-w-[200px] mx-auto">
                  {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                </div>
                <div className="flex gap-2 justify-center">
                  <button 
                    onClick={() => setTimerRunning(!timerRunning)}
                    className={`px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all cursor-pointer ${timerRunning ? 'bg-orange-400 hover:bg-orange-500' : 'bg-calm-primary hover:bg-[#5A7A5E]'}`}
                  >
                    {timerRunning ? 'Pause' : 'Start Focus'}
                  </button>
                  <button 
                    onClick={() => { setTimerRunning(false); setTimerSeconds(1500); }}
                    className="px-4 py-2 bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-neutral-800 text-calm-textLight dark:text-dark-textLight text-xs font-bold uppercase tracking-widest rounded-xl transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}

            {activeMiniTool === 'sos' && (
              <div className="space-y-4 text-left py-1 animate-in text-red-900 dark:text-red-200 fade-in duration-300">
                <div className="bg-red-50/50 dark:bg-red-950/20 p-4 rounded-2xl border border-red-100 dark:border-red-900/40 space-y-2">
                  <h4 className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wide flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> 5-4-3-2-1 Sensory Reset
                  </h4>
                  <p className="text-[11px] text-red-700/80 dark:text-red-300/80 leading-relaxed font-medium">
                    Look around your space right now and calmly identify: 5 things you see, 4 things you can physically touch, 3 sounds you hear, 2 things you smell, and 1 slow breath.
                  </p>
                </div>
                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-calm-textLight dark:text-dark-textLight block">Support Resources</span>
                  <div className="p-3 bg-white dark:bg-dark-bg border border-gray-100 dark:border-dark-border px-4 rounded-xl flex justify-between items-center text-xs font-bold text-calm-text dark:text-dark-text">
                    <span>Crisis Helpline</span>
                    <span className="text-red-500 font-mono">Call or Text +233 (0) 53 141 5546</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-dark-bg border border-gray-100 dark:border-dark-border px-4 rounded-xl flex justify-between items-center text-xs font-bold text-calm-text dark:text-dark-text">
                    <span>Mental Health Support</span>
                    <span className="text-calm-primary font-mono">Call 053 141 5546</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

// --- Subcomponent Triggers ---

function SoundItem({ icon, name, isPlaying, onToggle }) {
  return (
    <div className={`flex items-center justify-between p-2.5 rounded-xl transition-all ${isPlaying ? 'bg-calm-bg dark:bg-dark-bg ring-1 ring-calm-primary/10' : 'hover:bg-gray-50 dark:hover:bg-neutral-800/40'}`}>
      <div className="flex items-center gap-3">
        <span className="text-lg bg-white dark:bg-dark-bg w-9 h-9 rounded-full flex items-center justify-center shadow-sm border border-gray-50 dark:border-dark-border">{icon}</span>
        <span className={`text-xs font-bold transition-colors ${isPlaying ? 'text-calm-primary' : 'text-calm-text dark:text-dark-text'}`}>{name}</span>
      </div>
      <button onClick={onToggle} className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${isPlaying ? 'bg-calm-primary text-white shadow-md' : 'text-gray-300 dark:text-neutral-600 hover:text-calm-primary'}`}>
        {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
      </button>
    </div>
  );
}

function ActivityItem({ icon, name, onClick }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition-all group cursor-pointer">
      <div className="flex items-center gap-3">
        <span className="text-lg bg-white dark:bg-dark-bg w-9 h-9 rounded-full flex items-center justify-center shadow-sm border border-gray-50 dark:border-dark-border">{icon}</span>
        <span className="text-xs font-bold text-calm-text dark:text-dark-text">{name}</span>
      </div>
      <ChevronRight size={14} className="text-gray-300 group-hover:text-calm-primary transition-transform group-hover:translate-x-1" />
    </button>
  );
}

function MiniToolCard({ icon, title, desc, action, onClick, href }) {
  const Content = (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-dark-card p-6 rounded-[2rem] border border-gray-50 dark:border-dark-border/60 shadow-sm flex flex-col items-center text-center hover:shadow-md hover:border-calm-accent/30 transition-all cursor-pointer group h-full justify-between"
    >
      <div className="w-12 h-12 bg-calm-bg dark:bg-dark-bg rounded-2xl flex items-center justify-center text-calm-primary mb-4 group-hover:scale-110 transition-transform shadow-inner">{icon}</div>
      <h4 className="text-xs font-bold mb-1 text-calm-text dark:text-dark-text uppercase tracking-tighter">{title}</h4>
      <p className="text-[10px] text-calm-textLight dark:text-dark-textLight mb-4 flex-1 font-medium leading-tight">{desc}</p>
      <button className="w-full bg-calm-bg dark:bg-dark-bg text-calm-primary py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest group-hover:bg-calm-primary group-hover:text-white dark:group-hover:bg-calm-primary dark:group-hover:text-dark-text transition-colors cursor-pointer">{action}</button>
    </div>
  );

  return href ? <Link href={href} className="h-full">{Content}</Link> : Content;
}

function InlineBreathing({ onComplete }) {
  const [countdown, setCountdown] = useState(3);
  const [phase, setPhase] = useState('in');
  const [timeLeft, setTimeLeft] = useState(60);
  
  const timerRef = useRef(null);
  const intervalRef = useRef(null);

  const runAnimation = () => {
    setPhase('in');
    timerRef.current = setTimeout(() => {
      setPhase('hold');
      timerRef.current = setTimeout(() => {
        setPhase('out');
        timerRef.current = setTimeout(runAnimation, 4000); 
      }, 2000);
    }, 4000);
  };

  useEffect(() => {
    if (countdown > 0) {
      const timeout = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timeout);
    }

    runAnimation();
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          clearTimeout(timerRef.current);
          setTimeout(() => onComplete(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(timerRef.current);
      clearInterval(intervalRef.current);
    };
  }, [countdown]);

  if (countdown > 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <span className="text-[9px] font-black tracking-widest text-calm-textLight dark:text-dark-textLight uppercase mb-3 animate-pulse">Prepare...</span>
        <div key={countdown} className="w-16 h-16 rounded-full bg-calm-bg dark:bg-dark-bg text-calm-primary flex items-center justify-center text-2xl font-black font-mono animate-ping">{countdown}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center w-full animate-in fade-in duration-500">
      <h4 className={`text-md font-bold mb-4 h-5 transition-all duration-700 ${phase === 'in' ? 'text-calm-primary scale-105' : 'text-calm-textLight dark:text-dark-textLight'}`}>
        {phase === 'in' ? 'Breathe In...' : phase === 'hold' ? 'Hold...' : 'Breathe Out...'}
      </h4>
      <div className="relative w-32 h-32 flex items-center justify-center mb-4">
        <div className={`absolute rounded-full bg-calm-accent/20 dark:bg-dark-border/40 transition-all ease-in-out duration-[4000ms] ${phase === 'in' || phase === 'hold' ? 'w-full h-full scale-105 opacity-100' : 'w-1/2 h-1/2 opacity-30'}`}></div>
        <div className="relative z-10 w-16 h-16 rounded-full bg-calm-primary flex items-center justify-center text-white shadow-md"><Wind size={22} className={phase === 'in' ? 'animate-pulse' : ''} /></div>
      </div>
      <div className="text-[10px] font-mono font-bold text-calm-textLight dark:text-dark-textLight bg-calm-bg dark:bg-dark-bg px-3 py-1 rounded-lg border border-gray-50 dark:border-dark-border/40 shadow-inner">
        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')} left
      </div>
    </div>
  );
}