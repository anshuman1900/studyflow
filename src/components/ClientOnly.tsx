'use client';

import { useSyncExternalStore } from 'react';

function subscribe() {
  return () => {};
}

export default function ClientOnly({ children }: { children: React.ReactNode }) {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (!isClient) return <div className="h-64" />;
  return <>{children}</>;
}