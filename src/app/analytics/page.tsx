'use client';

import { motion } from 'framer-motion';
import AppShell from '@/components/AppShell';
import ClientOnly from '@/components/ClientOnly';
import { useStudyStore } from '@/store/useStudyStore';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { format } from 'date-fns';

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong px-4 py-2 text-sm">
        <p className="text-text-secondary mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} className="font-semibold" style={{ color: p.color }}>
            {p.name}: {p.value}{p.name === 'totalMinutes' ? 'm' : p.name === 'focusScore' ? '%' : ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function AnalyticsPage() {
  const dailyStats = useStudyStore((s) => s.getDailyStats(14));
  const mastery = useStudyStore((s) => s.getSubjectMastery());

  const dailyData = dailyStats.map((d) => ({
    ...d,
    day: format(new Date(d.date), 'MMM d'),
  }));

  const subjectData = Object.entries(mastery).map(([subject, stats]) => ({
    subject,
    hours: Math.round(stats.totalHours * 10) / 10,
    focus: stats.focusAvg,
    trend: stats.trend === 'up' ? 1 : stats.trend === 'down' ? -1 : 0,
  }));

  const radarData = Object.entries(mastery).map(([subject, stats]) => ({
    subject,
    focus: stats.focusAvg,
    hours: Math.min(100, Math.round(stats.totalHours * 10)),
  }));

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div>
          <h2 className="text-2xl font-bold gradient-text">Analytics</h2>
          <p className="text-text-muted text-sm mt-1">Deep dive into your study patterns and performance</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Daily Study Time (14 Days)
            </h3>
            <div className="h-72">
              <ClientOnly>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="totalMinutes" fill="#6366f1" radius={[6, 6, 0, 0]} animationDuration={1500}>
                    {dailyData.map((_, i) => (
                      <motion.rect key={`bar-${i}`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              </ClientOnly>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Focus Score Trend
            </h3>
            <div className="h-72">
              <ClientOnly>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="focusScore"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ fill: '#8b5cf6', r: 4 }}
                    activeDot={{ r: 6, fill: '#a78bfa' }}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
              </ClientOnly>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Subject Mastery Radar
            </h3>
            <div className="h-72">
              <ClientOnly>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Radar
                    name="Focus %"
                    dataKey="focus"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.2}
                    animationDuration={1500}
                  />
                  <Radar
                    name="Hours (scaled)"
                    dataKey="hours"
                    stroke="#34d399"
                    fill="#34d399"
                    fillOpacity={0.2}
                    animationDuration={1500}
                  />
                </RadarChart>
              </ResponsiveContainer>
              </ClientOnly>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Subject Comparison
            </h3>
            <div className="space-y-4">
              {subjectData.map((subj, i) => (
                <motion.div
                  key={subj.subject}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="space-y-1"
                >
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">{subj.subject}</span>
                    <span className="text-text-muted">{subj.hours}h · {subj.focus}% focus</span>
                  </div>
                  <div className="h-2 rounded-full bg-glass-bg overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (subj.hours / Math.max(...subjectData.map((s) => s.hours))) * 100)}%` }}
                      transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                      className="h-full rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <motion.span
                      animate={{ x: subj.trend > 0 ? [0, 3, 0] : subj.trend < 0 ? [0, -3, 0] : 0 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-xs"
                    >
                      {subj.trend > 0 ? '📈' : subj.trend < 0 ? '📉' : '➡️'}
                    </motion.span>
                    <span className="text-xs text-text-muted">
                      {subj.trend > 0 ? 'Improving' : subj.trend < 0 ? 'Declining' : 'Stable'}
                    </span>
                  </div>
                </motion.div>
              ))}
              {subjectData.length === 0 && (
                <p className="text-text-muted text-sm text-center py-8">No data yet. Start studying!</p>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AppShell>
  );
}