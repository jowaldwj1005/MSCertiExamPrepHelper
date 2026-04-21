'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { hasSettings } from '@/lib/storage/settings-store';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (hasSettings()) {
      router.replace('/hub');
    } else {
      router.replace('/settings');
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="animate-pulse text-muted-foreground">Loading...</div>
    </div>
  );
}
