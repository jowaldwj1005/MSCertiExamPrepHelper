'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LayoutDashboard, Database, Settings, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAllExams } from '@/lib/exams/registry';

const navItems = [
  { href: '/hub', label: 'Exam Hub', icon: LayoutDashboard },
  { href: '/questions', label: 'Question Bank', icon: Database },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const exams = getAllExams();

  return (
    <aside className="hidden md:flex w-56 flex-col border-r bg-sidebar">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/hub" className="flex items-center gap-2 font-semibold">
          <GraduationCap className="h-5 w-5" />
          <span>CertPrep</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              pathname === item.href
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}

        <div className="pt-4 pb-2">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Exams
          </p>
        </div>
        {exams.map((exam) => (
          <Link
            key={exam.id}
            href={`/exam/${exam.id}`}
            className={cn(
              'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              pathname.startsWith(`/exam/${exam.id}`)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            )}
          >
            <BookOpen className="h-4 w-4" />
            {exam.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
