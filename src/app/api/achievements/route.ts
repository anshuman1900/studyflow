import { NextResponse } from 'next/server';

export async function GET() {
  const achievements = [
    { id: 'first_session', title: 'First Steps', description: 'Complete your first study session', icon: '🎯', unlockedAt: null, progress: 0, target: 1, category: 'volume' },
    { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day study streak', icon: '🔥', unlockedAt: null, progress: 0, target: 3, category: 'streak' },
    { id: 'streak_7', title: 'On Fire', description: 'Maintain a 7-day study streak', icon: '💪', unlockedAt: null, progress: 0, target: 7, category: 'streak' },
    { id: 'focus_master', title: 'Laser Focus', description: 'Achieve 90%+ focus in 5 sessions', icon: '🎯', unlockedAt: null, progress: 0, target: 5, category: 'focus' },
    { id: 'pomodoro_10', title: 'Pomodoro Pro', description: 'Complete 10 Pomodoro cycles', icon: '⏱️', unlockedAt: null, progress: 0, target: 10, category: 'volume' },
    { id: 'hours_10', title: 'Dedicated', description: 'Study for 10 total hours', icon: '📚', unlockedAt: null, progress: 0, target: 600, category: 'volume' },
    { id: 'hours_50', title: 'Scholar', description: 'Study for 50 total hours', icon: '🎓', unlockedAt: null, progress: 0, target: 3000, category: 'volume' },
    { id: 'subjects_3', title: 'Explorer', description: 'Study 3 different subjects', icon: '🗺️', unlockedAt: null, progress: 0, target: 3, category: 'mastery' },
  ];

  return NextResponse.json(achievements);
}