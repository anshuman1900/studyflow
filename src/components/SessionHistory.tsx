'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { format, formatDistanceToNow } from 'date-fns';
import { Clock, Target, Brain, Tag } from 'lucide-react';

export default function SessionHistory() {
  const sessions = useStudyStore((s) => s.sessions);

  const recentSessions = [...sessions]
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 10);

  if (recentSessions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card p-8 text-center"
      >
        <Brain className="w-12 h-12 text-text-muted mx-auto mb-3" />
        <p className="text-text-muted">No sessions yet. Start your first study session!</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">Recent Sessions</h3>
      {recentSessions.map((session, i) => (
        <motion.div
          key={session.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass-card p-4 flex items-center gap-4 group"
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            session.focusLevel >= 80
              ? 'bg-accent-success/10 text-accent-success'
              : session.focusLevel >= 50
              ? 'bg-accent-warning/10 text-accent-warning'
              : 'bg-accent-danger/10 text-accent-danger'
          }`}>
            <Target className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-text-primary truncate">{session.subject}</span>
              {session.tags.map((tag) => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full glass text-text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-text-muted">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {Math.round(session.duration / 60)}m
              </span>
              <span>Focus: {session.focusLevel}%</span>
              <span>{session.pomodoroCycles} cycles</span>
            </div>
          </div>

          <div className="text-right text-xs text-text-muted">
            <div>{format(new Date(session.startTime), 'MMM d')}</div>
            <div>{formatDistanceToNow(new Date(session.startTime), { addSuffix: true })}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}