"use client";

import { useState } from 'react';
import { Sparkles, ArrowLeft, Play, X, Clock, HelpCircle, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

const DETAILED_VIDEOS = [
  { id: 'stretch', title: '2-Minute Somatic Desk Stretch', duration: '2 Mins', desc: 'Release built-up computer posture tension and expand respiratory capacity.', icon: '🚶‍♂️', videoUrl: 'https://www.youtube.com/embed/I0AsN78S2Zg', benefits: ['Relieves neck tension', 'Improves blood flow', 'Lowers cortisol'] },
  { id: 'grounding', title: '5-4-3-2-1 Sensory Grounding Method', duration: '3 Mins', desc: 'A mindfulness anchor technique designed to pull an overactive or anxious mind straight back into the present reality.', icon: '🌱', videoUrl: 'https://www.youtube.com/embed/30VMIEmA114', benefits: ['Interrupts panic feedback loops', 'Saves cognitive bandwidth', 'Brings sensory stability'] },
  { id: 'body_scan', title: 'Progressive Body Awareness Scan', duration: '5 Mins', desc: 'Systematically travel awareness through your physical systems to locate hidden stress points and signal deep safety to your nervous system.', icon: '🧘‍♀️', videoUrl: 'https://www.youtube.com/embed/86m40pKVfEE', benefits: ['Regulates heart-rate variability', 'Enhances physical mindfulness', 'Deepens evening sleep quality'] },
  { id: 'visualization', title: 'Tranquil Forest Canopy Journey', duration: '4 Mins', desc: 'De-escalate stress with an audio-visual trip through an ambient natural wilderness scenery.', icon: '👁️', videoUrl: 'https://www.youtube.com/embed/ar_W4ja7Sra', benefits: ['Calms hypervigilance', 'Restores alpha brainwaves', 'Improves creative focus'] },
];

export default function RelaxationHub() {
  const [activeVideo, setActiveVideo] = useState(null);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 animate-in fade-in duration-500 transition-colors duration-300">
      
      {/* Navigation & Header Header */}
      <div className="flex flex-col gap-3">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-bold text-calm-primary hover:underline uppercase tracking-wider">
          <ArrowLeft size={14} /> Back to Tools
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-orange-400 flex items-center justify-center shadow-inner">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-calm-text dark:text-dark-text">Quick Relaxation Studio</h2>
            <p className="text-xs text-calm-textLight dark:text-dark-textLight font-medium mt-0.5">Bite-sized visual guides crafted to reset your physical nervous systems in 5 minutes or less.</p>
          </div>
        </div>
      </div>

      {/* Video Content Grid Deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DETAILED_VIDEOS.map((video) => (
          <div 
            key={video.id}
            className="bg-white dark:bg-dark-card border border-calm-accent/10 dark:border-dark-border/60 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group transition-colors duration-300"
          >
            <div>
              <div className="flex justify-between items-start gap-4 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 bg-calm-bg dark:bg-dark-bg border border-gray-50 dark:border-dark-border flex items-center justify-center text-2xl rounded-2xl shrink-0 group-hover:scale-105 transition-transform shadow-inner">{video.icon}</div>
                  <h3 className="font-bold text-sm text-calm-text dark:text-dark-text leading-tight truncate">{video.title}</h3>
                </div>
                <div className="flex items-center gap-1 bg-gray-50 dark:bg-dark-bg border border-gray-100 dark:border-dark-border/40 px-2.5 py-1 rounded-lg font-mono text-[10px] font-black text-calm-textLight dark:text-dark-textLight shrink-0 transition-colors">
                  <Clock size={10} /> {video.duration}
                </div>
              </div>

              <p className="text-xs text-calm-textLight dark:text-dark-textLight leading-relaxed mb-6 font-medium italic">"{video.desc}"</p>
              
              {/* Highlight Benefits Loops */}
              <div className="space-y-2 mb-6">
                {video.benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[10px] font-bold text-calm-primary">
                    <ShieldCheck size={12} className="text-calm-accent dark:text-calm-primary" /> {benefit}
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setActiveVideo(video)}
              className="w-full bg-calm-bg dark:bg-dark-bg group-hover:bg-calm-primary group-hover:text-white dark:group-hover:text-dark-text text-calm-primary font-bold py-3 rounded-xl text-xs uppercase tracking-widest text-center transition-all shadow-inner flex items-center justify-center gap-2 cursor-pointer border-none"
            >
              <Play size={12} fill="currentColor" /> Stream Practice
            </button>
          </div>
        ))}
      </div>

      {/* --- LIGHTBOX VIDEO MODAL PORTAL DECK --- */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-calm-accent/10 dark:border-dark-border flex flex-col animate-in zoom-in-95 duration-300">
            <div className="p-6 bg-calm-bg/50 dark:bg-dark-bg/40 flex justify-between items-start gap-4 border-b border-gray-50 dark:border-dark-border/40 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{activeVideo.icon}</span>
                  <h3 className="font-bold text-md text-calm-text dark:text-dark-text">{activeVideo.title}</h3>
                </div>
                <p className="text-xs text-calm-textLight dark:text-dark-textLight font-medium">{activeVideo.desc}</p>
              </div>
              <button 
                onClick={() => setActiveVideo(null)} 
                className="w-9 h-9 rounded-full bg-white dark:bg-dark-bg flex items-center justify-center text-gray-400 hover:text-calm-text dark:hover:text-dark-text shadow-sm transition-colors shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="relative w-full aspect-video bg-black">
              <iframe 
                src={activeVideo.videoUrl} 
                title={activeVideo.title}
                className="absolute top-0 left-0 w-full h-full border-none"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}