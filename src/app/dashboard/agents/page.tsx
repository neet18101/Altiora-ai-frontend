'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  Plus, 
  MoreVertical, 
  Pencil, 
  Trash2,
  Volume2,
  Globe,
  Cpu,
  CheckCircle,
  XCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient, Agent } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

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

const emptyStateVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' }
  }
};

export default function AgentsPage() {
  const { session } = useAuth();
  const { currentBusiness, loading: businessLoading } = useBusiness();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAgents = async () => {
    if (!session?.access_token || !currentBusiness?.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const response = await apiClient.getAgents(session.access_token, currentBusiness.id);
      setAgents(response.data || []);
    } catch (error) {
      console.error('Failed to load agents:', error);
      toast.error('Failed to load agents');
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!businessLoading) {
      fetchAgents();
    }
  }, [session?.access_token, currentBusiness?.id, businessLoading]);

  const handleDelete = async (agentId: string) => {
    if (!session?.access_token) return;
    
    try {
      await apiClient.deleteAgent(session.access_token, agentId);
      toast.success('Agent deactivated');
      fetchAgents();
    } catch (error) {
      toast.error('Failed to delete agent');
    }
  };

  if (loading || businessLoading) {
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
        title="AI Agents" 
        subtitle="Manage your AI voice agents"
        action={
          <Link href="/dashboard/agents/new">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button className="gap-2 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white hover:opacity-90 shadow-lg shadow-[#8B5CF6]/25">
                <Plus className="w-4 h-4" />
                Create Agent
              </Button>
            </motion.div>
          </Link>
        }
      />
      
      <div className="p-6">
        <AnimatePresence mode="wait">
          {agents.length === 0 ? (
            <motion.div 
              key="empty"
              variants={emptyStateVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="bg-[#18181B] rounded-xl border border-[#27272A] p-12 text-center relative overflow-hidden"
            >
              {/* Animated background gradient */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/5 to-transparent"
                animate={{ 
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  rotate: [0, 5, 0, -5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Bot className="w-16 h-16 text-[#8B5CF6] mx-auto mb-4" />
              </motion.div>
              
              <h3 className="text-xl font-semibold text-white mb-2 relative z-10">No agents yet</h3>
              <p className="text-[#A1A1AA] mb-6 max-w-md mx-auto relative z-10">
                Create your first AI agent to start handling calls automatically. 
                Configure their personality, voice, and behavior.
              </p>
              <Link href="/dashboard/agents/new">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-block"
                >
                  <Button className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white gap-2 shadow-lg shadow-[#8B5CF6]/25 relative overflow-hidden group">
                    <motion.div
                      className="absolute inset-0 bg-white/20"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.5 }}
                    />
                    <Sparkles className="w-4 h-4" />
                    Create Your First Agent
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          ) : (
            <motion.div 
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {agents.map((agent, index) => (
                <motion.div
                  key={agent.id}
                  variants={cardVariants}
                  whileHover={{ 
                    y: -5, 
                    boxShadow: '0 20px 40px rgba(139, 92, 246, 0.15)',
                    transition: { duration: 0.2 }
                  }}
                  className="bg-[#18181B] rounded-xl border border-[#27272A] p-6 transition-all duration-200 relative overflow-hidden group"
                >
                  {/* Hover gradient effect */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#8B5CF6]/25"
                        whileHover={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.5 }}
                      >
                        <Bot className="w-6 h-6 text-white" />
                      </motion.div>
                      <div>
                        <h3 className="font-semibold text-white">{agent.name}</h3>
                        <div className="flex items-center gap-1">
                          {agent.is_active ? (
                            <Badge className="bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20 text-xs">
                              <motion.div
                                className="w-1.5 h-1.5 rounded-full bg-[#10B981] mr-1"
                                animate={{ scale: [1, 1.3, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                              />
                              Active
                            </Badge>
                          ) : (
                            <Badge className="bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20 text-xs">
                              <XCircle className="w-3 h-3 mr-1" />
                              Inactive
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-[#A1A1AA] hover:text-white">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-[#18181B] border-[#27272A]">
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/agents/${agent.id}/edit`} className="gap-2 cursor-pointer">
                            <Pencil className="w-4 h-4" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDelete(agent.id)}
                          className="text-[#EF4444] focus:text-[#EF4444] gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {agent.description && (
                    <p className="text-sm text-[#A1A1AA] mb-4 line-clamp-2 relative z-10">
                      {agent.description}
                    </p>
                  )}

                  <div className="space-y-2 relative z-10">
                    <div className="flex items-center gap-2 text-sm">
                      <Volume2 className="w-4 h-4 text-[#8B5CF6]" />
                      <span className="text-[#A1A1AA]">Voice:</span>
                      <span className="text-white">{agent.voice_id?.slice(0, 8) || 'Default'}...</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="w-4 h-4 text-[#8B5CF6]" />
                      <span className="text-[#A1A1AA]">Language:</span>
                      <span className="text-white">{agent.language?.toUpperCase() || 'EN'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Cpu className="w-4 h-4 text-[#8B5CF6]" />
                      <span className="text-[#A1A1AA]">Model:</span>
                      <span className="text-white">{agent.llm_model || 'llama3.2:3b'}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#27272A] relative z-10">
                    <Link href={`/dashboard/agents/${agent.id}`}>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button variant="ghost" size="sm" className="w-full text-[#8B5CF6] hover:text-[#A78BFA] hover:bg-[#8B5CF6]/10">
                          View Details
                        </Button>
                      </motion.div>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
