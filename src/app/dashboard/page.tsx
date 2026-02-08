'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, 
  Bot, 
  Clock, 
  CreditCard, 
  PhoneIncoming, 
  PhoneOutgoing,
  ArrowRight,
  Plus,
  Sparkles,
  Activity
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient, Analytics, Call } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TestCallModal } from '@/components/modals/TestCallModal';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.4, ease: 'easeOut' }
  }
};

const tableRowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.3 }
  }
};

// Animated Stats Card Component
interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  gradient: string;
  delay?: number;
}

function AnimatedStatsCard({ title, value, subtitle, icon: Icon, gradient, delay = 0 }: StatsCardProps) {
  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ 
        y: -5, 
        boxShadow: '0 20px 40px rgba(139, 92, 246, 0.15)',
        transition: { duration: 0.2 }
      }}
      className="relative bg-[#18181B] rounded-xl border border-[#27272A] p-6 overflow-hidden group"
    >
      {/* Background gradient effect */}
      <motion.div 
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
      />
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm text-[#A1A1AA] mb-1">{title}</p>
          <motion.p 
            className="text-3xl font-bold text-white"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.2, duration: 0.5, type: 'spring' }}
          >
            {value}
          </motion.p>
          <p className="text-sm text-[#71717A] mt-1">{subtitle}</p>
        </div>
        <motion.div 
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient.replace('/5', '/20')} flex items-center justify-center`}
          whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
          transition={{ duration: 0.5 }}
        >
          <Icon className="w-6 h-6 text-white" />
        </motion.div>
      </div>
      
      {/* Animated pulse indicator */}
      <motion.div
        className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient.replace('/5', '')}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: delay + 0.3, duration: 0.8, ease: 'easeOut' }}
      />
    </motion.div>
  );
}

export default function DashboardPage() {
  const { session, user } = useAuth();
  const { currentBusiness, loading: businessLoading } = useBusiness();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentCalls, setRecentCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTestCall, setShowTestCall] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.access_token || !currentBusiness?.id) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        const [analyticsRes, callsRes] = await Promise.all([
          apiClient.getAnalytics(session.access_token, currentBusiness.id, '30d'),
          apiClient.getCalls(session.access_token, currentBusiness.id, { limit: '10' }),
        ]);
        
        setAnalytics(analyticsRes.data);
        setRecentCalls(callsRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!businessLoading) {
      fetchData();
    }
  }, [session?.access_token, currentBusiness?.id, businessLoading]);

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
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (businessLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-[#8B5CF6] border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      <TopBar 
        title={
          <motion.span
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <Activity className="w-5 h-5 text-[#8B5CF6]" />
            Dashboard
          </motion.span>
        } 
        subtitle={`Welcome back${user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}! Here's your overview for ${currentBusiness?.name || 'your business'}`} 
      />
      
      <div className="p-6 space-y-6">
        {/* Stats Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <AnimatedStatsCard
            title="Total Calls"
            value={analytics?.total_calls || 0}
            subtitle="Last 30 days"
            icon={Phone}
            gradient="from-[#8B5CF6]/5 to-[#6366F1]/5"
            delay={0}
          />
          <AnimatedStatsCard
            title="Active Agents"
            value={currentBusiness?.ai_agents?.filter(a => a.is_active).length || 0}
            subtitle={`of ${currentBusiness?.subscriptions?.[0]?.included_agents || 1} available`}
            icon={Bot}
            gradient="from-[#3B82F6]/5 to-[#0EA5E9]/5"
            delay={0.1}
          />
          <AnimatedStatsCard
            title="Total Minutes"
            value={analytics?.total_minutes?.toFixed(1) || '0'}
            subtitle={`Avg: ${formatDuration(analytics?.avg_duration_secs)}`}
            icon={Clock}
            gradient="from-[#10B981]/5 to-[#14B8A6]/5"
            delay={0.2}
          />
          <AnimatedStatsCard
            title="Current Plan"
            value={currentBusiness?.subscriptions?.[0]?.plan_name || 'Free'}
            subtitle={`${currentBusiness?.subscriptions?.[0]?.included_minutes || 50} min/month`}
            icon={CreditCard}
            gradient="from-[#F59E0B]/5 to-[#EF4444]/5"
            delay={0.3}
          />
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap gap-3"
        >
          <Link href="/dashboard/agents/new">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button className="gap-2 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25 hover:opacity-90">
                <Sparkles className="w-4 h-4" />
                Create Agent
              </Button>
            </motion.div>
          </Link>
          <Link href="/dashboard/agents">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="ghost" className="gap-2 text-[#A1A1AA] hover:text-white hover:bg-[#18181B]">
                <Bot className="w-4 h-4" />
                Manage Agents
              </Button>
            </motion.div>
          </Link>
          <Link href="/dashboard/calls">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button variant="ghost" className="gap-2 text-[#A1A1AA] hover:text-white hover:bg-[#18181B]">
                <Phone className="w-4 h-4" />
                View All Calls
              </Button>
            </motion.div>
          </Link>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={() => setShowTestCall(true)}
              className="gap-2 bg-[#10B981] hover:bg-[#059669] text-white"
            >
              <Phone className="w-4 h-4" />
              Make Test Call
            </Button>
          </motion.div>
        </motion.div>

        {/* Recent Calls Table */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden"
        >
          <div className="p-6 border-b border-[#27272A] flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-[#22C55E]"
                />
                Recent Calls
              </h2>
              <p className="text-sm text-[#A1A1AA]">Latest 10 calls across your agents</p>
            </div>
            <Link href="/dashboard/calls">
              <motion.div whileHover={{ x: 5 }}>
                <Button variant="ghost" size="sm" className="gap-2 text-[#8B5CF6] hover:text-[#A78BFA] hover:bg-[#8B5CF6]/10">
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </motion.div>
            </Link>
          </div>
          
          <AnimatePresence mode="wait">
            {recentCalls.length === 0 ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="p-12 text-center"
              >
                <motion.div
                  animate={{ 
                    y: [0, -10, 0],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Phone className="w-12 h-12 text-[#8B5CF6] mx-auto mb-4" />
                </motion.div>
                <h3 className="text-lg font-medium text-white mb-2">No calls yet</h3>
                <p className="text-[#A1A1AA] mb-4">
                  Create an agent and start making calls to see them here
                </p>
                <Link href="/dashboard/agents/new">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Create Your First Agent
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="table"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#27272A] hover:bg-transparent">
                      <TableHead className="text-[#A1A1AA]">Direction</TableHead>
                      <TableHead className="text-[#A1A1AA]">From</TableHead>
                      <TableHead className="text-[#A1A1AA]">To</TableHead>
                      <TableHead className="text-[#A1A1AA]">Agent</TableHead>
                      <TableHead className="text-[#A1A1AA]">Duration</TableHead>
                      <TableHead className="text-[#A1A1AA]">Status</TableHead>
                      <TableHead className="text-[#A1A1AA]">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentCalls.map((call, index) => (
                      <motion.tr
                        key={call.id}
                        variants={tableRowVariants}
                        initial="hidden"
                        animate="visible"
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ backgroundColor: 'rgba(39, 39, 46, 0.5)' }}
                        className="border-[#27272A] cursor-pointer"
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
                        <TableCell className="text-[#A1A1AA]">{formatDate(call.started_at)}</TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      
      {/* Test Call Modal */}
      {currentBusiness && (
        <TestCallModal
          isOpen={showTestCall}
          onClose={() => setShowTestCall(false)}
          businessId={currentBusiness.id}
        />
      )}
    </motion.div>
  );
}
