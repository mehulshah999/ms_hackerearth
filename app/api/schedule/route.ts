import { NextRequest, NextResponse } from 'next/server';

const DESCOPE_OUTBOUND_APP_ID = process.env.NEXT_PUBLIC_OUTBOUND_APP_ID!;
const BASE_TIMEZONE = process.env.BASE_TIMEZONE || 'Asia/Kolkata';

type Body = {
  userId: string;
  startDate: string; // yyyy-MM-dd
  days: number;
  times: string[];   // ['11:00', '16:00']
  duration: number;  // minutes
  focus: boolean;
};

function toISOLocal(date: Date) {
  // Return ISO string without Z, keeping local timezone offset
  const pad = (n: number) => String(n).padStart(2, '0');
  const tzo = -date.getTimezoneOffset();
  const dif = tzo >= 0 ? '+' : '-';
  const pad2 = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  return date.getFullYear() + '-' +
    pad(date.getMonth()+1) + '-' +
    pad(date.getDate()) + 'T' +
    pad(date.getHours()) + ':' +
    pad(date.getMinutes()) + ':' +
    pad(date.getSeconds()) +
    dif + pad2(tzo/60) + ':' + pad2(tzo%60);
}

async function fetchOutboundToken(appId: string, userId: string) {
  const resp = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/outbound-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appId, userId }),
    cache: 'no-store',
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || 'Failed to fetch outbound token');
  }
  const data = await resp.json();
  return data?.token?.accessToken as string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as Body;
    const { userId, startDate, days, times, duration, focus } = body;
    if (!userId || !startDate || !days || !times?.length || !duration) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1) Get Google access token from Descope
    const accessToken = await fetchOutboundToken(DESCOPE_OUTBOUND_APP_ID, userId);

    // 2) Build events for the date range
    const base = new Date(`${startDate}T00:00:00`);
    const events: any[] = [];
    for (let d = 0; d < days; d++) {
      const day = new Date(base);
      day.setDate(base.getDate() + d);
      const dow = day.getDay(); // 0 Sun ... 6 Sat
      if (dow === 0 || dow === 6) continue; // weekdays only

      for (const t of times) {
        const [hh, mm] = t.split(':').map((x) => parseInt(x, 10));
        const start = new Date(day);
        start.setHours(hh, mm || 0, 0, 0);
        const end = new Date(start);
        end.setMinutes(start.getMinutes() + duration);

        const event: any = {
          summary: focus ? 'Focus time' : 'Wellness Break',
          description: 'Scheduled by Mental Health Scheduler',
          start: { dateTime: toISOLocal(start), timeZone: BASE_TIMEZONE },
          end: { dateTime: toISOLocal(end), timeZone: BASE_TIMEZONE },
        };

        if (focus) {
          event.eventType = 'focusTime';
          event.focusTimeProperties = { autoDeclineMode: 'newAndExisting' };
        }

        events.push(event);
      }
    }

    // 3) Create events via Google Calendar API
    let created = 0;
    for (const ev of events) {
      let res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=none', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(ev),
      });

      // if focusTime not supported, fall back to normal event
      if (!res.ok && ev.eventType === 'focusTime') {
        // try without focus type
        const fallback = { ...ev };
        delete fallback.eventType;
        delete fallback.focusTimeProperties;
        fallback.summary = 'Wellness Break';
        res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?sendUpdates=none', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(fallback),
        });
      }

      if (res.ok) created += 1;
    }

    return NextResponse.json({ created });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unexpected error' }, { status: 500 });
  }
}
