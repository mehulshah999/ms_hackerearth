'use client';

import { useSession, useUser } from '@descope/nextjs-sdk/client';
import { SignUpOrInFlow } from '@descope/react-sdk';
import ConnectGoogle from '@/components/ConnectGoogle';
import SchedulerForm from '@/components/SchedulerForm';

export default function Home() {
  const { isAuthenticated, isSessionLoading } = useSession();
  const { user, isUserLoading } = useUser();

  if (isSessionLoading || isUserLoading) {
    return <p>Loading…</p>;
  }

  if (!isAuthenticated) {
    return (
      <div>
        <h1 style={{ fontSize: 28, marginBottom: 12 }}>Mental Health Scheduler</h1>
        <p style={{ opacity: 0.8, marginBottom: 24 }}>Sign in to get started</p>
        <SignUpOrInFlow onSuccess={() => {}} onError={(e) => console.error(e)} />
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>Welcome{user?.name ? `, ${user.name}` : ''} 👋</h1>
      <p style={{ opacity: 0.8, marginBottom: 24 }}>Connect your Google Calendar and schedule focus breaks.</p>
      <ConnectGoogle />
      <div style={{ height: 16 }} />
      <SchedulerForm />
    </div>
  );
}
