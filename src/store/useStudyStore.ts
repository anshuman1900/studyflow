import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StudySession, Achievement, Insight, DailyStats, PomodoroState, PomodoroConfig } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { format, subDays } from 'date-fns';

// Module-level cache (not persisted)
let _cache = {
  dailyStats: null as DailyStats[] | null,
  dailyStatsKey: '',
  subjectMastery: null as Record<string, { totalHours: number; streak: number; focusAvg: number; trend: 'up' | 'down' | 'stable' }> | null,
  subjectMasteryKey: '',
  weeklyFocus: null as { day: string; score: number }[] | null,
  weeklyFocusKey: '',
  streakData: null as number | null,
  streakDataKey: '',
};

function sessionsKey(sessions: StudySession[]): string {
  return sessions.length + ':' + (sessions.length > 0 ? sessions[sessions.length - 1].id : '');
}

interface StudyStore {
  sessions: StudySession[];
  achievements: Achievement[];
  insights: Insight[];
  pomodoroState: PomodoroState;
  pomodoroConfig: PomodoroConfig;
  activeSession: StudySession | null;
  elapsedSeconds: number;
  currentCycle: number;
  soundscape: string | null;
  soundVolume: number;
  _hydrated: boolean;

  addSession: (session: Omit<StudySession, 'id'>) => void;
  updateSession: (id: string, updates: Partial<StudySession>) => void;
  startSession: (subject: string) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  endSession: () => void;
  tick: () => void;
  setPomodoroState: (state: PomodoroState) => void;
  setPomodoroConfig: (config: Partial<PomodoroConfig>) => void;
  setSoundscape: (sound: string | null) => void;
  setSoundVolume: (volume: number) => void;
  unlockAchievement: (id: string) => void;
  updateAchievementProgress: (id: string, progress: number) => void;
  generateInsights: () => void;
  getDailyStats: (days?: number) => DailyStats[];
  getSubjectMastery: () => Record<string, { totalHours: number; streak: number; focusAvg: number; trend: 'up' | 'down' | 'stable' }>;
  getWeeklyFocus: () => { day: string; score: number }[];
  getStreakData: () => number;
  setHydrated: (v: boolean) => void;
}

