"use client";

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Award, Target, Calendar } from 'lucide-react';

export default function Progress() {
  const { data: session } = useSession();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetch(`/api/stats?userId=${session.user.id}`)
        .then(res => res.json())
        .then(stats => {
          if (Array.isArray(stats)) setData(stats);
          setIsLoading(false);
        })
        .catch(err => {
          console.error("Failed to load progress parameters:", err);
          setIsLoading(false);
        });
    }
  }, [session]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 transition-colors duration-300">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-calm-text dark:text-dark-text flex items-center gap-2">
          Your Progress <span className="text-calm-primary">📈</span>
        </h2>
        <p className="text-calm-textLight dark:text-dark-textLight mt-2 font-medium">Visualize your journey and celebrate your consistency.</p>
      </div>

      {/* Stats Overview Metric Deck */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<TrendingUp className="text-calm-primary"/>} title="Average Mood" value="Calm" desc="Steady improvement" />
        <StatCard icon={<Calendar className="text-orange-400"/>} title="Current Streak" value="5 Days" desc="Keep it up!" />
        <StatCard icon={<Award className="text-yellow-500"/>} title="XP Earned" value={`${session?.user?.xp || 0} XP`} desc="Total growth points" />
      </div>

      {/* Main Chart Card */}
      <div className="bg-white dark:bg-dark-card p-8 rounded-[2.5rem] shadow-sm border border-calm-accent/20 dark:border-dark-border/60 transition-colors duration-300">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-bold text-lg text-calm-text dark:text-dark-text">Mood Trends (Last 7 Entries)</h3>
          <div className="flex items-center gap-2">
             <span className="w-3 h-3 rounded-full bg-calm-primary"></span>
             <span className="text-xs text-calm-textLight dark:text-dark-textLight font-semibold">Calmness Level</span>
          </div>
        </div>

        {/* Responsive Graphical Framework Render Canvas */}
        <div className="h-80 w-full">
          {isLoading ? (
            <div className="h-full flex items-center justify-center text-gray-400 dark:text-neutral-500 animate-pulse font-medium">Loading charts...</div>
          ) : data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6B9071" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6B9071" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                
                {/* Adaptive grid line colors that adjust dynamically to dark themes */}
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  vertical={false} 
                  stroke="currentColor" 
                  className="text-gray-100 dark:text-neutral-800/40" 
                />
                
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'currentColor', fontSize: 11, fontWeight: 600 }} 
                  className="text-gray-400 dark:text-dark-textLight"
                  dy={10} 
                />
                
                <YAxis hide domain={[0, 6]} />
                
                {/* Styled tracking tooltip window configuration */}
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '1.25rem', 
                    border: 'none', 
                    backgroundColor: 'var(--color-calm-card, #FFFFFF)',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' 
                  }}
                  itemStyle={{ fontWeight: 700, fontSize: '13px' }}
                  labelStyle={{ fontWeight: 600, fontSize: '11px', color: '#9CA3AF', marginBottom: '2px' }}
                  formatter={(value) => {
                    const matchedNode = data.find(d => d.mood === value);
                    return [matchedNode ? `${matchedNode.label}` : value, "Feeling"];
                  }}
                />
                
                <Area 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#6B9071" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorMood)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 dark:text-dark-textLight font-medium text-sm italic">
              Add more journal reflections to visualize your calmness vector!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// --- Reusable Metric Grid Sub-component ---

function StatCard({ icon, title, value, desc }) {
  return (
    <div className="bg-white dark:bg-dark-card p-6 rounded-3xl shadow-sm border border-gray-50 dark:border-dark-border/40 flex items-start gap-4 hover:shadow-md transition-all duration-300">
      <div className="p-3 bg-calm-bg dark:bg-dark-bg text-calm-primary rounded-2xl transition-colors">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-black text-gray-400 dark:text-dark-textLight uppercase tracking-wider mb-1">{title}</p>
        <p className="text-xl font-bold text-calm-text dark:text-dark-text truncate">{value}</p>
        <p className="text-xs text-calm-textLight dark:text-dark-textLight font-medium mt-1">{desc}</p>
      </div>
    </div>
  );
}