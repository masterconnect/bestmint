import { NextRequest, NextResponse } from 'next/server';
import { runIngestionSync } from '@/lib/ingestion/pipeline';

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return true;

  const authHeader = req.headers.get('authorization')?.trim();
  if (authHeader === `Bearer ${secret}`) return true;

  const cronHeader = req.headers.get('x-cron-secret')?.trim();
  if (cronHeader === secret) return true;

  const querySecret = req.nextUrl.searchParams.get('secret')?.trim();
  if (querySecret === secret) return true;

  return false;
}

async function handleSync(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: 'Unauthorized: invalid or missing CRON_SECRET' },
      { status: 401 }
    );
  }

  try {
    const summary = await runIngestionSync();
    return NextResponse.json(summary, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: 'Ingestion sync failed',
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return handleSync(req);
}

export async function POST(req: NextRequest) {
  return handleSync(req);
}
