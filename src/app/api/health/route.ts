import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'ogforge',
    timestamp: new Date().toISOString(),
  });
}
