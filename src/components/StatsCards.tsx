'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { Clock, Target, Zap, TrendingUp } from 'lucide-react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function StatsCards() {
  const sessions = useStudyStore((s) => s.sessions);
  const streak = useStudyStore((s) => s.getStreakData());

  const totalMinutes = sessions.reduce((a, s) => a + s.duration, 0) / 60;
  const totalSessions = sessions.length;
  const avgFocus = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + s.focusLevel, 0) / sessions.length)
    : 0;
  const todayMinutes = sessions
    .filter((s) => {
      const today = new Date();
      return new Date(s.startTime).toDateString() === today.toDateString();
    })
    .reduce((a, s) => a + s.duration, 0) / 60;

  const stats = [
    {
      label: 'Today',
      value: `${Math.round(todayMinutes)}m`,
      icon: Clock,
      color: 'text-accent-primary',
      bg: 'bg-accent-primary/10',
      trend: null,
    },
    {
      label: 'Total Sessions',
      value: totalSessions,
      icon: Target,
      color: 'text-accent-success',
      bg: 'bg-accent-success/10',
      trend: null,
    },
    {
      label: 'Avg Focus',
      value: `${avgFocus}%`,
      icon: Zap,
      color: 'text-accent-warning',
      bg: 'bg-accent-warning/10',
      trend: avgFocus >= 75 ? 'up' : avgFocus >= 50 ? 'stable' : 'down',
    },
    {
      label: 'Total Hours',
      value: `${totalMinutes.toFixed(1)}h`,
      icon: TrendingUp,
      color: 'text-accent-secondary',
      bg: 'bg-accent-secondary/10',
      trend: null,
    },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={item}
          whileHover={{ y: -4, scale: 1.02 }}
          className="glass-card p-5 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 -translate-y-1/2 translate-x-1/2 rounded-full bg-gradient-to-br from-accent-primary/5 to-accent-secondary/5 group-hover:scale-150 transition-transform duration-500" />

          <div className="relative z-10">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-text-primary">{stat.value}</div>
            <div className="text-sm text-text-muted mt-1">{stat.label}</div>
            {stat.trend && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-xs ${
                  stat.trend === 'up' ? 'text-accent-success' : 'text-accent-warning'
                }`}
              >
                {stat.trend === 'up' ? '↑ Improving' : '→ Stable'}
              </motion.span>
            )}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}