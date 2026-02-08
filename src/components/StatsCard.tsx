import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'violet' | 'blue' | 'green' | 'orange';
}

const variantStyles = {
  default: 'bg-[#18181B] border-[#27272A]',
  violet: 'bg-gradient-to-br from-[#8B5CF6]/10 to-[#8B5CF6]/5 border-[#8B5CF6]/20',
  blue: 'bg-gradient-to-br from-[#3B82F6]/10 to-[#3B82F6]/5 border-[#3B82F6]/20',
  green: 'bg-gradient-to-br from-[#10B981]/10 to-[#10B981]/5 border-[#10B981]/20',
  orange: 'bg-gradient-to-br from-[#F59E0B]/10 to-[#F59E0B]/5 border-[#F59E0B]/20',
};

const iconStyles = {
  default: 'bg-[#27272A] text-[#A1A1AA]',
  violet: 'bg-[#8B5CF6]/20 text-[#8B5CF6]',
  blue: 'bg-[#3B82F6]/20 text-[#3B82F6]',
  green: 'bg-[#10B981]/20 text-[#10B981]',
  orange: 'bg-[#F59E0B]/20 text-[#F59E0B]',
};

export function StatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend,
  variant = 'default' 
}: StatsCardProps) {
  return (
    <div className={cn(
      'rounded-xl border p-6 transition-all duration-200 hover-glow',
      variantStyles[variant]
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center',
          iconStyles[variant]
        )}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <span className={cn(
            'text-sm font-medium px-2 py-1 rounded-full',
            trend.isPositive 
              ? 'bg-[#10B981]/10 text-[#10B981]' 
              : 'bg-[#EF4444]/10 text-[#EF4444]'
          )}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <div>
        <p className="text-sm text-[#A1A1AA] mb-1">{title}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
        {subtitle && (
          <p className="text-sm text-[#52525B] mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
