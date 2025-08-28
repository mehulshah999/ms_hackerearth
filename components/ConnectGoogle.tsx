'use client';
import { useCallback, useState } from 'react';
import { useDescope, useSession } from '@descope/react-sdk';

export default function ConnectGoogle() {
  const { isAuthenticated } = useSession();
  const { sdk } = useDescope();
  const [connecting, setConnecting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const onConnect = useCallback(async () => {
    if (!sdk) return;
    setConnecting(true);
    setStatus(null);
    try {
      const appId = process.env.NEXT_PUBLIC_OUTBOUND_APP_ID as string;
      const redirectURL = process.env.NEXT_PUBLIC_REDIRECT_URL as string;
      await sdk.outbound.connect(appId, {
        redirectURL,
        scopes: ['https://www.googleapis.com/auth/calendar'],
      });
      // After consent, user is redirected back to redirectURL. We just display a message here.
      setStatus('Connection flow started. Complete the Google consent and return here.');
    } catch (e: any) {
      console.error(e);
      setStatus('Failed to start connection. See console.');
    } finally {
      setConnecting(false);
    }
  }, [sdk]);

  return (
    <div style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 12 }}>
      <h2 style={{ fontSize: 20, marginBottom: 8 }}>1) Connect Google Calendar</h2>
      <p style={{ marginBottom: 12, opacity: 0.8 }}>
        Launch Descope&apos;s Outbound App connect flow to link your Google account.
      </p>
      <button
        onClick={onConnect}
        disabled={!isAuthenticated || connecting}
        style={{
          padding: '10px 14px',
          borderRadius: 10,
          border: '1px solid #111',
          background: '#111',
          color: '#fff',
          cursor: 'pointer',
        }}
      >
        {connecting ? 'Opening…' : 'Connect Google Calendar'}
      </button>
      {status && <p style={{ marginTop: 10 }}>{status}</p>}
    </div>
  );
}
