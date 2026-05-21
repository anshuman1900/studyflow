'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { Play, Pause, Square, SkipForward, Brain } from 'lucide-react';

const soundscapes = [
  { id: 'rain', label: 'Rain', emoji: '🌧️' },
  { id: 'forest', label: 'Forest', emoji: '🌲' },
  { id: 'cafe', label: 'Cafe', emoji: '☕' },
  { id: 'waves', label: 'Waves', emoji: '🌊' },
  { id: 'fire', label: 'Fireplace', emoji: '🔥' },
  { id: null, label: 'None', emoji: '🔇' },
];

export default function PomodoroTimer() {
  const {
    activeSession,
    elapsedSeconds,
    pomodoroState,
    pomodoroConfig,
    currentCycle,
    soundscape,
    soundVolume,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    tick,
    setPomodoroState,
    setSoundscape,
    setSoundVolume,
  } = useStudyStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [subject, setSubject] = useState('');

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

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!subject.trim()) return;
    startSession(subject.trim());
  };

  const handleEnd = () => {
    endSession();
  };

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-strong p-8 flex flex-col items-center"
    >
      <AnimatePresence mode="wait">
        {!activeSession ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center gap-6 w-full max-w-sm"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20 flex items-center justify-center"
            >
              <Brain className="w-10 h-10 text-accent-primary" />
            </motion.div>

            <div className="text-center">
              <h3 className="text-lg font-semibold text-text-primary">Start a Session</h3>
              <p className="text-sm text-text-muted mt-1">Enter a subject and begin your focused study</p>
            </div>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="What are you studying?"
              className="w-full px-4 py-3 rounded-xl glass bg-transparent text-text-primary placeholder-text-muted outline-none focus:border-accent-primary/50 transition-colors text-center"
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
            />

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStart}
              disabled={!subject.trim()}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed glow transition-all"
            >
              Begin Focus Session
            </motion.button>

            <div className="w-full">
              <p className="text-xs text-text-muted mb-2 text-center">Ambient Soundscape</p>
              <div className="flex gap-2 justify-center flex-wrap">
                {soundscapes.map((s) => (
                  <motion.button
                    key={s.id ?? 'none'}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSoundscape(s.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                      soundscape === s.id
                        ? 'bg-accent-primary/20 text-accent-primary border border-accent-primary/30'
                        : 'glass text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {s.emoji} {s.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="active"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative">
              <svg width="280" height="280" className="-rotate-90">
                <circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="140"
                  cy="140"
                  r={radius}
                  fill="none"
                  stroke="url(#timerGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transition={{ duration: 0.3 }}
                />
                <defs>
                  <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                  key={formatTime(remaining)}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-5xl font-bold font-mono gradient-text"
                >
                  {formatTime(remaining)}
                </motion.span>
                <span className="text-sm text-text-muted mt-1 capitalize">{pomodoroState}</span>
                <span className="text-xs text-text-muted mt-0.5">
                  Cycle {currentCycle + 1} · {activeSession.subject}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              {pomodoroState === 'focus' ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={pauseSession}
                  className="w-12 h-12 rounded-full glass flex items-center justify-center text-accent-warning hover:bg-accent-warning/10 transition-colors"
                >
                  <Pause className="w-5 h-5" />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resumeSession}
                  className="w-12 h-12 rounded-full glass flex items-center justify-center text-accent-success hover:bg-accent-success/10 transition-colors"
                >
                  <Play className="w-5 h-5" />
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleEnd}
                className="w-12 h-12 rounded-full glass flex items-center justify-center text-accent-danger hover:bg-accent-danger/10 transition-colors"
              >
                <Square className="w-5 h-5" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-12 h-12 rounded-full glass flex items-center justify-center text-text-muted hover:text-text-primary transition-colors"
              >
                <SkipForward className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="flex gap-2">
              {['focus', 'shortBreak', 'longBreak'].map((mode) => (
                <motion.button
                  key={mode}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setPomodoroState(mode as 'focus' | 'shortBreak' | 'longBreak')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    pomodoroState === mode
                      ? 'bg-accent-primary/20 text-accent-primary border border-accent-primary/30'
                      : 'glass text-text-muted hover:text-text-primary'
                  }`}
                >
                  {mode === 'focus' ? 'Focus' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

