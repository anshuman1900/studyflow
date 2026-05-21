'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStudyStore } from '@/store/useStudyStore';
import { Play, Pause, Square, SkipForward, Maximize2, Minimize2, GripVertical, ExternalLink } from 'lucide-react';

export default function FloatingTimer() {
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

  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 80 });
  const dragStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const popupRef = useRef<Window | null>(null);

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

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: position.x,
      startY: position.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPosition({
        x: Math.max(0, Math.min(window.innerWidth - (isExpanded ? 280 : 180), dragStartRef.current.startX + dx)),
        y: Math.max(0, Math.min(window.innerHeight - (isExpanded ? 200 : 70), dragStartRef.current.startY + dy)),
      });
    };

    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isExpanded]);

  const openPopOut = () => {
    if (popupRef.current && !popupRef.current.closed) {
      popupRef.current.focus();
      return;
    }
    const popup = window.open(
      '/timer',
      'studyflow-timer',
      'width=360,height=480,top=100,right=100,menubar=no,toolbar=no,location=no,status=no,resizable=yes,always-on-top=yes'
    );
    popupRef.current = popup;
  };

  if (!activeSession) return null;

  const stateColor = pomodoroState === 'focus' ? '#6366f1' : pomodoroState === 'shortBreak' ? '#34d399' : '#fbbf24';
  const stateLabel = pomodoroState === 'focus' ? 'Focus' : pomodoroState === 'shortBreak' ? 'Short Break' : 'Long Break';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y,
          zIndex: 100,
          cursor: isDragging ? 'grabbing' : 'default',
          userSelect: isDragging ? 'none' : 'auto',
        }}
        className="glass-strong rounded-2xl shadow-2xl"
      >
        <div
          onMouseDown={handleMouseDown}
          className="flex items-center gap-2 px-3 py-2 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4 text-text-muted" />
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stateColor }} />
          <span className="text-xs font-medium text-text-secondary capitalize">{stateLabel}</span>
          <div className="flex-1" />
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={openPopOut}
            className="text-text-muted hover:text-accent-primary transition-colors mr-1"
            title="Pop out timer"
          >
            <ExternalLink className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-text-muted hover:text-text-primary transition-colors"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </motion.button>
        </div>

        <div className="px-4 pb-3">
          <div className="text-center mb-2">
            <span className="text-3xl font-mono font-bold" style={{ color: stateColor }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mb-2">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: stateColor, width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="text-center mb-3">
                  <span className="text-xs text-text-muted">
                    Cycle {currentCycle + 1}/{pomodoroConfig.sessionsBeforeLongBreak}
                  </span>
                  {activeSession && (
                    <p className="text-xs text-text-muted mt-1 truncate">
                      {activeSession.subject}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2">
                  {pomodoroState === 'focus' ? (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={pauseSession}
                      className="w-9 h-9 rounded-xl bg-accent-warning/20 text-accent-warning flex items-center justify-center"
                    >
                      <Pause className="w-4 h-4" />
                    </motion.button>
                  ) : pomodoroState === 'idle' ? (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={resumeSession}
                      className="w-9 h-9 rounded-xl bg-accent-success/20 text-accent-success flex items-center justify-center"
                    >
                      <Play className="w-4 h-4" />
                    </motion.button>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setPomodoroState('focus')}
                      className="w-9 h-9 rounded-xl bg-accent-primary/20 text-accent-primary flex items-center justify-center"
                    >
                      <SkipForward className="w-4 h-4" />
                    </motion.button>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={endSession}
                    className="w-9 h-9 rounded-xl bg-accent-danger/20 text-accent-danger flex items-center justify-center"
                  >
                    <Square className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
