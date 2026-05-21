'use client';

import { useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { Play, Pause, Square, SkipForward, Sparkles } from 'lucide-react';

export default function TimerPage() {
  const {
    activeSession,
    elapsedSeconds,
    pomodoroState,
    pomodoroConfig,
    currentCycle,
    tick,
    pauseSession,
    resumeSession,
    endSession,
    setPomodoroState,
  } = useStudyStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (pomodoroState === 'focus' && activeSession) {
      intervalRef.current = setInterval(tick, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [pomodoroState, activeSession, tick]);

  const getCurrentDuration = useCallback(() => {
    switch (pomodoroState) {
      case 'focus': return pomodoroConfig.focusDuration * 60;
      case 'shortBreak': return pomodoroConfig.shortBreakDuration * 60;
      case 'longBreak': return pomodoroConfig.longBreakDuration * 60;
      default: return pomodoroConfig.focusDuration * 60;
    }
  }, [pomodoroState, pomodoroConfig]);

  const totalDuration = getCurrentDuration();
  const remaining = Math.max(0, totalDuration - elapsedSeconds);
  const progress = totalDuration > 0 ? (elapsedSeconds / totalDuration) * 100 : 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const stateColor = pomodoroState === 'focus' ? '#6366f1' : pomodoroState === 'shortBreak' ? '#34d399' : '#fbbf24';
  const stateLabel = pomodoroState === 'focus' ? 'Focus Time' : pomodoroState === 'shortBreak' ? 'Short Break' : 'Long Break';

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center p-4" style={{ background: 'var(--color-surface-dark)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-strong rounded-3xl p-8 w-full max-w-sm text-center"
      >
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-semibold gradient-text">StudyFlow Timer</span>
        </div>

        {activeSession && (
          <p className="text-xs text-text-muted mb-4 truncate">{activeSession.subject}</p>
        )}

        <div className="relative w-48 h-48 mx-auto mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
              fill="none"
            />
            <motion.circle
              cx="100"
              cy="100"
              r={radius}
              stroke={stateColor}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-bold" style={{ color: stateColor }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs text-text-muted mt-1 capitalize">{stateLabel}</span>
          </div>
        </div>

        <div className="text-xs text-text-muted mb-6">
          Cycle {currentCycle + 1} of {pomodoroConfig.sessionsBeforeLongBreak}
        </div>

        <div className="flex items-center justify-center gap-3">
          {pomodoroState === 'focus' ? (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={pauseSession}
              className="w-14 h-14 rounded-2xl bg-accent-warning/20 text-accent-warning flex items-center justify-center hover:bg-accent-warning/30 transition-colors"
            >
              <Pause className="w-6 h-6" />
            </motion.button>
          ) : pomodoroState === 'idle' ? (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={resumeSession}
              className="w-14 h-14 rounded-2xl bg-accent-success/20 text-accent-success flex items-center justify-center hover:bg-accent-success/30 transition-colors"
            >
              <Play className="w-6 h-6" />
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setPomodoroState('focus')}
              className="w-14 h-14 rounded-2xl bg-accent-primary/20 text-accent-primary flex items-center justify-center hover:bg-accent-primary/30 transition-colors"
            >
              <SkipForward className="w-6 h-6" />
            </motion.button>
          )}

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={endSession}
            className="w-14 h-14 rounded-2xl bg-accent-danger/20 text-accent-danger flex items-center justify-center hover:bg-accent-danger/30 transition-colors"
          >
            <Square className="w-6 h-6" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