const defaultAchievements: Achievement[] = [
  { id: 'first_session', title: 'First Steps', description: 'Complete your first study session', icon: '🎯', unlockedAt: null, progress: 0, target: 1, category: 'volume' },
  { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day study streak', icon: '🔥', unlockedAt: null, progress: 0, target: 3, category: 'streak' },
  { id: 'streak_7', title: 'On Fire', description: 'Maintain a 7-day study streak', icon: '💪', unlockedAt: null, progress: 0, target: 7, category: 'streak' },
  { id: 'focus_master', title: 'Laser Focus', description: 'Achieve 90%+ focus in 5 sessions', icon: '🎯', unlockedAt: null, progress: 0, target: 5, category: 'focus' },
  { id: 'pomodoro_10', title: 'Pomodoro Pro', description: 'Complete 10 Pomodoro cycles', icon: '⏱️', unlockedAt: null, progress: 0, target: 10, category: 'volume' },
  { id: 'hours_10', title: 'Dedicated', description: 'Study for 10 total hours', icon: '📚', unlockedAt: null, progress: 0, target: 600, category: 'volume' },
  { id: 'hours_50', title: 'Scholar', description: 'Study for 50 total hours', icon: '🎓', unlockedAt: null, progress: 0, target: 3000, category: 'volume' },
  { id: 'subjects_3', title: 'Explorer', description: 'Study 3 different subjects', icon: '🗺️', unlockedAt: null, progress: 0, target: 3, category: 'mastery' },
];

export const useStudyStore = create<StudyStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      achievements: defaultAchievements,
      insights: [],
      pomodoroState: 'idle',
      pomodoroConfig: {
        focusDuration: 25,
        shortBreakDuration: 5,
        longBreakDuration: 15,
        sessionsBeforeLongBreak: 4,
      },
      activeSession: null,
      elapsedSeconds: 0,
      currentCycle: 0,
      soundscape: null,
      soundVolume: 0.5,
      _hydrated: false,

      setHydrated: (v) => set({ _hydrated: v }),

      addSession: (session) => {
        const newSession: StudySession = { ...session, id: uuidv4() };
        set((s) => ({ sessions: [...s.sessions, newSession] }));
        _cache = { dailyStats: null, dailyStatsKey: '', subjectMastery: null, subjectMasteryKey: '', weeklyFocus: null, weeklyFocusKey: '', streakData: null, streakDataKey: '' };
        get().generateInsights();
      },

      updateSession: (id, updates) => {
        set((s) => ({
          sessions: s.sessions.map((ses) =>
            ses.id === id ? { ...ses, ...updates } : ses
          ),
        }));
        _cache = { dailyStats: null, dailyStatsKey: '', subjectMastery: null, subjectMasteryKey: '', weeklyFocus: null, weeklyFocusKey: '', streakData: null, streakDataKey: '' };
      },

      startSession: (subject) => {
        const session: StudySession = {
          id: uuidv4(),
          subject,
          startTime: new Date().toISOString(),
          endTime: null,
          duration: 0,
          focusLevel: 0,
          pomodoroCycles: 0,
          completed: false,
          notes: '',
          tags: [],
        };
        set({
          activeSession: session,
          elapsedSeconds: 0,
          currentCycle: 0,
          pomodoroState: 'focus',
        });
      },

      pauseSession: () => {
        set({ pomodoroState: 'idle' });
      },

      resumeSession: () => {
        set({ pomodoroState: 'focus' });
      },

      endSession: () => {
        const { activeSession, elapsedSeconds, currentCycle } = get();
        if (!activeSession) return;
        const completed: StudySession = {
          ...activeSession,
          endTime: new Date().toISOString(),
          duration: elapsedSeconds,
          pomodoroCycles: currentCycle,
          focusLevel: Math.min(100, Math.round((elapsedSeconds / (elapsedSeconds + 60)) * 100)),
          completed: true,
        };
        set((s) => ({
          sessions: [...s.sessions, completed],
          activeSession: null,
          elapsedSeconds: 0,
          currentCycle: 0,
          pomodoroState: 'idle',
        }));
        _cache = { dailyStats: null, dailyStatsKey: '', subjectMastery: null, subjectMasteryKey: '', weeklyFocus: null, weeklyFocusKey: '', streakData: null, streakDataKey: '' };

        const { sessions } = get();
        const totalMinutes = sessions.reduce((a, s) => a + s.duration, 0) / 60;
        const uniqueSubjects = new Set(sessions.map((s) => s.subject)).size;
        const highFocus = sessions.filter((s) => s.focusLevel >= 90).length;
        const totalCycles = sessions.reduce((a, s) => a + s.pomodoroCycles, 0);

        get().updateAchievementProgress('first_session', 1);
        get().updateAchievementProgress('hours_10', totalMinutes);
        get().updateAchievementProgress('hours_50', totalMinutes);
        get().updateAchievementProgress('focus_master', highFocus);
        get().updateAchievementProgress('pomodoro_10', totalCycles);
        get().updateAchievementProgress('subjects_3', uniqueSubjects);
        get().generateInsights();
      },

      tick: () => {
        const { pomodoroState, activeSession } = get();
        if (!activeSession || pomodoroState === 'idle') return;
        set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 }));
      },

      setPomodoroState: (state) => set({ pomodoroState: state }),
      setPomodoroConfig: (config) =>
        set((s) => ({ pomodoroConfig: { ...s.pomodoroConfig, ...config } })),

      setSoundscape: (sound) => set({ soundscape: sound }),
      setSoundVolume: (volume) => set({ soundVolume: volume }),

      unlockAchievement: (id) => {
        set((s) => ({
          achievements: s.achievements.map((a) =>
            a.id === id && !a.unlockedAt
              ? { ...a, unlockedAt: new Date().toISOString(), progress: a.target }
              : a
          ),
        }));
      },

      updateAchievementProgress: (id, progress) => {
        set((s) => ({
          achievements: s.achievements.map((a) => {
            if (a.id !== id) return a;
            const newProgress = Math.min(a.target, progress);
            if (newProgress >= a.target && !a.unlockedAt) {
              return { ...a, progress: newProgress, unlockedAt: new Date().toISOString() };
            }
            return { ...a, progress: newProgress };
          }),
        }));
      },

      generateInsights: () => {
        const { sessions } = get();
        if (sessions.length < 2) return;

        const insights: Insight[] = [];
        const subjectHours: Record<string, number> = {};
        const hourCounts: Record<number, number> = {};

        sessions.forEach((s) => {
          subjectHours[s.subject] = (subjectHours[s.subject] || 0) + s.duration / 3600;
          const hour = new Date(s.startTime).getHours();
          hourCounts[hour] = (hourCounts[hour] || 0) + s.duration;
        });

        const peakHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
        if (peakHour) {
          insights.push({
            id: uuidv4(),
            type: 'peak_hours',
            title: 'Peak Productivity',
            description: `Your most productive hour is ${peakHour[0]}:00. Schedule important sessions during this window for maximum efficiency.`,
            confidence: 0.85,
            generatedAt: new Date().toISOString(),
            relatedSubjects: Object.keys(subjectHours),
          });
        }

        const weakestSubject = Object.entries(subjectHours).sort((a, b) => a[1] - b[1])[0];
        if (weakestSubject && Object.keys(subjectHours).length > 1) {
          insights.push({
            id: uuidv4(),
            type: 'improvement',
            title: 'Focus Area',
            description: `${weakestSubject[0]} has the least study time (${weakestSubject[1].toFixed(1)}h). Consider allocating more sessions to this subject.`,
            confidence: 0.78,
            generatedAt: new Date().toISOString(),
            relatedSubjects: [weakestSubject[0]],
          });
        }

        const recentSessions = sessions.slice(-5);
        const avgFocus = recentSessions.reduce((a, s) => a + s.focusLevel, 0) / recentSessions.length;
        if (avgFocus < 70) {
          insights.push({
            id: uuidv4(),
            type: 'suggestion',
            title: 'Focus Tip',
            description: 'Your recent focus levels are below optimal. Try shorter Pomodoro intervals (15-20 min) and eliminate distractions.',
            confidence: 0.72,
            generatedAt: new Date().toISOString(),
            relatedSubjects: Object.keys(subjectHours),
          });
        }

        set({ insights: insights.slice(0, 5) });
      },

      getDailyStats: (days = 7) => {
        const { sessions } = get();
        const key = sessionsKey(sessions) + ':' + days;
        if (_cache.dailyStats && _cache.dailyStatsKey === key) {
          return _cache.dailyStats;
        }

        const stats: DailyStats[] = [];
        for (let i = days - 1; i >= 0; i--) {
          const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
          const daySessions = sessions.filter(
            (s) => format(new Date(s.startTime), 'yyyy-MM-dd') === date
          );
          const subjects: Record<string, number> = {};
          daySessions.forEach((s) => {
            subjects[s.subject] = (subjects[s.subject] || 0) + s.duration / 60;
          });
          stats.push({
            date,
            totalMinutes: daySessions.reduce((a, s) => a + s.duration / 60, 0),
            focusScore: daySessions.length
              ? Math.round(daySessions.reduce((a, s) => a + s.focusLevel, 0) / daySessions.length)
              : 0,
            sessions: daySessions.length,
            subjects,
          });
        }
        _cache.dailyStats = stats;
        _cache.dailyStatsKey = key;
        return stats;
      },

      getSubjectMastery: () => {
        const { sessions } = get();
        const key = sessionsKey(sessions);
        if (_cache.subjectMastery && _cache.subjectMasteryKey === key) {
          return _cache.subjectMastery;
        }

        const mastery: Record<string, { totalHours: number; streak: number; focusAvg: number; trend: 'up' | 'down' | 'stable' }> = {};
        sessions.forEach((s) => {
          if (!mastery[s.subject]) {
            mastery[s.subject] = { totalHours: 0, streak: 0, focusAvg: 0, trend: 'stable' };
          }
          mastery[s.subject].totalHours += s.duration / 3600;
        });
        Object.keys(mastery).forEach((subj) => {
          const subjSessions = sessions.filter((s) => s.subject === subj);
          mastery[subj].focusAvg = Math.round(
            subjSessions.reduce((a, s) => a + s.focusLevel, 0) / subjSessions.length
          );
          const recent = subjSessions.slice(-3);
          const older = subjSessions.slice(-6, -3);
          const recentAvg = recent.length ? recent.reduce((a, s) => a + s.focusLevel, 0) / recent.length : 0;
          const olderAvg = older.length ? older.reduce((a, s) => a + s.focusLevel, 0) / older.length : 0;
          mastery[subj].trend = recentAvg > olderAvg + 5 ? 'up' : recentAvg < olderAvg - 5 ? 'down' : 'stable';
        });
        _cache.subjectMastery = mastery;
        _cache.subjectMasteryKey = key;
        return mastery;
      },

      getWeeklyFocus: () => {
        const stats = get().getDailyStats(7);
        const key = sessionsKey(get().sessions);
        if (_cache.weeklyFocus && _cache.weeklyFocusKey === key) {
          return _cache.weeklyFocus;
        }
        const weeklyFocusData = stats.map((s) => ({
          day: format(new Date(s.date), 'EEE'),
          score: s.focusScore,
        }));
        _cache.weeklyFocus = weeklyFocusData;
        _cache.weeklyFocusKey = key;
        return weeklyFocusData;
      },

      getStreakData: () => {
        const { sessions } = get();
        const key = sessionsKey(sessions);
        if (_cache.streakData !== null && _cache.streakDataKey === key) {
          return _cache.streakData;
        }

        const dates = new Set(
          sessions.map((s) => format(new Date(s.startTime), 'yyyy-MM-dd'))
        );
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = format(subDays(today, i), 'yyyy-MM-dd');
          if (dates.has(d)) streak++;
          else break;
        }
        _cache.streakData = streak;
        _cache.streakDataKey = key;
        return streak;
      },
    }),
    {
      name: 'studyflow-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
