"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Leaf, Droplets, Sun, Lock, Unlock, Calendar, CheckCircle, Smile } from 'lucide-react';

export default function Garden() {
  const { data: session, status } = useSession();
  
  const [activeTab, setActiveTab] = useState('All');
  const [plants, setPlants] = useState([]);
  const [stats, setStats] = useState({ totalDays: 0, checkIns: 0, greatDays: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetch(`/api/garden?userId=${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.plants) setPlants(data.plants);
          if (data.stats) setStats(data.stats);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to load plants:", err);
          setIsLoading(false);
        });
    } else if (status !== 'loading') {
      setIsLoading(false);
    }
  }, [status, session]);

  // Filter items matching layout selectors
  const filteredPlants = plants.filter(plant => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Unlocked') return !plant.locked;
    if (activeTab === 'Locked') return plant.locked;
    return plant.status === activeTab;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 transition-colors duration-300">
      
      {/* Header & Dynamic Stats Banner */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2 text-calm-text dark:text-dark-text">
            My Garden <span className="text-calm-primary">🌿</span>
          </h2>
          <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">Your garden grows as you take care of your mind.</p>
        </div>

        {/* Dynamic Stats Output */}
        <div className="flex gap-4 bg-white dark:bg-dark-card p-5 rounded-2xl shadow-sm border border-calm-accent/10 dark:border-dark-border/60 divide-x divide-gray-100 dark:divide-dark-border/60 transition-colors">
          <StatBox icon={<Calendar size={20}/>} value={stats.totalDays} label="Total Days" color="text-blue-500" />
          <StatBox icon={<CheckCircle size={20}/>} value={stats.checkIns} label="Check-ins" color="text-calm-primary" className="pl-4" />
          <StatBox icon={<Smile size={20}/>} value={stats.greatDays} label="Great Days" color="text-yellow-500" className="pl-4" />
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto gap-2 pb-2 border-b border-gray-100 dark:border-dark-border/60 scrollbar-hide">
        <TabButton label="All" active={activeTab === 'All'} onClick={() => setActiveTab('All')} />
        <TabButton label="Unlocked" active={activeTab === 'Unlocked'} onClick={() => setActiveTab('Unlocked')} />
        <TabButton label="Growing" active={activeTab === 'Growing'} onClick={() => setActiveTab('Growing')} />
        <TabButton label="Fully Grown" active={activeTab === 'Fully Grown'} onClick={() => setActiveTab('Fully Grown')} />
        <TabButton label="Locked" active={activeTab === 'Locked'} onClick={() => setActiveTab('Locked')} />
      </div>

      {/* Plant Grid Context */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4">
          {[1, 2, 3].map(i => <div key={i} className="h-64 bg-white dark:bg-dark-card rounded-3xl animate-pulse border border-gray-100 dark:border-dark-border/40" />)}
        </div>
      ) : !session ? (
        <div className="text-center py-12 bg-white dark:bg-dark-card rounded-3xl border border-gray-100 dark:border-dark-border max-w-md mx-auto transition-colors">
          <h3 className="text-lg font-bold text-calm-text dark:text-dark-text mb-2">Please Log In</h3>
          <p className="text-calm-textLight dark:text-dark-textLight font-medium">You need to be logged in to view your personal garden.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4">
          {filteredPlants.map((plant) => (
            <div 
              key={plant.id} 
              className={`bg-white dark:bg-dark-card rounded-[2rem] p-6 shadow-sm border transition-all duration-300 hover:shadow-md relative ${
                plant.locked 
                  ? 'border-gray-100 dark:border-dark-border/20 opacity-40 grayscale' 
                  : 'border-calm-accent/20 dark:border-dark-border/60'
              }`}
            >
              <div className="flex justify-between items-center mb-6">
                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                  plant.locked 
                    ? 'bg-gray-100 dark:bg-dark-bg text-gray-400 dark:text-neutral-500' 
                    : 'bg-calm-bg dark:bg-dark-bg text-calm-primary'
                }`}>
                  {plant.status}
                </span>
                {plant.locked ? <Lock size={16} className="text-gray-400 dark:text-neutral-500" /> : <Unlock size={16} className="text-calm-primary" />}
              </div>

              <div className="h-40 bg-gradient-to-t from-[#F2F5EF] to-white dark:from-[#232924] dark:to-dark-card rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden group border border-gray-50/50 dark:border-dark-border/40 transition-colors">
                <div className="text-7xl group-hover:scale-110 transition-transform duration-700 select-none drop-shadow-sm">
                  {plant.emoji}
                </div>
                {!plant.locked && (
                  <>
                    <Sun size={20} className="absolute top-4 left-4 text-yellow-400/40 dark:text-yellow-500/20 animate-pulse" />
                    <Droplets size={20} className="absolute top-4 right-4 text-blue-400/40 dark:text-blue-500/20" />
                  </>
                )}
              </div>

              <div>
                <h3 className="text-md font-bold text-calm-text dark:text-dark-text mb-0.5">{plant.name}</h3>
                <p className="text-xs text-calm-textLight dark:text-dark-textLight mb-4 font-medium italic">{plant.type}</p>
                
                <div className="w-full bg-gray-100 dark:bg-dark-bg rounded-full h-1.5 mb-2 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full transition-all duration-1000 ease-out ${plant.locked ? 'bg-gray-300 dark:bg-neutral-700' : 'bg-calm-primary'}`} 
                    style={{ width: `${plant.progress}%` }}
                  ></div>
                </div>
                <p className="text-right text-[10px] font-bold text-calm-textLight dark:text-dark-textLight">{plant.progress}% Progress</p>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

function StatBox({ icon, value, label, color, className = "" }) {
  return (
    <div className={`flex flex-col items-center px-5 min-w-[80px] ${className}`}>
      <div className={`${color} mb-1.5 drop-shadow-sm`}>{icon}</div>
      <span className="font-bold text-xl text-calm-text dark:text-dark-text leading-none mb-1">{value}</span>
      <span className="text-[10px] font-bold text-calm-textLight dark:text-dark-textLight uppercase tracking-tight">{label}</span>
    </div>
  );
}

function TabButton({ label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all cursor-pointer ${
        active 
          ? 'bg-calm-primary text-white shadow-sm scale-105' 
          : 'text-calm-textLight dark:text-dark-textLight hover:bg-gray-100 dark:hover:bg-dark-card hover:text-calm-text dark:hover:text-dark-text'
      }`}
    >
      {label}
    </button>
  );
}