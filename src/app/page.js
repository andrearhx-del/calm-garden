"use client";

import { useState, useEffect, useRef } from 'react';
import { Wind, Music, Sparkles, BookHeart, Edit3, X, Clock, ArrowRight, RotateCcw } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import XPToast from '@/components/XPToast';

const MOODS = [
  { id: 'great', emoji: '😌', label: 'Very calm', color: 'bg-calm-mood-great/40 dark:bg-calm-mood-great/20', text: 'text-green-800 dark:text-green-200', msg: "Great job! You're taking wonderful care of yourself." },
  { id: 'good', emoji: '🙂', label: 'Okay', color: 'bg-calm-mood-good/50 dark:bg-calm-mood-good/20', text: 'text-yellow-800 dark:text-yellow-200', msg: "Doing okay. A good time to maintain your balance." },
  { id: 'stress', emoji: '😐', label: 'A little stressed', color: 'bg-calm-mood-stress/30 dark:bg-calm-mood-stress/20', text: 'text-orange-800 dark:text-orange-200', msg: "Take a deep breath. You've got this." },
  { id: 'bad', emoji: '😟', label: 'Stressed', color: 'bg-calm-mood-stress/60 dark:bg-calm-mood-stress/40', text: 'text-orange-900 dark:text-orange-300', msg: "It's a heavy day. Let's try a quick tool to reset." },
  { id: 'very_bad', emoji: '😫', label: 'Very stressed', color: 'bg-calm-mood-bad/50 dark:bg-calm-mood-bad/30', text: 'text-red-900 dark:text-red-300', msg: "I'm here for you. Please take a moment to rest." }
];

