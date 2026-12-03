"use client";

import { usePathname } from 'next/navigation';
import { SplashCursor } from '@/components/ui/splash-cursor';

const backgroundColor = { r: 0, g: 0, b: 0 };

export default function SiteCursor() {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return null;

  return <SplashCursor BACK_COLOR={backgroundColor} />;
}
