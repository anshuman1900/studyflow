import { NextResponse } from 'next/server';

export async function GET() {
  const insights = [
    {
      id: '1',
      type: 'peak_hours',
      title: 'Peak Productivity Window',
      description: 'Based on your session data, you perform best between 9 AM and 11 AM. Schedule your most challenging subjects during this window.',
      confidence: 0.87,
      generatedAt: new Date().toISOString(),
      relatedSubjects: ['Mathematics', 'Physics'],
    },
    {
      id: '2',
      type: 'improvement',
      title: 'Focus Improvement Detected',
      description: 'Your focus scores have improved by 15% over the last week. The Pomodoro technique appears to be working well for you.',
      confidence: 0.82,
      generatedAt: new Date().toISOString(),
      relatedSubjects: ['Computer Science'],
    },
    {
      id: '3',
      type: 'suggestion',
      title: 'Break Optimization',
      description: 'Consider taking a 5-minute break every 25 minutes. Your data shows focus drops significantly after 30 minutes of continuous study.',
      confidence: 0.76,
      generatedAt: new Date().toISOString(),
      relatedSubjects: ['All Subjects'],
    },
  ];

  return NextResponse.json(insights);
}