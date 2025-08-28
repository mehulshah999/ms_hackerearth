'use client';
import { useState } from 'react';
import { useUser } from '@descope/nextjs-sdk/client';
import { addDays, formatISO } from 'date-fns';

export default function SchedulerForm() {
  const { user } = useUser();
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [days, setDays] = useState<number>(7);
  const [times, setTimes] = useState<string>('11:00,16:00'); // comma-separated
  const [duration, setDuration] = useState<number>(30);
  const [focus, setFocus] = useState<boolean>(true);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function schedule() {
    if (!user?.userId) return;
    setLoading(true);
    setStatus(null);
    try {
      const body = {
        userId: user.userId,
        startDate,
        days,
        times: times.split(',').map((t) => t.trim()),
        duration,
        focus,
      };
      const resp = await fetch('/app/api/schedule', { method: 'POST' as any });
      // Next.js App Router expects /api/... route; using absolute path below:
    } catch {}

    try {
      const resp = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(text || 'Failed to schedule');
      }
      const data = await resp.json();
      setStatus(`Scheduled ${data.created} events ✅`);
    } catch (e: any) {
      console.error(e);
      setStatus(e.message || 'Failed to schedule');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 12 }}>
      <h2 style={{ fontSize: 20, marginBottom: 8 }}>2) Schedule wellness breaks</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        <label>
          Start Date:&nbsp;
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label>
          Number of days:&nbsp;
          <input type="number" min={1} max={60} value={days} onChange={(e) => setDays(parseInt(e.target.value || '1', 10))} />
        </label>
        <label>
          Times (HH:mm, comma-separated):&nbsp;
          <input type="text" value={times} onChange={(e) => setTimes(e.target.value)} placeholder="11:00,16:00" />
        </label>
        <label>
          Duration (minutes):&nbsp;
          <input type="number" min={10} max={180} value={duration} onChange={(e) => setDuration(parseInt(e.target.value || '30', 10))} />
        </label>
        <label>
          Use Focus Time (auto-decline):&nbsp;
          <input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} />
        </label>
        <button
          onClick={schedule}
          disabled={loading}
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            border: '1px solid #111',
            background: '#111',
            color: '#fff',
            cursor: 'pointer',
            width: 'fit-content'
          }}
        >
          {loading ? 'Scheduling…' : 'Schedule my breaks'}
        </button>
        {status && <p>{status}</p>}
      </div>
    </div>
  );
}
