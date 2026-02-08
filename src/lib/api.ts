const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
}

export async function api<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

// Typed API functions
export const apiClient = {
  // Auth
  signup: (email: string, password: string, fullName?: string) =>
    api<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: { email, password, fullName }
    }),

  login: (email: string, password: string) =>
    api<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    }),

  logout: (token: string) =>
    api<{ success: boolean; message: string }>('/api/auth/logout', {
      method: 'POST',
      token
    }),

  getCurrentUser: (token: string) =>
    api<{ success: boolean; data: UserProfile }>('/api/auth/me', { token }),

  refreshToken: (refreshToken: string) =>
    api<RefreshResponse>('/api/auth/refresh', {
      method: 'POST',
      body: { refresh_token: refreshToken }
    }),

  // Businesses
  getBusinesses: (token: string) => 
    api<{ success: boolean; data: Business[] }>('/api/businesses', { token }),
  
  createBusiness: (token: string, name: string) =>
    api<{ success: boolean; data: Business }>('/api/businesses', { 
      method: 'POST', 
      token, 
      body: { name } 
    }),

  getBusiness: (token: string, businessId: string) =>
    api<{ success: boolean; data: Business }>(`/api/businesses/${businessId}`, { token }),

  updateBusiness: (token: string, businessId: string, data: Partial<Business>) =>
    api<{ success: boolean; data: Business }>(`/api/businesses/${businessId}`, { 
      method: 'PATCH', 
      token, 
      body: data 
    }),

  // Agents
  getAgents: (token: string, businessId: string) =>
    api<{ success: boolean; data: Agent[] }>(`/api/agents?business_id=${businessId}`, { token }),

  getAgent: (token: string, agentId: string) =>
    api<{ success: boolean; data: Agent }>(`/api/agents/${agentId}`, { token }),

  createAgent: (token: string, data: CreateAgentData) =>
    api<{ success: boolean; data: Agent }>('/api/agents', { method: 'POST', token, body: data }),

  updateAgent: (token: string, agentId: string, data: Partial<Agent>) =>
    api<{ success: boolean; data: Agent }>(`/api/agents/${agentId}`, { method: 'PATCH', token, body: data }),

  deleteAgent: (token: string, agentId: string) =>
    api<{ success: boolean }>(`/api/agents/${agentId}`, { method: 'DELETE', token }),

  addKnowledge: (token: string, agentId: string, data: KnowledgeData) =>
    api<{ success: boolean; data: Knowledge }>(`/api/agents/${agentId}/knowledge`, { method: 'POST', token, body: data }),

  addScript: (token: string, agentId: string, data: ScriptData) =>
    api<{ success: boolean; data: Script }>(`/api/agents/${agentId}/scripts`, { method: 'POST', token, body: data }),

  // Calls
  getCalls: (token: string, businessId: string, params?: CallsParams) => {
    const query = new URLSearchParams({ business_id: businessId, ...params as Record<string, string> });
    return api<{ success: boolean; data: Call[]; pagination: Pagination }>(`/api/calls?${query}`, { token });
  },

  getCall: (token: string, callId: string) =>
    api<{ success: boolean; data: CallDetail }>(`/api/calls/${callId}`, { token }),

  getAnalytics: (token: string, businessId: string, period = '30d') =>
    api<{ success: boolean; data: Analytics }>(`/api/calls/analytics/summary?business_id=${businessId}&period=${period}`, { token }),

  // Business Config
  getBusinessConfig: (token: string, businessId: string) =>
    api<{ success: boolean; data: BusinessConfig }>(`/api/business-config/${businessId}`, { token }),

  updateBusinessConfig: (token: string, businessId: string, data: Partial<BusinessConfig>) =>
    api<{ success: boolean; data: BusinessConfig }>(`/api/business-config/${businessId}`, { method: 'PATCH', token, body: data }),

  // Services
  getServices: (token: string, businessId: string) =>
    api<{ success: boolean; data: BusinessService[] }>(`/api/business-config/${businessId}/services`, { token }),

  createService: (token: string, businessId: string, data: Partial<BusinessService>) =>
    api<{ success: boolean; data: BusinessService }>(`/api/business-config/${businessId}/services`, { method: 'POST', token, body: data }),

  updateService: (token: string, businessId: string, serviceId: string, data: Partial<BusinessService>) =>
    api<{ success: boolean; data: BusinessService }>(`/api/business-config/${businessId}/services/${serviceId}`, { method: 'PATCH', token, body: data }),

  deleteService: (token: string, businessId: string, serviceId: string) =>
    api<{ success: boolean }>(`/api/business-config/${businessId}/services/${serviceId}`, { method: 'DELETE', token }),

  // FAQs
  getFaqs: (token: string, businessId: string) =>
    api<{ success: boolean; data: BusinessFaq[] }>(`/api/business-config/${businessId}/faqs`, { token }),

  createFaq: (token: string, businessId: string, data: Partial<BusinessFaq>) =>
    api<{ success: boolean; data: BusinessFaq }>(`/api/business-config/${businessId}/faqs`, { method: 'POST', token, body: data }),

  updateFaq: (token: string, businessId: string, faqId: string, data: Partial<BusinessFaq>) =>
    api<{ success: boolean; data: BusinessFaq }>(`/api/business-config/${businessId}/faqs/${faqId}`, { method: 'PATCH', token, body: data }),

  deleteFaq: (token: string, businessId: string, faqId: string) =>
    api<{ success: boolean }>(`/api/business-config/${businessId}/faqs/${faqId}`, { method: 'DELETE', token }),

  // Business Hours
  getBusinessHours: (token: string, businessId: string) =>
    api<{ success: boolean; data: BusinessHours[] }>(`/api/business-config/${businessId}/hours`, { token }),

  updateBusinessHours: (token: string, businessId: string, hours: BusinessHours[]) =>
    api<{ success: boolean; data: BusinessHours[] }>(`/api/business-config/${businessId}/hours`, { method: 'PUT' as 'PATCH', token, body: { hours } }),

  // Call Rules
  getCallRules: (token: string, businessId: string) =>
    api<{ success: boolean; data: CallRule[] }>(`/api/business-config/${businessId}/rules`, { token }),

  createCallRule: (token: string, businessId: string, data: Partial<CallRule>) =>
    api<{ success: boolean; data: CallRule }>(`/api/business-config/${businessId}/rules`, { method: 'POST', token, body: data }),

  updateCallRule: (token: string, businessId: string, ruleId: string, data: Partial<CallRule>) =>
    api<{ success: boolean; data: CallRule }>(`/api/business-config/${businessId}/rules/${ruleId}`, { method: 'PATCH', token, body: data }),

  deleteCallRule: (token: string, businessId: string, ruleId: string) =>
    api<{ success: boolean }>(`/api/business-config/${businessId}/rules/${ruleId}`, { method: 'DELETE', token }),

  // Super Admin APIs
  getAdminStats: (token: string) =>
    api<{ success: boolean; data: AdminStats }>('/api/admin/stats', { token }),

  getAdminBusinesses: (token: string, params?: { page?: string; limit?: string; search?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return api<{ success: boolean; data: Business[]; pagination: Pagination }>(`/api/admin/businesses?${query}`, { token });
  },

  getAdminBusiness: (token: string, businessId: string) =>
    api<{ success: boolean; data: Business }>(`/api/admin/businesses/${businessId}`, { token }),

  updateAdminBusiness: (token: string, businessId: string, data: { is_active?: boolean; subscription_plan?: string }) =>
    api<{ success: boolean }>(`/api/admin/businesses/${businessId}`, { method: 'PATCH', token, body: data }),

  deleteAdminBusiness: (token: string, businessId: string) =>
    api<{ success: boolean }>(`/api/admin/businesses/${businessId}`, { method: 'DELETE', token }),

  getAdminUsers: (token: string, params?: { page?: string; limit?: string; search?: string; role?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return api<{ success: boolean; data: UserProfile[]; pagination: Pagination }>(`/api/admin/users?${query}`, { token });
  },

  updateAdminUser: (token: string, userId: string, data: { role?: string; is_active?: boolean }) =>
    api<{ success: boolean }>(`/api/admin/users/${userId}`, { method: 'PATCH', token, body: data }),

  getAdminCalls: (token: string, params?: { page?: string; limit?: string; business_id?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return api<{ success: boolean; data: Call[]; pagination: Pagination }>(`/api/admin/calls?${query}`, { token });
  },

  // Call Trigger
  triggerCall: (token: string, data: { to_number: string; business_id: string; agent_id: string }) =>
    api<{ success: boolean; data: { call_sid?: string; message?: string } }>('/api/webhooks/trigger-call', { method: 'POST', token, body: data }),
};

// Auth Types
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      fullName?: string;
    };
  };
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      email: string;
      fullName?: string;
      profile?: UserProfile;
    };
    session: {
      access_token: string;
      refresh_token: string;
      expires_at: number;
      expires_in: number;
    };
  };
}

