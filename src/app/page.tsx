'use client';

import AppShell from '@/components/AppShell';
import PomodoroTimer from '@/components/PomodoroTimer';
import StatsCards from '@/components/StatsCards';
import SessionHistory from '@/components/SessionHistory';
import WeeklyFocusChart from '@/components/WeeklyFocusChart';
import SubjectBreakdown from '@/components/SubjectBreakdown';

export default function Home() {
  return (
    <AppShell>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <PomodoroTimer />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <StatsCards />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <WeeklyFocusChart />
            <SubjectBreakdown />
          </div>
        </div>
      </div>
      <div className="mt-6">
        <SessionHistory />
      </div>
    </AppShell>
  );
}