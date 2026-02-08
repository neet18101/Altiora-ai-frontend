'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Building2, 
  Users, 
  Phone, 
  Bot, 
  DollarSign,
  TrendingUp,
  UserPlus,
  Search,
  Loader2,
  ChevronRight,
  Crown,
  AlertTriangle,
  Check,
  X,
  MoreHorizontal
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, AdminStats, Business, UserProfile, Pagination } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const tabs = [
  { id: 'overview', label: 'Overview', icon: TrendingUp },
  { id: 'businesses', label: 'Businesses', icon: Building2 },
  { id: 'users', label: 'Users', icon: Users },
];

export default function AdminPage() {
  const { session, user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [businessPagination, setBusinessPagination] = useState<Pagination | null>(null);
  const [userPagination, setUserPagination] = useState<Pagination | null>(null);
  const [searchBusiness, setSearchBusiness] = useState('');
  const [searchUser, setSearchUser] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Check if user is super_admin
  const isSuperAdmin = user?.profile?.role === 'super_admin';

  useEffect(() => {
    if (session?.access_token && !isSuperAdmin) {
      toast.error('Access denied. Super admin privileges required.');
      router.push('/dashboard');
    }
  }, [session, isSuperAdmin, router]);

  useEffect(() => {
    if (session?.access_token && isSuperAdmin) {
      loadStats();
    }
  }, [session?.access_token, isSuperAdmin]);

  useEffect(() => {
    if (session?.access_token && isSuperAdmin && activeTab === 'businesses') {
      loadBusinesses();
    } else if (session?.access_token && isSuperAdmin && activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab, session?.access_token, isSuperAdmin, searchBusiness, searchUser, roleFilter]);

  const loadStats = async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const res = await apiClient.getAdminStats(session.access_token);
      setStats(res.data);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  const loadBusinesses = async () => {
    if (!session?.access_token) return;
    try {
      const res = await apiClient.getAdminBusinesses(session.access_token, { 
        search: searchBusiness || undefined 
      });
      setBusinesses(res.data);
      setBusinessPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load businesses');
    }
  };

  const loadUsers = async () => {
    if (!session?.access_token) return;
    try {
      const res = await apiClient.getAdminUsers(session.access_token, { 
        search: searchUser || undefined,
        role: roleFilter || undefined
      });
      setUsers(res.data);
      setUserPagination(res.pagination);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load users');
    }
  };

  const updateUserRole = async (userId: string, role: string) => {
    if (!session?.access_token) return;
    try {
      await apiClient.updateAdminUser(session.access_token, userId, { role });
      toast.success('User role updated');
      loadUsers();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user');
    }
  };

  const updateBusinessPlan = async (businessId: string, plan: string) => {
    if (!session?.access_token) return;
    try {
      await apiClient.updateAdminBusiness(session.access_token, businessId, { subscription_plan: plan });
      toast.success('Business plan updated');
      loadBusinesses();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update business');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090B]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <AlertTriangle className="w-16 h-16 text-[#EF4444] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-[#A1A1AA] mb-6">Super admin privileges required</p>
          <Button onClick={() => router.push('/dashboard')} className="bg-[#8B5CF6] text-white">
            Return to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  if (loading && !stats) {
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
        title="Super Admin Dashboard" 
        subtitle="Platform-wide management and analytics" 
      />
      
      <div className="p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white shadow-lg shadow-[#F59E0B]/25'
                  : 'bg-[#18181B] text-[#A1A1AA] hover:text-white border border-[#27272A]'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Overview Tab */}
            {activeTab === 'overview' && stats && (
              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Businesses', value: stats.totalBusinesses, icon: Building2, color: '#8B5CF6' },
                    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#3B82F6' },
                    { label: 'Total Agents', value: stats.totalAgents, icon: Bot, color: '#10B981' },
                    { label: 'Total Calls', value: stats.totalCalls, icon: Phone, color: '#F59E0B' },
                    { label: 'Active Subscriptions', value: stats.activeSubscriptions, icon: Crown, color: '#EC4899' },
                    { label: 'Monthly Revenue', value: `$${stats.monthlyRevenue}`, icon: DollarSign, color: '#10B981' },
                    { label: 'Recent Signups (7d)', value: stats.recentSignups, icon: UserPlus, color: '#6366F1' },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -3 }}
                      className="bg-[#18181B] rounded-xl border border-[#27272A] p-6 relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity" style={{ backgroundColor: stat.color }} />
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-[#A1A1AA]">{stat.label}</p>
                          <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}20` }}>
                          <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                  <div className="flex gap-3 flex-wrap">
                    <Button onClick={() => setActiveTab('businesses')} className="bg-[#8B5CF6] text-white">
                      <Building2 className="w-4 h-4 mr-2" /> Manage Businesses
                    </Button>
                    <Button onClick={() => setActiveTab('users')} className="bg-[#3B82F6] text-white">
                      <Users className="w-4 h-4 mr-2" /> Manage Users
                    </Button>
                    <Button onClick={loadStats} className="bg-[#27272A] text-white hover:bg-[#3F3F46]">
                      <TrendingUp className="w-4 h-4 mr-2" /> Refresh Stats
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Businesses Tab */}
            {activeTab === 'businesses' && (
              <div className="space-y-4">
                {/* Search */}
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-4">
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525B]" />
                      <Input 
                        placeholder="Search businesses..." 
                        value={searchBusiness}
                        onChange={(e) => setSearchBusiness(e.target.value)}
                        className="pl-10 bg-[#09090B] border-[#27272A] text-white" 
                      />
                    </div>
                    <Button onClick={loadBusinesses} className="bg-[#8B5CF6] text-white">Search</Button>
                  </div>
                </div>

                {/* Businesses List */}
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#27272A]">
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Business</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Owner</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Plan</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Agents</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Status</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {businesses.map((business) => (
                        <motion.tr 
                          key={business.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border-b border-[#27272A] hover:bg-[#27272A]/50"
                        >
                          <td className="px-4 py-3">
                            <p className="text-white font-medium">{business.name}</p>
                            <p className="text-xs text-[#A1A1AA]">{business.industry || 'No industry'}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-white">{business.owner?.full_name || business.owner?.email || 'Unknown'}</p>
                          </td>
                          <td className="px-4 py-3">
                            <Select 
                              defaultValue={business.subscriptions?.[0]?.plan_name || 'free'}
                              onValueChange={(val) => updateBusinessPlan(business.id, val)}
                            >
                              <SelectTrigger className="w-32 bg-[#09090B] border-[#27272A] text-white text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-[#18181B] border-[#27272A]">
                                <SelectItem value="free">Free</SelectItem>
                                <SelectItem value="starter">Starter</SelectItem>
                                <SelectItem value="professional">Professional</SelectItem>
                                <SelectItem value="enterprise">Enterprise</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className="bg-[#8B5CF6]/10 text-[#8B5CF6]">{business.ai_agents?.length || 0}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={business.is_active !== false ? 'bg-[#10B981]/10 text-[#10B981]' : 'bg-[#EF4444]/10 text-[#EF4444]'}>
                              {business.is_active !== false ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Button variant="ghost" size="sm" className="text-[#A1A1AA]">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                  {businesses.length === 0 && (
                    <div className="text-center py-12 text-[#A1A1AA]">No businesses found</div>
                  )}
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                {/* Filters */}
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-4">
                  <div className="flex gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525B]" />
                      <Input 
                        placeholder="Search users..." 
                        value={searchUser}
                        onChange={(e) => setSearchUser(e.target.value)}
                        className="pl-10 bg-[#09090B] border-[#27272A] text-white" 
                      />
                    </div>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-40 bg-[#09090B] border-[#27272A] text-white">
                        <SelectValue placeholder="Filter by role" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#18181B] border-[#27272A]">
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                        <SelectItem value="business_admin">Business Admin</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={loadUsers} className="bg-[#8B5CF6] text-white">Search</Button>
                  </div>
                </div>

                {/* Users List */}
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#27272A]">
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">User</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Email</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Role</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Joined</th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-[#A1A1AA]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <motion.tr 
                          key={u.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border-b border-[#27272A] hover:bg-[#27272A]/50"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center">
                                <span className="text-[#8B5CF6] text-sm font-medium">{u.full_name?.charAt(0) || u.email?.charAt(0) || '?'}</span>
                              </div>
                              <p className="text-white font-medium">{u.full_name || 'No name'}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-[#A1A1AA]">{u.email}</td>
                          <td className="px-4 py-3">
                            <Select 
                              defaultValue={u.role || 'user'}
                              onValueChange={(val) => updateUserRole(u.id, val)}
                            >
                              <SelectTrigger className="w-36 bg-[#09090B] border-[#27272A] text-white text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-[#18181B] border-[#27272A]">
                                <SelectItem value="super_admin">Super Admin</SelectItem>
                                <SelectItem value="business_admin">Business Admin</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-4 py-3 text-sm text-[#A1A1AA]">
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className="bg-[#10B981]/10 text-[#10B981]">Active</Badge>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && (
                    <div className="text-center py-12 text-[#A1A1AA]">No users found</div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
