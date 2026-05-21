'use client';

import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { Bell, Search, Zap } from 'lucide-react';

export default function Header() {
  const { activeSession, elapsedSeconds, pomodoroState } = useStudyStore();
  const streak = useStudyStore((s) => s.getStreakData());

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className="h-16 flex items-center justify-between px-8"
    >
      <div className="flex items-center gap-4">
        <motion.h1
          className="text-xl font-bold gradient-text"
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          StudyFlow
        </motion.h1>
        {activeSession && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border-accent-primary/30"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-accent-success"
            />
            <span className="text-sm font-mono text-accent-success">
              {formatTime(elapsedSeconds)}
            </span>
            <span className="text-xs text-text-muted capitalize">{pomodoroState}</span>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full glass"
        >
          <Zap className="w-4 h-4 text-accent-warning" />
          <span className="text-sm font-semibold text-accent-warning">{streak} day streak</span>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-xl glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
        >
          <Search className="w-4 h-4" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="w-10 h-10 rounded-xl glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent-danger" />
        </motion.button>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-sm font-semibold"
        >
          U
        </motion.div>
      </div>
    </motion.header>
  );
}