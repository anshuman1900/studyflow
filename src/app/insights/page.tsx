'use client';

import { motion } from 'framer-motion';
import AppShell from '@/components/AppShell';
import { useStudyStore } from '@/store/useStudyStore';
import { Lightbulb, TrendingUp, AlertTriangle, Sparkles, Clock, Target } from 'lucide-react';

const insightIcons = {
  peak_hours: Clock,
  improvement: TrendingUp,
  suggestion: Lightbulb,
  warning: AlertTriangle,
};

const insightColors = {
  peak_hours: 'text-accent-primary border-accent-primary/20 bg-accent-primary/5',
  improvement: 'text-accent-success border-accent-success/20 bg-accent-success/5',
  suggestion: 'text-accent-secondary border-accent-secondary/20 bg-accent-secondary/5',
  warning: 'text-accent-warning border-accent-warning/20 bg-accent-warning/5',
};

export default function InsightsPage() {
  const insights = useStudyStore((s) => s.insights);
  const sessions = useStudyStore((s) => s.sessions);
  const mastery = useStudyStore((s) => s.getSubjectMastery());

  const totalHours = sessions.reduce((a, s) => a + s.duration, 0) / 3600;
  const avgFocus = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + s.focusLevel, 0) / sessions.length)
    : 0;
  const uniqueSubjects = Object.keys(mastery).length;

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div>
          <h2 className="text-2xl font-bold gradient-text">AI Insights</h2>
          <p className="text-text-muted text-sm mt-1">Personalized recommendations based on your study patterns</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Total Study Time', value: `${totalHours.toFixed(1)}h`, icon: Clock, color: 'text-accent-primary' },
            { label: 'Average Focus', value: `${avgFocus}%`, icon: Target, color: 'text-accent-success' },
            { label: 'Subjects', value: uniqueSubjects, icon: Sparkles, color: 'text-accent-secondary' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="glass-card p-5"
            >
              <stat.icon className={`w-8 h-8 ${stat.color} mb-2`} />
              <div className="text-2xl font-bold text-text-primary">{stat.value}</div>
              <div className="text-sm text-text-muted">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
            Personalized Recommendations
          </h3>

          {insights.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-block"
              >
                <Lightbulb className="w-16 h-16 text-text-muted mx-auto mb-4" />
              </motion.div>
              <p className="text-text-muted text-lg">Complete more study sessions to unlock AI-powered insights</p>
              <p className="text-text-muted text-sm mt-2">We need at least 2 sessions to analyze your patterns</p>
            </motion.div>
          ) : (
            insights.map((insight, i) => {
              const Icon = insightIcons[insight.type];
              const colorClass = insightColors[insight.type];
              return (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  whileHover={{ x: 4 }}
                  className={`glass-card p-6 border-l-2 ${colorClass}`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass.split(' ')[2]} ${colorClass.split(' ')[1]}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-text-primary">{insight.title}</h4>
                        <span className="text-xs px-2 py-0.5 rounded-full glass text-text-muted capitalize">
                          {insight.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary leading-relaxed">{insight.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <div className="flex-1 h-1.5 rounded-full bg-glass-bg overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${insight.confidence * 100}%` }}
                            transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                            className="h-full rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary"
                          />
                        </div>
                        <span className="text-xs text-text-muted">
                          {(insight.confidence * 100).toFixed(0)}% confidence
                        </span>
                      </div>
                      {insight.relatedSubjects.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {insight.relatedSubjects.map((subj) => (
                            <span key={subj} className="text-xs px-2 py-0.5 rounded-full glass text-accent-primary">
                              {subj}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>
    </AppShell>
  );
}