export interface RefreshResponse {
  success: boolean;
  data: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    expires_in: number;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  full_name?: string;
  emailConfirmed?: boolean;
  createdAt?: string;
  created_at?: string;
  role?: 'super_admin' | 'business_admin' | 'user';
  profile?: {
    full_name?: string;
    avatar_url?: string;
    role?: 'super_admin' | 'business_admin' | 'user';
  };
}

// Types
export interface Business {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  industry?: string;
  website?: string;
  timezone: string;
  default_language: string;
  is_active: boolean;
  created_at: string;
  subscriptions?: Subscription[];
  business_members?: BusinessMember[];
  ai_agents?: Agent[] & { count?: number };
  phone_numbers?: PhoneNumber[];
  // Admin-populated fields
  owner?: {
    id: string;
    email: string;
    full_name?: string;
  };
  support_email?: string;
  support_phone?: string;
  tagline?: string;
  primary_color?: string;
}

export interface Subscription {
  plan_name: string;
  status: string;
  included_minutes: number;
  included_agents: number;
  included_numbers: number;
}

export interface BusinessMember {
  user_id: string;
  role: string;
  profiles?: { full_name: string; email: string };
}

export interface PhoneNumber {
  id: string;
  phone_number: string;
  friendly_name: string;
  is_active: boolean;
}

