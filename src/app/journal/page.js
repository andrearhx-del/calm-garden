"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { PenLine, Tag, RefreshCw, ChevronRight, Calendar, Save, Loader2, Trash2, Edit2, X, Check } from 'lucide-react';
import XPToast from '@/components/XPToast';

const MOODS = [
  { id: 'great', emoji: '😌', label: 'Very calm', color: 'bg-calm-mood-great/30', activeColor: 'bg-calm-mood-great/60 ring-2 ring-green-400' },
  { id: 'good', emoji: '🙂', label: 'Okay', color: 'bg-calm-mood-good/30', activeColor: 'bg-calm-mood-good/60 ring-2 ring-yellow-400' },
  { id: 'stress', emoji: '😐', label: 'A little stressed', color: 'bg-calm-mood-stress/20', activeColor: 'bg-calm-mood-stress/50 ring-2 ring-orange-300' },
  { id: 'bad', emoji: '😟', label: 'Stressed', color: 'bg-calm-mood-stress/40', activeColor: 'bg-calm-mood-stress/70 ring-2 ring-orange-500' },
  { id: 'very_bad', emoji: '😫', label: 'Very stressed', color: 'bg-calm-mood-bad/40', activeColor: 'bg-calm-mood-bad/70 ring-2 ring-red-400' }
];

const PROMPTS = [
  "What made me smile today?",
  "What challenge did I handle well?",
  "What am I looking forward to?"
];

