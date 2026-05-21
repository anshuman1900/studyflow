'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import ClientOnly from './ClientOnly';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function WeeklyFocusChart() {
  const weeklyFocus = useStudyStore((s) => s.getWeeklyFocus());

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: { value: number }[];
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-strong px-4 py-2 text-sm">
          <p className="text-text-secondary">{label}</p>
          <p className="text-accent-primary font-semibold">Focus: {payload[0].value}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6"
    >
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
        Weekly Focus Trend
      </h3>
      <div className="h-64">
        <ClientOnly>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklyFocus} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#focusGradient)"
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
        </ClientOnly>
      </div>
    </motion.div>
  );
}