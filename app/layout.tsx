import './globals.css';
import { Descope } from '@descope/nextjs-sdk';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mental Health Scheduler',
  description: 'Auto-schedule wellness breaks using Descope + Google Calendar',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID || '';
  return (
    <html lang="en">
      <body>
        <Descope projectId={projectId}>
          <div style={{ maxWidth: 720, margin: '40px auto', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
            {children}
          </div>
        </Descope>
      </body>
    </html>
  );
}
