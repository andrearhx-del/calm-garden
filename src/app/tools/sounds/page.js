"use client";

import { useState, useRef, useEffect } from 'react';
import { CloudRain, Waves, Bird, Wind, Play, Pause, Volume2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const SOUNDS = [
  { id: 'rain', name: 'Soft Rain', icon: <CloudRain />, file: '/sounds/rain.mp3', color: 'bg-blue-100 dark:bg-blue-950/40', text: 'text-blue-600 dark:text-blue-400' },
  { id: 'waves', name: 'Ocean Waves', icon: <Waves />, file: '/sounds/waves.mp3', color: 'bg-cyan-100 dark:bg-cyan-950/40', text: 'text-cyan-600 dark:text-cyan-400' },
  { id: 'birds', name: 'Forest Birds', icon: <Bird />, file: '/sounds/birds.mp3', color: 'bg-green-100 dark:bg-green-950/40', text: 'text-green-600 dark:text-green-400' },
  { id: 'wind', name: 'Summer Wind', icon: <Wind />, file: '/sounds/wind.mp3', color: 'bg-orange-100 dark:bg-orange-950/40', text: 'text-orange-600 dark:text-orange-400' },
];

export default function Soundscape() {
  const [activeVolumes, setActiveVolumes] = useState({}); // { id: volume }
  const audioRefs = useRef({}); // Stores the actual HTMLAudioElement objects

  // Cleanup: Stop all sounds when leaving the page
  useEffect(() => {
    const currentAudios = audioRefs.current;
    return () => {
      Object.values(currentAudios).forEach(audio => {
        audio.pause();
        audio.src = "";
      });
    };
  }, []);

  const toggleSound = (sound) => {
    const isPlaying = !!activeVolumes[sound.id];

    if (isPlaying) {
      // Stop the sound
      audioRefs.current[sound.id].pause();
      const newVolumes = { ...activeVolumes };
      delete newVolumes[sound.id];
      setActiveVolumes(newVolumes);
    } else {
      // Start the sound
      if (!audioRefs.current[sound.id]) {
        const audio = new Audio(sound.file);
        audio.loop = true;
        audioRefs.current[sound.id] = audio;
      }
      
      const defaultVol = 0.5;
      audioRefs.current[sound.id].volume = defaultVol;
      audioRefs.current[sound.id].play();
      setActiveVolumes(prev => ({ ...prev, [sound.id]: defaultVol }));
    }
  };

  const handleVolumeChange = (id, value) => {
    const volume = parseFloat(value);
    if (audioRefs.current[id]) {
      audioRefs.current[id].volume = volume;
    }
    setActiveVolumes(prev => ({ ...prev, [id]: volume }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 transition-colors duration-300">
      <header className="flex justify-between items-center">
        <div>
          <Link href="/tools" className="text-calm-textLight dark:text-dark-textLight hover:text-calm-primary flex items-center gap-1 text-sm font-bold mb-4 transition-colors">
            <ArrowLeft size={16} /> Back to Tools
          </Link>
          <h2 className="text-4xl font-bold text-calm-text dark:text-dark-text">Soundscape Mixer</h2>
          <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">Layer nature's melodies to find your focus. 🌱</p>
        </div>
      </header>

      {/* Grid Canvas Wrapper Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SOUNDS.map((sound) => {
          const isActive = !!activeVolumes[sound.id];
          const volume = activeVolumes[sound.id] || 0;

          return (
            <div 
              key={sound.id} 
              className={`p-8 rounded-[2.5rem] border-2 transition-all duration-500 transition-colors ${
                isActive 
                  ? 'bg-white dark:bg-dark-card border-calm-primary shadow-lg scale-[1.02]' 
                  : 'bg-white/40 dark:bg-dark-card/20 border-transparent dark:border-dark-border/40'
              }`}
            >
              <div className="flex items-center justify-between mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${sound.color} ${sound.text} shadow-inner transition-colors`}>
                  {sound.icon}
                </div>
                <button 
                  onClick={() => toggleSound(sound)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer border-none shadow-sm ${
                    isActive 
                      ? 'bg-calm-primary text-white' 
                      : 'bg-calm-bg dark:bg-dark-bg text-calm-textLight dark:text-dark-textLight hover:text-calm-primary'
                  }`}
                >
                  {isActive ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className={`font-bold transition-colors ${isActive ? 'text-calm-text dark:text-dark-text' : 'text-calm-textLight dark:text-dark-textLight'}`}>
                    {sound.name}
                  </span>
                  {isActive && (
                    <span className="text-[10px] font-black text-calm-primary uppercase tracking-widest bg-calm-bg dark:bg-dark-bg px-2 py-1 rounded-md animate-pulse">
                      Playing
                    </span>
                  )}
                </div>
                
                {/* Audio Mixer Range Slider Custom Layout */}
                <div className="relative flex items-center gap-4">
                  <Volume2 size={16} className={isActive ? 'text-calm-primary' : 'text-gray-300 dark:text-neutral-700'} />
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.01"
                    disabled={!isActive}
                    value={volume}
                    onChange={(e) => handleVolumeChange(sound.id, e.target.value)}
                    className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-calm-primary transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-30'
                    }`}
                    style={{ 
                      background: isActive 
                        ? `linear-gradient(to right, #6B9071 ${volume * 100}%, #f3f4f6 ${volume * 100}%)`
                        : '#e5e7eb'
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Guidance Module Panel */}
      <div className="bg-[#EBF1ED] dark:bg-dark-card p-8 rounded-[2.5rem] flex items-center gap-6 border border-white dark:border-dark-border/40 transition-colors duration-300">
        <div className="text-4xl select-none">🎧</div>
        <div>
          <h4 className="font-bold text-calm-text dark:text-dark-text">Pro Tip</h4>
          <p className="text-sm text-calm-textLight dark:text-dark-textLight leading-relaxed">
            Try mixing **Soft Rain** at 40% and **Forest Birds** at 20% for a deeply grounding work or relaxation environment.
          </p>
        </div>
      </div>
    </div>
  );
}