'use client';

import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TopBarProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function TopBar({ title, subtitle, action }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#27272A] bg-[#09090B]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-6">
        <div>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          {subtitle && (
            <p className="text-sm text-[#A1A1AA]">{subtitle}</p>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {action}
          <Button className="gradient-violet hover:opacity-90 text-white border-0 gap-2">
            <Phone className="w-4 h-4" />
            Make a Call
          </Button>
        </div>
      </div>
    </header>
  );
}
