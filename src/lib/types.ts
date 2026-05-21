export interface StudySession {
  id: string;
  subject: string;
  startTime: string;
  endTime: string | null;
  duration: number;
  focusLevel: number;
  pomodoroCycles: number;
  completed: boolean;
  notes: string;
  tags: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
  progress: number;
  target: number;
  category: 'streak' | 'focus' | 'volume' | 'mastery';
}

export interface Insight {
  id: string;
  type: 'peak_hours' | 'improvement' | 'suggestion' | 'warning';
  title: string;
  description: string;
  confidence: number;
  generatedAt: string;
  relatedSubjects: string[];
}

export interface DailyStats {
  date: string;
  totalMinutes: number;
  focusScore: number;
  sessions: number;
  subjects: Record<string, number>;
}

export interface SubjectMastery {
  subject: string;
  totalHours: number;
  streak: number;
  focusAvg: number;
  trend: 'up' | 'down' | 'stable';
}

export type PomodoroState = 'idle' | 'focus' | 'shortBreak' | 'longBreak';

export interface PomodoroConfig {
  focusDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsBeforeLongBreak: number;
}