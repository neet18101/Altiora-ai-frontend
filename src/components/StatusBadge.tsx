import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface StatusBadgeProps {
  status: 'completed' | 'failed' | 'in_progress' | 'initiated' | 'ringing' | 'no_answer' | string;
  size?: 'sm' | 'md';
}

const statusConfig: Record<string, { label: string; className: string }> = {
  completed: {
    label: 'Completed',
    className: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20 hover:bg-[#10B981]/20',
  },
  failed: {
    label: 'Failed',
    className: 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20 hover:bg-[#EF4444]/20',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/20 hover:bg-[#3B82F6]/20',
  },
  initiated: {
    label: 'Initiated',
    className: 'bg-[#A1A1AA]/10 text-[#A1A1AA] border-[#A1A1AA]/20 hover:bg-[#A1A1AA]/20',
  },
  ringing: {
    label: 'Ringing',
    className: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20 hover:bg-[#F59E0B]/20',
  },
  no_answer: {
    label: 'No Answer',
    className: 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20 hover:bg-[#F59E0B]/20',
  },
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.initiated;
  
  return (
    <Badge 
      variant="outline"
      className={cn(
        'font-medium border',
        config.className,
        size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
      )}
    >
      <span className={cn(
        'w-1.5 h-1.5 rounded-full mr-2 animate-pulse',
        status === 'in_progress' ? 'bg-[#3B82F6]' : 
        status === 'completed' ? 'bg-[#10B981]' :
        status === 'failed' ? 'bg-[#EF4444]' : 'bg-[#A1A1AA]'
      )} />
      {config.label}
    </Badge>
  );
}
