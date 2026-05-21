'use client';

import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/AppShell';
import { useStudyStore } from '@/store/useStudyStore';
import { Trophy, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';

const categoryLabels: Record<string, string> = {
  streak: 'Streaks',
  focus: 'Focus',
  volume: 'Volume',
  mastery: 'Mastery',
};

export default function AchievementsPage() {
  const achievements = useStudyStore((s) => s.achievements);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  const filtered = selectedCategory
    ? achievements.filter((a) => a.category === selectedCategory)
    : achievements;

  const unlocked = achievements.filter((a) => a.unlockedAt).length;
  const total = achievements.length;

  const handleAchievementClick = (id: string, unlocked: boolean) => {
    if (unlocked) {
      setCelebrating(id);
      setTimeout(() => setCelebrating(null), 2000);
    }
  };

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold gradient-text">Achievements</h2>
            <p className="text-text-muted text-sm mt-1">Track your progress and unlock rewards</p>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className="glass-card px-5 py-3 flex items-center gap-3"
          >
            <Trophy className="w-6 h-6 text-accent-warning" />
            <div>
              <div className="text-lg font-bold text-text-primary">{unlocked}/{total}</div>
              <div className="text-xs text-text-muted">Unlocked</div>
            </div>
          </motion.div>
        </div>

        <div className="flex gap-2 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              !selectedCategory
                ? 'bg-accent-primary/20 text-accent-primary border border-accent-primary/30'
                : 'glass text-text-muted hover:text-text-primary'
            }`}
          >
            All
          </motion.button>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedCategory(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === key
                  ? 'bg-accent-primary/20 text-accent-primary border border-accent-primary/30'
                  : 'glass text-text-muted hover:text-text-primary'
              }`}
            >
              {label}
            </motion.button>
          ))}
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((achievement, i) => {
              const isUnlocked = !!achievement.unlockedAt;
              const progressPct = Math.min(100, (achievement.progress / achievement.target) * 100);

              return (
                <motion.div
                  key={achievement.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  onClick={() => handleAchievementClick(achievement.id, isUnlocked)}
                  className={`glass-card p-5 cursor-pointer relative overflow-hidden group ${
                    isUnlocked ? 'border-accent-warning/20' : ''
                  }`}
                >
                  {isUnlocked && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute top-3 right-3"
                    >
                      <Sparkles className="w-4 h-4 text-accent-warning" />
                    </motion.div>
                  )}

                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4 transition-all ${
                    isUnlocked
                      ? 'bg-accent-warning/10'
                      : 'bg-glass-bg grayscale'
                  }`}>
                    {achievement.icon}
                  </div>

                  <h4 className={`font-semibold mb-1 ${isUnlocked ? 'text-text-primary' : 'text-text-muted'}`}>
                    {achievement.title}
                  </h4>
                  <p className="text-xs text-text-muted mb-3">{achievement.description}</p>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-text-muted">Progress</span>
                      <span className={isUnlocked ? 'text-accent-success' : 'text-text-muted'}>
                        {achievement.progress}/{achievement.target}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-glass-bg overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPct}%` }}
                        transition={{ duration: 1, delay: 0.3 + i * 0.05 }}
                        className={`h-full rounded-full ${
                          isUnlocked
                            ? 'bg-gradient-to-r from-accent-warning to-accent-success'
                            : 'bg-gradient-to-r from-accent-primary/50 to-accent-secondary/50'
                        }`}
                      />
                    </div>
                  </div>

                  {isUnlocked && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 text-xs text-accent-success"
                    >
                      Unlocked! 🎉
                    </motion.div>
                  )}

                  {!isUnlocked && (
                    <div className="mt-3 flex items-center gap-1 text-xs text-text-muted">
                      <Lock className="w-3 h-3" />
                      Locked
                    </div>
                  )}

                  <AnimatePresence>
                    {celebrating === achievement.id && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent-warning/20 to-accent-success/20 flex items-center justify-center"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 0.6 }}
                          className="text-4xl"
                        >
                          🎉
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-12 text-center"
          >
            <Trophy className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <p className="text-text-muted">No achievements in this category yet</p>
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  );
}