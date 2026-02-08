'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Bot, 
  Phone, 
  Settings, 
  LogOut,
  ChevronDown,
  Sparkles,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/agents', label: 'Agents', icon: Bot },
  { href: '/dashboard/calls', label: 'Calls', icon: Phone },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { currentBusiness, businesses, setCurrentBusiness } = useBusiness();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-[#09090B] border-r border-[#27272A] flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-[#27272A]">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-violet flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-semibold text-white">Altiora AI</span>
        </Link>
      </div>

      {/* Business Selector */}
      {businesses.length > 0 && (
        <div className="p-4 border-b border-[#27272A]">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                className="w-full justify-between text-left h-auto py-3 px-4 bg-[#18181B] hover:bg-[#27272A] border border-[#27272A]"
              >
                <div className="truncate">
                  <p className="text-xs text-[#A1A1AA] mb-1">Current Business</p>
                  <p className="text-sm font-medium text-white truncate">
                    {currentBusiness?.name || 'Select Business'}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-[#A1A1AA] shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-[#18181B] border-[#27272A]">
              {businesses.map((business) => (
                <DropdownMenuItem 
                  key={business.id}
                  onClick={() => setCurrentBusiness(business)}
                  className="cursor-pointer hover:bg-[#27272A]"
                >
                  {business.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group',
                active
                  ? 'bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/20'
                  : 'text-[#A1A1AA] hover:text-white hover:bg-[#18181B]'
              )}
            >
              <Icon className={cn(
                'w-5 h-5 transition-all duration-200',
                active ? 'text-[#8B5CF6]' : 'group-hover:text-white'
              )} />
              <span className="font-medium">{item.label}</span>
              {active && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
              )}
            </Link>
          );
        })}

        {/* Super Admin Link */}
        {user?.profile?.role === 'super_admin' && (
          <Link
            href="/admin"
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group mt-4 border',
              pathname === '/admin'
                ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20'
                : 'text-[#F59E0B]/80 hover:text-[#F59E0B] hover:bg-[#F59E0B]/10 border-transparent'
            )}
          >
            <Shield className="w-5 h-5" />
            <span className="font-medium">Super Admin</span>
            {pathname === '/admin' && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
            )}
          </Link>
        )}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-[#27272A]">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#18181B]">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-[#8B5CF6] text-white text-sm font-medium">
              {(user?.profile?.full_name || user?.user_metadata?.full_name || user?.email)?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.profile?.full_name || user?.user_metadata?.full_name || 'User'}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              {user?.profile?.role && (
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  user.profile.role === 'super_admin' 
                    ? 'bg-[#F59E0B]/20 text-[#F59E0B]' 
                    : user.profile.role === 'business_admin'
                    ? 'bg-[#8B5CF6]/20 text-[#8B5CF6]'
                    : 'bg-[#3B82F6]/20 text-[#3B82F6]'
                }`}>
                  {user.profile.role === 'super_admin' ? 'Super Admin' : 
                   user.profile.role === 'business_admin' ? 'Admin' : 'User'}
                </span>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={signOut}
            className="shrink-0 text-[#A1A1AA] hover:text-white hover:bg-[#27272A]"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
