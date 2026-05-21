import { NextRequest, NextResponse } from 'next/server';

const sessions: Record<string, unknown>[] = [];

export async function GET() {
  return NextResponse.json(sessions);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const session = {
    id: crypto.randomUUID(),
    ...body,
    createdAt: new Date().toISOString(),
  };
  sessions.push(session);
  return NextResponse.json(session, { status: 201 });
}