"use client";

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Send, Sparkles, Heart, Wind, User, Loader2, Info } from 'lucide-react';

export default function SproutChat() {
  const { data: session } = useSession();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);
  
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: `Hi ${session?.user?.name?.split(' ')[0] || 'there'}! I'm Sprout. 🌱 I'm synced with your journal and ready to help you grow. How are you feeling?` 
    }
  ]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    // Timeout Logic: Abort if request takes longer than 15 seconds
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: newMessages,
          userId: session?.user?.id 
        }),
      });

      clearTimeout(timeoutId);
      const data = await response.json();

      if (data.reply) {
        setMessages((prev) => [...prev, data.reply]);
      } else {
        throw new Error(data.error || "Failed to get response");
      }
    } catch (error) {
      console.error("Chat error:", error);
      let errorMsg = "I'm having trouble connecting to my roots. Please try again! 🌿";
      
      if (error.name === 'AbortError') {
        errorMsg = "The connection timed out. My link to the garden is a bit weak right now! 🌤️";
      }
      
      setMessages((prev) => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (text) => {
    setInput(text);
    // Submit using the form reference
    setTimeout(() => {
      const form = document.getElementById('chat-form');
      if (form) form.requestSubmit();
    }, 50);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] transition-colors duration-300">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#E3F0E6] to-[#D5E5D8] dark:from-[#1D261E] dark:to-[#161F17] rounded-[2.5rem] p-6 flex items-center justify-between shadow-sm mb-4 shrink-0 border border-white/50 dark:border-dark-border/40">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-white dark:bg-dark-card rounded-full flex items-center justify-center text-3xl shadow-sm border-4 border-white dark:border-dark-border">
            🌱
          </div>
          <div>
            <h2 className="text-xl font-bold text-calm-text dark:text-dark-text">Sprout AI</h2>
            <div className="flex items-center gap-1.5 text-calm-primary text-xs font-bold uppercase tracking-wider mt-0.5">
               <span className="relative flex h-2 w-2">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-calm-primary opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-2 w-2 bg-calm-primary"></span>
               </span>
               Always Listening
            </div>
          </div>
        </div>
      </div>

      {/* Sync Status Badge */}
      <div className="flex justify-center mb-4 shrink-0">
        <div className="bg-white/80 dark:bg-dark-card/80 backdrop-blur-sm px-4 py-1.5 rounded-full border border-calm-accent/20 dark:border-dark-border flex items-center gap-2 shadow-sm transition-colors">
          <Info size={14} className="text-calm-primary" />
          <span className="text-[10px] font-bold text-calm-textLight dark:text-dark-textLight uppercase tracking-tight">
            Synced with your recent journal entries
          </span>
        </div>
      </div>

      {/* Chat History Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto bg-white/40 dark:bg-dark-card/20 rounded-[2.5rem] p-6 shadow-inner mb-4 space-y-6 scroll-smooth border border-white/20 dark:border-dark-border/40 transition-colors"
      >
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs shadow-sm border ${
                msg.role === 'user' 
                  ? 'bg-calm-primary text-white border-calm-primary dark:border-transparent' 
                  : 'bg-white dark:bg-dark-card border-gray-100 dark:border-dark-border'
              }`}>
                {msg.role === 'user' ? <User size={14} /> : "🌱"}
              </div>
              <div className={`p-4 rounded-2xl shadow-sm leading-relaxed transition-colors ${
                msg.role === 'user' 
                  ? 'bg-calm-primary text-white rounded-tr-none' 
                  : 'bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border text-calm-text dark:text-dark-text rounded-tl-none'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[80%] flex-row">
              <div className="w-8 h-8 rounded-full bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border flex items-center justify-center shadow-sm">
                🌱
              </div>
              <div className="bg-white dark:bg-dark-card border border-gray-100 dark:border-dark-border shadow-sm rounded-2xl rounded-tl-none p-4 flex items-center gap-3 transition-colors">
                <Loader2 className="animate-spin text-calm-primary" size={16} />
                <span className="text-calm-textLight dark:text-dark-textLight text-xs font-semibold italic">Sprout is gathering thoughts...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="shrink-0 bg-white dark:bg-dark-card rounded-[2rem] p-4 shadow-sm border border-calm-accent/10 dark:border-dark-border/60 flex flex-col gap-3 transition-colors duration-300">
        <form id="chat-form" onSubmit={sendMessage} className="flex gap-3">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Sprout for advice or just vent..." 
            className="flex-1 bg-calm-bg/50 dark:bg-dark-bg/50 text-calm-text dark:text-dark-text border-none rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-calm-primary/30 transition-all placeholder:text-gray-400 dark:placeholder:text-neutral-500"
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-calm-primary text-white p-3.5 rounded-2xl hover:bg-[#5A7A5E] transition-all disabled:opacity-50 shadow-sm active:scale-95 cursor-pointer"
          >
            <Send size={20} />
          </button>
        </form>
        
        {/* Quick Prompts */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide px-1">
          <PromptChip 
            icon={<Wind size={14}/>} 
            text="Calming Tip" 
            onClick={() => handleQuickPrompt("Can you guide me through a calming technique?")} 
          />
          <PromptChip 
            icon={<Sparkles size={14}/>} 
            text="Reframe Mindset" 
            onClick={() => handleQuickPrompt("Help me reframe a negative thought.")} 
          />
          <PromptChip 
            icon={<Heart size={14}/>} 
            text="Check-in" 
            onClick={() => handleQuickPrompt("How does my garden progress look based on my journals?")} 
          />
        </div>
      </div>

    </div>
  );
}

function PromptChip({ icon, text, onClick }) {
  return (
    <button 
      onClick={onClick} 
      className="flex items-center gap-1.5 px-4 py-2 bg-calm-bg dark:bg-dark-bg hover:bg-calm-accent/20 dark:hover:bg-neutral-800/40 rounded-full text-[11px] font-bold text-calm-textLight dark:text-dark-textLight transition-all whitespace-nowrap border border-white dark:border-dark-border shadow-sm cursor-pointer"
    >
      <span className="text-calm-primary">{icon}</span> {text}
    </button>
  );
}