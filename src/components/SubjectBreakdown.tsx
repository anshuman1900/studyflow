'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import ClientOnly from './ClientOnly';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#34d399', '#fbbf24', '#f87171', '#38bdf8', '#fb923c'];

export default function SubjectBreakdown() {
  const mastery = useStudyStore((s) => s.getSubjectMastery());

  const data = Object.entries(mastery).map(([subject, stats], i) => ({
    name: subject,
    value: Math.round(stats.totalHours * 10) / 10,
    color: COLORS[i % COLORS.length],
  }));

  if (data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 text-center"
      >
        <p className="text-text-muted text-sm">Start studying to see subject breakdown</p>
      </motion.div>
    );
  }

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: { name: string; value: number; payload: { color: string } }[];
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-strong px-4 py-2 text-sm">
          <p className="text-text-secondary">{payload[0].name}</p>
          <p className="font-semibold" style={{ color: payload[0].payload.color }}>
            {payload[0].value}h
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-card p-6"
    >
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
        Subject Distribution
      </h3>
      <div className="h-64">
        <ClientOnly>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              animationDuration={1500}
              animationBegin={300}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        </ClientOnly>
      </div>
      <div className="flex flex-wrap gap-3 mt-4 justify-center">
        {data.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-text-secondary">{entry.name}</span>
            <span className="text-text-muted">{entry.value}h</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}