export interface Agent {
  id: string;
  business_id: string;
  name: string;
  description?: string;
  personality?: string;
  system_prompt: string;
  greeting_message: string;
  voice_id: string;
  voice_speed: number;
  language: string;
  max_call_duration_secs: number;
  silence_timeout_secs: number;
  enable_barge_in: boolean;
  llm_model: string;
  temperature: number;
  max_tokens: number;
  is_active: boolean;
  created_at: string;
  agent_scripts?: Script[];
  agent_knowledge?: Knowledge[];
}

export interface CreateAgentData {
  business_id: string;
  name: string;
  description?: string;
  system_prompt: string;
  greeting_message?: string;
  voice_id?: string;
  voice_speed?: number;
  language?: string;
  max_call_duration_secs?: number;
  silence_timeout_secs?: number;
  enable_barge_in?: boolean;
  llm_model?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface Knowledge {
  id: string;
  question: string;
  answer: string;
  category?: string;
  priority: number;
  is_active: boolean;
}

export interface KnowledgeData {
  question: string;
  answer: string;
  category?: string;
  priority?: number;
}

export interface Script {
  id: string;
  name: string;
  script_type: string;
  content: string;
  is_default: boolean;
  is_active: boolean;
}

export interface ScriptData {
  name: string;
  script_type?: string;
  content: string;
  is_default?: boolean;
}

export interface Call {
  id: string;
  business_id: string;
  agent_id?: string;
  direction: 'inbound' | 'outbound';
  from_number: string;
  to_number: string;
  status: 'initiated' | 'ringing' | 'in_progress' | 'completed' | 'failed' | 'no_answer';
  duration_secs?: number;
  cost_total?: number;
  started_at: string;
  ai_agents?: { name: string };
}

export interface CallDetail extends Call {
  answered_at?: string;
  ended_at?: string;
  outcome?: string;
  sentiment?: string;
  summary?: string;
  recording_url?: string;
  recording_duration_secs?: number;
  cost_twilio?: number;
  cost_stt?: number;
  cost_llm?: number;
  cost_tts?: number;
  call_transcripts?: Transcript[];
}

export interface Transcript {
  id: string;
  speaker: 'caller' | 'agent';
  message: string;
  timestamp_secs?: number;
  stt_duration_ms?: number;
  llm_duration_ms?: number;
  tts_duration_ms?: number;
  confidence?: number;
}

export interface CallsParams {
  direction?: string;
  status?: string;
  from_date?: string;
  to_date?: string;
  page?: string;
  limit?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface Analytics {
  period: string;
  total_calls: number;
  inbound_calls: number;
  outbound_calls: number;
  completed_calls: number;
  completion_rate: number;
  total_minutes: number;
  avg_duration_secs: number;
  total_cost: number;
}

// Business Config Types
export interface BusinessConfig {
  id: string;
  name: string;
  tagline?: string;
  logo_url?: string;
  primary_color?: string;
  support_email?: string;
  support_phone?: string;
  timezone?: string;
  industry?: string;
  website?: string;
}

export interface BusinessService {
  id: string;
  business_id: string;
  name: string;
  description?: string;
  duration_mins: number;
  price?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessFaq {
  id: string;
  business_id: string;
  question: string;
  answer: string;
  category: string;
  keywords?: string[];
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessHours {
  id?: string;
  business_id?: string;
  day_of_week: number; // 0=Sunday, 6=Saturday
  open_time?: string;
  close_time?: string;
  is_closed: boolean;
  is_24_hours: boolean;
}

export interface CallRule {
  id: string;
  business_id: string;
  agent_id?: string;
  name: string;
  description?: string;
  rule_type: 'escalation' | 'transfer' | 'voicemail' | 'callback' | 'custom';
  trigger_condition: {
    keywords?: string[];
    sentiment?: string;
    max_duration_secs?: number;
  };
  action: {
    type?: string;
    transfer_to?: string;
    message?: string;
  };
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  ai_agents?: { id: string; name: string };
}

// Admin Stats Type
export interface AdminStats {
  totalBusinesses: number;
  totalUsers: number;
  totalAgents: number;
  totalCalls: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  recentSignups: number;
}