export default function Home() {
  const { data: session, update, status } = useSession();
  const [activeMood, setActiveMood] = useState(MOODS[0]);
  const [activeTool, setActiveTool] = useState(null);
  
  const [showXP, setShowXP] = useState(false);
  const [recentEntry, setRecentEntry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Safe name check
  const firstName = session?.user?.name ? session.user.name.split(' ')[0] : 'Friend';

  // Dynamic time-of-day greeting generator
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good morning', emoji: '🌿' };
    if (hour < 17) return { text: 'Good afternoon', emoji: '☀️' };
    return { text: 'Good evening', emoji: '🌙' };
  };

  const greeting = getTimeBasedGreeting();

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetch(`/api/journal?userId=${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data) && data.length > 0) {
            setRecentEntry(data[0]);
            const lastMood = MOODS.find(m => m.label === data[0].moodLabel);
            if (lastMood) setActiveMood(lastMood);
          }
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    } else if (status !== 'loading') {
      setIsLoading(false);
    }
  }, [session, status]);

  const handleExerciseComplete = async (amount) => {
    if (!session?.user) return;

    setShowXP(true);

    const currentXP = session.user.xp || 0;
    await update({
      ...session,
      user: { ...session.user, xp: currentXP + amount }
    });

    await fetch('/api/xp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: session.user.id, earnedXP: amount })
    });

    setTimeout(() => setShowXP(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 transition-colors duration-300">
      <XPToast show={showXP} amount={20} />
      
      {/* Header with Dynamic Greetings */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-calm-text dark:text-dark-text">
            {greeting.text}, {firstName}! {greeting.emoji}
          </h2>
          <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">
            {session 
              ? "Your garden is waiting for you. Let's grow together." 
              : "Sign in to save your progress and grow your garden."}
          </p>
        </div>
        
        {session?.user && (
          <div className="bg-white dark:bg-dark-card px-5 py-2.5 rounded-2xl border border-calm-accent/20 dark:border-dark-border/60 shadow-sm flex items-center gap-3 transition-all hover:scale-105">
            <div className="bg-calm-bg dark:bg-dark-bg p-1.5 rounded-lg text-calm-primary">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-calm-textLight dark:text-dark-textLight uppercase tracking-tighter">Total Growth</p>
              <p className="text-sm font-bold text-calm-text dark:text-dark-text leading-none">{session.user.xp || 0} XP</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {activeTool === 'breathing' ? (
            <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-8 shadow-sm flex flex-col items-center justify-center relative overflow-hidden min-h-[350px] border border-calm-accent/20 dark:border-dark-border/60 transition-colors">
              <button 
                onClick={() => setActiveTool(null)}
                className="absolute top-6 right-6 text-calm-textLight dark:text-dark-textLight hover:text-calm-text dark:hover:text-dark-text flex items-center gap-1 text-sm font-bold bg-calm-bg dark:bg-dark-bg px-4 py-2 rounded-full transition-all z-20"
              >
                <X size={16} /> Close
              </button>
              <BreathingExercise onComplete={() => handleExerciseComplete(20)} />
            </div>
          ) : (
            <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-8 shadow-sm border border-transparent dark:border-dark-border/40 flex flex-col sm:flex-row items-center justify-between gap-8 relative overflow-hidden transition-all duration-300">
              <div className="z-10 w-full sm:w-1/2">
                <h3 className="text-xl font-bold text-calm-text dark:text-dark-text mb-4">Your Stress Plant</h3>
                <div className={`inline-flex items-center gap-2 ${activeMood.color} ${activeMood.text} px-4 py-2 rounded-full text-sm font-bold mb-5 transition-colors duration-300`}>
                  <span className="text-lg">{activeMood.emoji}</span> {activeMood.label}
                </div>
                <p className="text-calm-textLight dark:text-dark-textLight text-sm mb-8 leading-relaxed font-medium">
                  {activeMood.msg}
                </p>
                <Link href="/journal" className="inline-flex items-center gap-2 bg-calm-primary text-white px-7 py-3 rounded-2xl font-bold hover:bg-[#5A7A5E] transition-all shadow-md active:scale-95">
                  Check-In Now <ArrowRight size={18} />
                </Link>
              </div>
              <div className="w-full sm:w-1/2 h-52 bg-gradient-to-tr from-[#F2F5EF] to-[#D5E5D8] dark:from-[#232924] dark:to-dark-card rounded-[2rem] flex items-center justify-center relative border border-white dark:border-dark-border/40 shadow-inner group transition-colors">
                 <div className="text-8xl transition-transform duration-700 group-hover:scale-110 group-hover:rotate-3 cursor-pointer drop-shadow-xl">🪴</div>
                 <Link href="/garden" className="absolute top-4 right-4 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-sm p-2.5 rounded-full shadow-sm text-calm-textLight dark:text-dark-textLight hover:text-calm-primary transition-all">
                   <Edit3 size={18} />
                 </Link>
              </div>
            </div>
          )}

          {session && recentEntry && (
            <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 border border-calm-accent/10 dark:border-dark-border/60 shadow-sm flex items-center gap-5 transition-colors duration-300">
              <div className="w-12 h-12 bg-calm-bg dark:bg-dark-bg rounded-2xl flex items-center justify-center text-calm-primary shrink-0">
                <BookHeart size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="text-xs font-bold text-calm-text dark:text-dark-text uppercase tracking-widest flex items-center gap-1.5">
                    <Clock size={12} /> Last Reflection
                  </h4>
                  <span className="text-[10px] text-calm-textLight dark:text-dark-textLight font-medium">
                    {new Date(recentEntry.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-calm-textLight dark:text-dark-textLight italic line-clamp-1 leading-relaxed">
                  "{recentEntry.text}"
                </p>
              </div>
            </div>
          )}

          <div>
            <div className="flex justify-between items-end mb-4 px-2">
              <h3 className="text-lg font-bold text-calm-text dark:text-dark-text">Mindfulness Tools</h3>
              <Link href="/tools" className="text-xs text-calm-primary font-bold hover:underline">Explore All</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ToolCard icon={<Wind size={22}/>} title="Breathing" desc="Relieve tension." action="Start" onClick={() => setActiveTool('breathing')} />
              <ToolCard icon={<Music size={22}/>} title="Sounds" desc="Ambient nature." action="Listen" href="/tools/sounds" />
              <ToolCard icon={<Sparkles size={22}/>} title="Sprout" desc="AI Guidance." action="Chat" href="/sprout" />
              <ToolCard icon={<BookHeart size={22}/>} title="Journal" desc="Log thoughts." action="Write" href="/journal" />
            </div>
          </div>
        </div>

        {/* Right Columns Grid Deck */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-[#EBF1ED] to-[#DCE6DE] dark:from-[#1E251F] dark:to-[#161D17] rounded-[2.5rem] p-8 shadow-sm relative overflow-hidden border border-white dark:border-dark-border/40 transition-colors duration-300">
            <div className="absolute -top-4 -right-4 opacity-10 text-9xl text-calm-primary">🌿</div>
            <div className="relative z-10">
              <h3 className="text-xs font-bold mb-4 flex items-center gap-2 text-calm-primary uppercase tracking-widest">
                Daily Reminder
              </h3>
              <p className="text-md font-medium italic text-calm-text dark:text-dark-text mb-6 leading-relaxed">
                "You can't stop the waves, but you can learn to surf."
              </p>
              <p className="text-xs text-calm-textLight dark:text-dark-textLight font-bold text-right">— Jon Kabat-Zinn</p>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-7 shadow-sm border border-transparent dark:border-dark-border/40 transition-all duration-300">
            <h3 className="text-md font-bold mb-5 text-calm-text dark:text-dark-text">How are you feeling?</h3>
            <div className="space-y-2.5">
              {MOODS.map((mood) => (
                <MoodButton 
                  key={mood.id} 
                  emoji={mood.emoji} 
                  label={mood.label} 
                  color={mood.color} 
                  isActive={activeMood.id === mood.id} 
                  onClick={() => setActiveMood(mood)} 
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BreathingExercise({ onComplete }) {
  const [countdown, setCountdown] = useState(3);
  const [phase, setPhase] = useState('in');
  const [timeLeft, setTimeLeft] = useState(60);
  const [isFinished, setIsFinished] = useState(false);
  
  const hasRewarded = useRef(false);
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
      const countdownTimeout = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(countdownTimeout);
    }

    runAnimation();
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          clearTimeout(timerRef.current);
          setIsFinished(true);
          if (!hasRewarded.current) {
            hasRewarded.current = true;
            setTimeout(() => onComplete(), 0);
          }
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

  const handleRestart = () => {
    hasRewarded.current = false;
    setTimeLeft(60);
    setIsFinished(false);
    setCountdown(3);
  };

  if (countdown > 0) {
    return (
      <div className="flex flex-col items-center justify-center w-full text-center animate-in fade-in duration-300">
        <h3 className="text-xl font-bold text-calm-textLight dark:text-dark-textLight mb-8 uppercase tracking-widest animate-pulse">Prepare your mind...</h3>
        <div key={countdown} className="w-32 h-32 rounded-full bg-calm-bg dark:bg-dark-bg border border-calm-primary/20 flex items-center justify-center text-5xl font-black text-calm-primary animate-ping">
          {countdown}
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center w-full py-6 text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="text-5xl mb-4">✨🌤️✨</div>
        <h3 className="text-2xl font-bold text-calm-text dark:text-dark-text mb-2">Beautifully Done</h3>
        <button onClick={handleRestart} className="flex items-center gap-2 bg-calm-primary text-white px-6 py-3 rounded-2xl font-bold hover:bg-[#5A7A5E] transition-all cursor-pointer">
          <RotateCcw size={16} /> Breathe Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full animate-in fade-in duration-500">
      <h3 className={`text-3xl font-bold mb-10 transition-all duration-1000 ${phase === 'in' ? 'text-calm-primary scale-110' : 'text-calm-textLight dark:text-dark-textLight scale-95'}`}>
        {phase === 'in' ? 'Breathe in...' : phase === 'hold' ? 'Hold...' : 'Breathe out...'}
      </h3>
      <div className="relative w-56 h-56 flex items-center justify-center mb-10">
        <div className={`absolute rounded-full bg-calm-accent/20 dark:bg-dark-border/30 transition-all ease-in-out ${phase === 'in' ? 'w-full h-full scale-125 duration-[4000ms]' : phase === 'hold' ? 'w-full h-full scale-125 duration-[2000ms]' : 'w-full h-full scale-50 opacity-30 duration-[4000ms]'}`}></div>
        <div className="relative z-10 w-28 h-28 rounded-full bg-calm-primary flex items-center justify-center text-white shadow-xl">
          <Wind size={40} />
        </div>
      </div>
      <div className="text-calm-textLight dark:text-dark-textLight font-mono text-xl bg-calm-bg dark:bg-dark-bg px-6 py-2 rounded-2xl border border-white dark:border-dark-border/40 font-bold tracking-widest">
        {`${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`}
      </div>
    </div>
  );
}

function ToolCard({ icon, title, desc, action, onClick, href }) {
  const Content = (
    <div onClick={onClick} className="h-full bg-white dark:bg-dark-card p-5 rounded-3xl border border-gray-100 dark:border-dark-border/60 shadow-sm flex flex-col items-center text-center hover:shadow-lg dark:hover:shadow-neutral-900 hover:border-calm-accent/40 dark:hover:border-dark-border hover:-translate-y-1 transition-all cursor-pointer group transition-all duration-200">
      <div className="w-12 h-12 bg-calm-bg dark:bg-dark-bg rounded-2xl flex items-center justify-center text-calm-primary mb-3 group-hover:scale-110 shadow-inner">{icon}</div>
      <h4 className="text-sm font-bold text-calm-text dark:text-dark-text mb-1">{title}</h4>
      <p className="text-[10px] font-medium text-calm-textLight dark:text-dark-textLight mb-4 flex-1 leading-tight">{desc}</p>
      <div className="w-full bg-calm-bg dark:bg-dark-bg text-calm-primary py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest group-hover:bg-calm-primary group-hover:text-white dark:group-hover:bg-calm-primary dark:group-hover:text-dark-text transition-colors">{action}</div>
    </div>
  );
  return href ? <Link href={href} className="h-full">{Content}</Link> : Content;
}

function MoodButton({ emoji, label, color, isActive, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-4 p-4 rounded-[1.25rem] transition-all duration-300 cursor-pointer ${isActive ? `${color} ring-1 ring-calm-primary/20 shadow-md dark:shadow-neutral-900 scale-[1.02] translate-x-1` : 'hover:bg-gray-50 dark:hover:bg-neutral-800/40 opacity-60 hover:opacity-100'}`}>
      <span className="text-2xl drop-shadow-sm">{emoji}</span>
      <span className={`text-sm font-bold ${isActive ? 'text-gray-900 dark:text-dark-text' : 'text-calm-textLight dark:text-dark-textLight'}`}>{label}</span>
    </button>
  );
}