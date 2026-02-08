'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  PhoneIncoming, 
  PhoneOutgoing, 
  Search,
  Filter,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient, Call, Pagination } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function CallsPage() {
  const { session } = useAuth();
  const { currentBusiness } = useBusiness();
  const [calls, setCalls] = useState<Call[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [direction, setDirection] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(1);

  const fetchCalls = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    
    setLoading(true);
    try {
      const params: Record<string, string> = { page: page.toString(), limit: '20' };
      if (direction) params.direction = direction;
      if (status) params.status = status;

      const response = await apiClient.getCalls(session.access_token, currentBusiness.id, params);
      setCalls(response.data);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Failed to fetch calls:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalls();
  }, [session?.access_token, currentBusiness?.id, page, direction, status]);

  const formatDuration = (secs?: number) => {
    if (!secs) return '-';
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCost = (cost?: number) => {
    if (!cost) return '-';
    return `$${cost.toFixed(3)}`;
  };

  return (
    <div className="min-h-screen">
      <TopBar 
        title="Calls" 
        subtitle={`${pagination?.total || 0} total calls`}
      />
      
      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#A1A1AA]" />
            <span className="text-sm text-[#A1A1AA]">Filters:</span>
          </div>
          
          <Select value={direction} onValueChange={(v) => { setDirection(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-[140px] bg-[#18181B] border-[#27272A] text-white">
              <SelectValue placeholder="Direction" />
            </SelectTrigger>
            <SelectContent className="bg-[#18181B] border-[#27272A]">
              <SelectItem value="all">All Directions</SelectItem>
              <SelectItem value="inbound">Inbound</SelectItem>
              <SelectItem value="outbound">Outbound</SelectItem>
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={(v) => { setStatus(v === 'all' ? '' : v); setPage(1); }}>
            <SelectTrigger className="w-[140px] bg-[#18181B] border-[#27272A] text-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-[#18181B] border-[#27272A]">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="no_answer">No Answer</SelectItem>
            </SelectContent>
          </Select>

          {(direction || status) && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => { setDirection(''); setStatus(''); setPage(1); }}
              className="text-[#8B5CF6] hover:text-[#A78BFA]"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Calls Table */}
        <div className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
          {loading ? (
            <div className="p-12 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : calls.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-[#A1A1AA]">No calls found</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow className="border-[#27272A] hover:bg-transparent">
                    <TableHead className="text-[#A1A1AA]">Direction</TableHead>
                    <TableHead className="text-[#A1A1AA]">From</TableHead>
                    <TableHead className="text-[#A1A1AA]">To</TableHead>
                    <TableHead className="text-[#A1A1AA]">Agent</TableHead>
                    <TableHead className="text-[#A1A1AA]">Duration</TableHead>
                    <TableHead className="text-[#A1A1AA]">Status</TableHead>
                    <TableHead className="text-[#A1A1AA]">Cost</TableHead>
                    <TableHead className="text-[#A1A1AA]">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calls.map((call) => (
                    <TableRow 
                      key={call.id} 
                      className="border-[#27272A] hover:bg-[#27272A]/50 cursor-pointer"
                      onClick={() => window.location.href = `/dashboard/calls/${call.id}`}
                    >
                      <TableCell>
                        {call.direction === 'inbound' ? (
                          <div className="flex items-center gap-2 text-[#10B981]">
                            <PhoneIncoming className="w-4 h-4" />
                            <span className="text-sm">Inbound</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-[#3B82F6]">
                            <PhoneOutgoing className="w-4 h-4" />
                            <span className="text-sm">Outbound</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-white font-medium">{call.from_number}</TableCell>
                      <TableCell className="text-white">{call.to_number}</TableCell>
                      <TableCell className="text-[#A1A1AA]">{call.ai_agents?.name || '-'}</TableCell>
                      <TableCell className="text-white">{formatDuration(call.duration_secs)}</TableCell>
                      <TableCell>
                        <StatusBadge status={call.status} size="sm" />
                      </TableCell>
                      <TableCell className="text-white">{formatCost(call.cost_total)}</TableCell>
                      <TableCell className="text-[#A1A1AA]">{formatDate(call.started_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination && pagination.total_pages > 1 && (
                <div className="p-4 border-t border-[#27272A] flex items-center justify-between">
                  <p className="text-sm text-[#A1A1AA]">
                    Page {pagination.page} of {pagination.total_pages} ({pagination.total} total)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                      className="bg-[#09090B] border-[#27272A] text-white hover:bg-[#27272A]"
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === pagination.total_pages}
                      onClick={() => setPage(page + 1)}
                      className="bg-[#09090B] border-[#27272A] text-white hover:bg-[#27272A]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