export default function Journal() {
  const { data: session, status, update } = useSession(); 
  
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showXP, setShowXP] = useState(false);
  
  const [selectedMood, setSelectedMood] = useState(MOODS[1]);
  const [entryText, setEntryText] = useState('');
  const [entryTag, setEntryTag] = useState('');

  // Editing Modal States
  const [editingEntry, setEditingEntry] = useState(null);
  const [editText, setEditText] = useState('');
  const [editTag, setEditTag] = useState('');
  const [editMood, setEditMood] = useState(MOODS[1]);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (status === 'authenticated') {
      fetch(`/api/journal?userId=${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && Array.isArray(data)) setEntries(data);
          setIsLoading(false);
        });
    } else if (status === 'unauthenticated') {
      setIsLoading(false);
    }
  }, [status, session]);

  const handleSaveEntry = async () => {
    if (!entryText.trim() || isSaving) return;
    if (!session) return;

    setIsSaving(true);

    try {
      const response = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: entryText.split('.')[0].substring(0, 40) || 'Journal Entry',
          text: entryText,
          moodEmoji: selectedMood.emoji,
          moodLabel: selectedMood.label,
          tags: entryTag ? entryTag.toLowerCase() : '',
          userId: session.user.id
        }),
      });

      if (response.ok) {
        const savedEntry = await response.json();
        setEntries([savedEntry, ...entries]);
        
        setShowXP(true);
        
        const currentXP = session.user.xp || 0;
        await update({
          ...session,
          user: { ...session.user, xp: currentXP + 50 }
        });

        setEntryText('');
        setEntryTag('');
        setSelectedMood(MOODS[1]);
        
        setTimeout(() => setShowXP(false), 3000);
      }
    } catch (error) {
      console.error("Save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEntry = async (id) => {
    if (!confirm("Are you sure you want to delete this reflection? Your garden progress will not be penalized.")) return;

    try {
      const response = await fetch(`/api/journal/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setEntries(entries.filter(entry => entry.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete entry:", error);
    }
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setEditText(entry.text);
    setEditTag(entry.tags || '');
    const currentMood = MOODS.find(m => m.emoji === entry.moodEmoji) || MOODS[1];
    setEditMood(currentMood);
  };

  const handleUpdateEntry = async () => {
    if (!editText.trim() || isUpdating) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/journal/${editingEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editText.split('.')[0].substring(0, 40) || 'Updated Entry',
          text: editText,
          moodEmoji: editMood.emoji,
          moodLabel: editMood.label,
          tags: editTag
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setEntries(entries.map(e => e.id === updated.id ? updated : e));
        setEditingEntry(null);
      }
    } catch (error) {
      console.error("Failed to update entry:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 relative transition-colors duration-300">
      <XPToast show={showXP} amount={50} />

      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold flex items-center gap-2 text-calm-text dark:text-dark-text">
          Journal <span className="text-calm-primary">🌿</span>
        </h2>
        <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">Write, reflect, and grow your digital garden.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Create Entry Container */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-8 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 transition-colors duration-300">
            <h3 className="text-lg font-bold mb-6 text-calm-text dark:text-dark-text">Create New Entry</h3>
            
            {/* Mood Selector Node Grid */}
            <div className="mb-8">
              <label className="text-xs text-calm-textLight dark:text-dark-textLight font-black uppercase tracking-widest mb-4 block">How are you feeling today?</label>
              <div className="flex gap-2 justify-between">
                {MOODS.map(mood => (
                  <button
                    key={mood.id}
                    onClick={() => setSelectedMood(mood)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all w-[18%] cursor-pointer ${
                      selectedMood.id === mood.id 
                        ? mood.activeColor 
                        : `${mood.color} hover:bg-gray-50 dark:hover:bg-neutral-800/40 opacity-60`
                    }`}
                  >
                    <span className="text-3xl drop-shadow-sm">{mood.emoji}</span>
                    <span className="text-[10px] text-center font-bold leading-tight text-calm-text dark:text-dark-text">{mood.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form Text Area */}
            <div className="mb-6 relative">
              <label className="text-xs text-calm-textLight dark:text-dark-textLight font-black uppercase tracking-widest mb-3 block">What's on your mind?</label>
              <textarea 
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                placeholder={session ? "Start typing your thoughts..." : "Please log in to save entries."}
                disabled={!session}
                className="w-full bg-calm-bg/30 dark:bg-dark-bg/40 text-calm-text dark:text-dark-text border-none rounded-[2rem] p-6 min-h-[180px] text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 resize-none transition-all placeholder:text-gray-400 dark:placeholder:text-neutral-500"
              ></textarea>
            </div>

            {/* Optional Tag Inputs Layout Column */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-end">
              <div className="w-full sm:w-1/2">
                <label className="text-[10px] text-calm-textLight dark:text-dark-textLight font-black uppercase tracking-widest mb-2 block">Optional Tag</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 transform -translate-y-1/2 text-calm-primary/40" size={16} />
                  <input 
                    type="text" 
                    value={entryTag}
                    onChange={(e) => setEntryTag(e.target.value)}
                    disabled={!session}
                    placeholder="e.g. Work, Sleep"
                    className="w-full bg-calm-bg/30 dark:bg-dark-bg/40 text-calm-text dark:text-dark-text border-none rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 placeholder:text-gray-400 dark:placeholder:text-neutral-500"
                  />
                </div>
              </div>
              
              <button 
                onClick={handleSaveEntry}
                disabled={!entryText.trim() || isSaving || !session}
                className="w-full sm:w-auto bg-calm-primary text-white px-10 py-3.5 rounded-2xl font-bold hover:bg-[#5A7A5E] transition-all shadow-lg shadow-calm-primary/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 cursor-pointer border-none"
              >
                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                {isSaving ? 'Saving...' : 'Save Entry'}
              </button>
            </div>
          </div>

          {/* Insights Data Dashboard Box */}
          <div className="bg-[#F2F5EF] dark:bg-dark-card rounded-[2rem] p-8 border border-white dark:border-dark-border/40 shadow-sm transition-colors duration-300">
             <h3 className="text-sm font-bold mb-6 flex items-center gap-3 text-calm-primary uppercase tracking-widest">
               <Calendar size={18} /> Journaling Insights
             </h3>
             <div className="grid grid-cols-3 gap-6">
                <InsightBox label="Typical Mood" value={entries[0]?.moodEmoji + " " + entries[0]?.moodLabel || "..."} />
                <InsightBox label="Top Theme" value={entries[0]?.tags || "None"} />
                <InsightBox label="Total Entries" value={entries.length.toString()} />
             </div>
          </div>
        </div>

        {/* History Column List Deck */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-[2.5rem] p-8 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col h-[520px] transition-colors duration-300">
            <div className="flex justify-between items-center mb-8 shrink-0">
              <h3 className="text-xl font-bold text-calm-text dark:text-dark-text">Past Reflections</h3>
              <button className="text-xs font-bold text-calm-primary hover:underline tracking-widest uppercase cursor-pointer">History &gt;</button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide">
              {isLoading ? (
                <div className="space-y-4">
                  {[1,2,3].map(i => <div key={i} className="h-20 bg-calm-bg dark:bg-dark-bg/60 rounded-2xl animate-pulse border border-transparent dark:border-dark-border/30" />)}
                </div>
              ) : entries.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full opacity-30 text-calm-textLight dark:text-dark-textLight">
                  <PenLine size={48} className="mb-4" />
                  <p className="text-sm font-medium">Your journal is empty.</p>
                </div>
              ) : (
                entries.map((entry) => {
                  const moodTheme = MOODS.find(m => m.emoji === entry.moodEmoji) || MOODS[1];
                  return (
                    <div key={entry.id} className="group border-b border-gray-50 dark:border-dark-border/40 pb-6 last:border-0 relative">
                      <div className="flex gap-5">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${moodTheme.color}`}>
                          <span className="text-2xl">{entry.moodEmoji}</span>
                        </div>
                        <div className="flex-1 min-w-0 pr-16">
                          <div className="flex justify-between items-center mb-1.5 gap-2">
                            <h4 className="font-bold text-sm text-calm-text dark:text-dark-text truncate">{entry.title}</h4>
                            <span className="text-[10px] font-bold text-gray-400 dark:text-dark-textLight uppercase tracking-tighter whitespace-nowrap">{formatDate(entry.createdAt)}</span>
                          </div>
                          <p className="text-xs text-calm-textLight dark:text-dark-textLight line-clamp-2 leading-relaxed mb-3 italic">"{entry.text}"</p>
                          <div className="flex gap-2">
                            {entry.tags?.split(',').map(tag => tag.trim() && (
                              <span key={tag} className="text-[9px] font-black uppercase tracking-widest bg-white dark:bg-dark-bg border border-calm-accent/20 dark:border-dark-border text-calm-primary px-2.5 py-1 rounded-md transition-colors">
                                {tag.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Hover Interaction Operations Control Box */}
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white dark:bg-dark-card pl-4">
                        <button 
                          onClick={() => openEditModal(entry)}
                          className="w-8 h-8 rounded-xl bg-calm-bg dark:bg-dark-bg text-calm-textLight dark:text-dark-textLight hover:text-calm-primary hover:bg-calm-accent/10 dark:hover:bg-[#2A332B] flex items-center justify-center transition-all cursor-pointer border-none shadow-sm"
                          title="Edit reflection"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40 flex items-center justify-center transition-all cursor-pointer border-none shadow-sm"
                          title="Delete reflection"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Daily Prompts Deck */}
          <div className="bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 transition-colors duration-300">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold flex items-center gap-2 text-calm-primary uppercase tracking-widest">
                <PenLine size={16}/> Daily Prompts
              </h3>
              <button className="text-gray-400 dark:text-dark-textLight hover:text-calm-primary transition-colors cursor-pointer"><RefreshCw size={14}/></button>
            </div>
            <div className="space-y-1">
              {PROMPTS.map((prompt, i) => (
                <button 
                  key={i} 
                  onClick={() => setEntryText(prompt + " ")}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-calm-bg dark:hover:bg-dark-bg transition-all text-left group cursor-pointer"
                >
                  <span className="text-xs font-medium text-calm-textLight dark:text-dark-textLight group-hover:text-calm-text dark:group-hover:text-dark-text">{prompt}</span>
                  <ChevronRight size={16} className="text-gray-300 group-hover:text-calm-primary transition-transform group-hover:translate-x-1" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- INLINE EDIT SLIDE-OVER OVERLAY PORTAL --- */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-card w-full max-w-xl rounded-[2.5rem] p-8 shadow-2xl border border-calm-accent/10 dark:border-dark-border flex flex-col gap-6 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center border-b border-gray-50 dark:border-dark-border/40 pb-3">
              <h3 className="text-lg font-bold text-calm-text dark:text-dark-text">Update Reflection</h3>
              <button onClick={() => setEditingEntry(null)} className="w-8 h-8 rounded-full bg-gray-50 dark:bg-dark-bg flex items-center justify-center text-gray-400 hover:text-calm-text dark:hover:text-dark-text transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            {/* Inline Mood Modification */}
            <div>
              <span className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest block mb-3">Adjust Feeling</span>
              <div className="flex gap-1.5 justify-between">
                {MOODS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setEditMood(m)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all w-[18%] cursor-pointer ${
                      editMood.id === m.id ? m.activeColor : `${m.color} opacity-40 hover:opacity-80`
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[9px] text-center font-bold leading-tight text-calm-text dark:text-dark-text">{m.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Textarea Form Area */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest">Your Text</span>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full min-h-[160px] bg-calm-bg/50 dark:bg-dark-bg/50 border-none rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20 resize-none leading-relaxed text-calm-text dark:text-dark-text"
              />
            </div>

            {/* Tag Adjustment Row Modification */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-widest">Adjust Tag</span>
              <div className="relative">
                <Tag className="absolute left-4 top-1/2 transform -translate-y-1/2 text-calm-primary/40" size={14} />
                <input
                  type="text"
                  value={editTag}
                  onChange={(e) => setEditTag(e.target.value)}
                  className="w-full bg-calm-bg/50 dark:bg-dark-bg/50 text-calm-text dark:text-dark-text border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/20"
                />
              </div>
            </div>

            {/* Action Triggers */}
            <div className="flex gap-3 justify-end pt-4 border-t border-gray-50 dark:border-dark-border/40">
              <button
                onClick={() => setEditingEntry(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-calm-textLight dark:text-dark-textLight hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateEntry}
                disabled={!editText.trim() || isUpdating}
                className="px-6 py-2.5 rounded-xl bg-calm-primary text-white text-xs font-bold uppercase tracking-widest hover:bg-[#5A7A5E] transition-colors flex items-center justify-center gap-2 shadow-md shadow-calm-primary/10 disabled:opacity-50 cursor-pointer border-none"
              >
                {isUpdating ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InsightBox({ label, value, className = "" }) {
  return (
    <div className={`flex flex-col gap-1 min-w-0 ${className}`}>
      <span className="text-[10px] font-black text-calm-textLight dark:text-dark-textLight uppercase tracking-tighter">{label}</span>
      <span className="font-bold text-xs text-calm-text dark:text-dark-text truncate">{value}</span>
    </div>
  );
}