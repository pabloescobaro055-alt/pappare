import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramText } from '@/lib/notifications';
import { readLimitedBody } from '@/lib/request-body';
import { verifyRelay } from '@/lib/reservation-security';

export const runtime = 'nodejs';

export function GET() {
  return NextResponse.json({ok:false}, {
    status:403,
    headers: process.env.VERCEL === '1' ? {'X-Pappare-Cinema-Relay':'v1'} : {},
  });
}

export async function POST(request: NextRequest) {
  if (process.env.VERCEL !== '1') return NextResponse.json({ok:false}, {status:403});
  const raw = await readLimitedBody(request, 18000);
  if (raw === null) return NextResponse.json({ok:false}, {status:413});
  if (!verifyRelay(request, raw)) return NextResponse.json({ok:false}, {status:401});

  let payload: {kind?:string; text?:string};
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ok:false}, {status:400});
  }
  if (payload?.kind !== 'cinema-notification' || typeof payload.text !== 'string'
      || !payload.text.trim() || payload.text.length > 4096) {
    return NextResponse.json({ok:false}, {status:400});
  }
  try {
    if (await sendTelegramText(payload.text)) return NextResponse.json({ok:true});
  } catch {
    // Network errors may contain the bot token. Keep the notification queued on the VPS.
  }
  return NextResponse.json({ok:false}, {status:502});
}
