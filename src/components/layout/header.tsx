'use client';

import { useTheme } from 'next-themes';
import { usePathname } from 'next/navigation';
import { Moon, Sun, Settings } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useSettingsContext } from '@/providers/settings-provider';

export function Header() {
  const { theme, setTheme } = useTheme();
  const { connectionStatus } = useSettingsContext();
  const pathname = usePathname();

  const getTitle = () => {
    if (pathname === '/settings') return 'Settings';
    if (pathname === '/hub') return 'Exam Hub';
    if (pathname.includes('/quiz')) return 'Quick Quiz';
    if (pathname.includes('/simulation')) return 'Exam Simulation';
    if (pathname.includes('/gotcha')) return 'Gotcha Drill';
    if (pathname.includes('/study-path')) return 'Study Path';
    if (pathname.includes('/paste')) return 'Paste & Analyze';
    if (pathname.includes('/deep-dive')) return 'Deep Dive';
    if (pathname.includes('/progress')) return 'Progress';
    if (pathname === '/questions') return 'Question Bank';
    if (pathname.includes('/exam/')) return 'Exam Dashboard';
    return 'MS Cert Exam Prep';
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Link href="/hub" className="text-lg font-semibold tracking-tight">
            CertPrep
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm text-muted-foreground">{getTitle()}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                connectionStatus === 'connected'
                  ? 'bg-green-500'
                  : connectionStatus === 'failed'
                  ? 'bg-red-500'
                  : 'bg-yellow-500'
              }`}
            />
            {connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'failed' ? 'Disconnected' : 'Not configured'}
          </div>
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
