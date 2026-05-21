'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/AppShell';
import { useStudyStore } from '@/store/useStudyStore';
import { Clock, Coffee, Flame, RotateCcw, Save } from 'lucide-react';

export default function SettingsPage() {
  const { pomodoroConfig, setPomodoroConfig } = useStudyStore();
  const [config, setConfig] = useState({ ...pomodoroConfig });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setPomodoroConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    const defaults = {
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      sessionsBeforeLongBreak: 4,
    };
    setConfig(defaults);
    setPomodoroConfig(defaults);
  };

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 max-w-2xl"
      >
        <div>
          <h2 className="text-2xl font-bold gradient-text">Settings</h2>
          <p className="text-text-muted text-sm mt-1">Customize your study experience</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 space-y-6"
        >
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pomodoro Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-text-secondary flex items-center gap-2">
                <Flame className="w-4 h-4 text-accent-primary" />
                Focus Duration (min)
              </label>
              <input
                type="number"
                value={config.focusDuration}
                onChange={(e) => setConfig({ ...config, focusDuration: Number(e.target.value) })}
                min={1}
                max={120}
                className="w-full px-4 py-2.5 rounded-xl glass bg-transparent text-text-primary outline-none focus:border-accent-primary/50 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-text-secondary flex items-center gap-2">
                <Coffee className="w-4 h-4 text-accent-success" />
                Short Break (min)
              </label>
              <input
                type="number"
                value={config.shortBreakDuration}
                onChange={(e) => setConfig({ ...config, shortBreakDuration: Number(e.target.value) })}
                min={1}
                max={30}
                className="w-full px-4 py-2.5 rounded-xl glass bg-transparent text-text-primary outline-none focus:border-accent-primary/50 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-text-secondary flex items-center gap-2">
                <Coffee className="w-4 h-4 text-accent-warning" />
                Long Break (min)
              </label>
              <input
                type="number"
                value={config.longBreakDuration}
                onChange={(e) => setConfig({ ...config, longBreakDuration: Number(e.target.value) })}
                min={1}
                max={60}
                className="w-full px-4 py-2.5 rounded-xl glass bg-transparent text-text-primary outline-none focus:border-accent-primary/50 transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-text-secondary flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-accent-secondary" />
                Sessions Before Long Break
              </label>
              <input
                type="number"
                value={config.sessionsBeforeLongBreak}
                onChange={(e) => setConfig({ ...config, sessionsBeforeLongBreak: Number(e.target.value) })}
                min={1}
                max={10}
                className="w-full px-4 py-2.5 rounded-xl glass bg-transparent text-text-primary outline-none focus:border-accent-primary/50 transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent-primary to-accent-secondary text-white font-semibold glow transition-all"
            >
              <Save className="w-4 h-4" />
              {saved ? 'Saved!' : 'Save Changes'}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleReset}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass text-text-muted hover:text-text-primary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AppShell>
  );
}
