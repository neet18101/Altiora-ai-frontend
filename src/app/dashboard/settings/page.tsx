'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Users, 
  CreditCard, 
  Globe, 
  Clock,
  Loader2,
  Check,
  Briefcase,
  HelpCircle,
  PhoneForwarded,
  Save,
  Plus,
  Trash2,
  AlertTriangle,
  Settings
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient, Business, BusinessService, BusinessFaq, BusinessHours, CallRule } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

const tabs = [
  { id: 'business', label: 'Business Info', icon: Building2 },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'hours', label: 'Working Hours', icon: Clock },
  { id: 'rules', label: 'Call Rules', icon: PhoneForwarded },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'subscription', label: 'Subscription', icon: CreditCard },
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const plans = [
  { name: 'Free', price: 0, features: ['50 minutes/month', '1 AI agent', '1 phone number', 'Basic analytics'], current: true },
  { name: 'Starter', price: 49, features: ['500 minutes/month', '3 AI agents', '2 phone numbers', 'Advanced analytics', 'Priority support'], popular: true },
  { name: 'Professional', price: 149, features: ['2000 minutes/month', '10 AI agents', '5 phone numbers', 'Custom voices', 'API access'] },
  { name: 'Enterprise', price: 499, features: ['Unlimited minutes', 'Unlimited agents', 'Unlimited numbers', 'Custom integrations', 'SLA guarantee'] },
];

const timezones = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'London (GMT)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Tokyo', label: 'Japan (JST)' },
];

export default function SettingsPage() {
  const { session } = useAuth();
  const { currentBusiness, refreshBusinesses } = useBusiness();
  const [activeTab, setActiveTab] = useState('business');
  const [businessDetails, setBusinessDetails] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Business Form state
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportPhone, setSupportPhone] = useState('');

  // Services State
  const [services, setServices] = useState<BusinessService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [newService, setNewService] = useState({ name: '', description: '', duration_mins: 30 });

  // FAQs State
  const [faqs, setFaqs] = useState<BusinessFaq[]>([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });

  // Hours State
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [hoursLoading, setHoursLoading] = useState(false);

  // Rules State
  const [rules, setRules] = useState<CallRule[]>([]);
  const [rulesLoading, setRulesLoading] = useState(false);

  useEffect(() => {
    const fetchBusiness = async () => {
      if (!session?.access_token || !currentBusiness?.id) return;
      
      try {
        const response = await apiClient.getBusiness(session.access_token, currentBusiness.id);
        setBusinessDetails(response.data);
        setName(response.data.name || '');
        setIndustry(response.data.industry || '');
        setWebsite(response.data.website || '');
        setTimezone(response.data.timezone || 'UTC');
        setSupportEmail(response.data.support_email || '');
        setSupportPhone(response.data.support_phone || '');
      } catch (error) {
        console.error('Failed to fetch business:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBusiness();
  }, [session?.access_token, currentBusiness?.id]);

  // Load data when tab changes
  useEffect(() => {
    if (!session?.access_token || !currentBusiness?.id) return;

    if (activeTab === 'services') loadServices();
    else if (activeTab === 'faqs') loadFaqs();
    else if (activeTab === 'hours') loadHours();
    else if (activeTab === 'rules') loadRules();
  }, [activeTab, session?.access_token, currentBusiness?.id]);

  // API Functions
  const loadServices = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    setServicesLoading(true);
    try {
      const res = await apiClient.getServices(session.access_token, currentBusiness.id);
      setServices(res.data || []);
    } catch (err) {
      toast.error('Failed to load services');
    } finally {
      setServicesLoading(false);
    }
  };

  const loadFaqs = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    setFaqsLoading(true);
    try {
      const res = await apiClient.getFaqs(session.access_token, currentBusiness.id);
      setFaqs(res.data || []);
    } catch (err) {
      toast.error('Failed to load FAQs');
    } finally {
      setFaqsLoading(false);
    }
  };

  const loadHours = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    setHoursLoading(true);
    try {
      const res = await apiClient.getBusinessHours(session.access_token, currentBusiness.id);
      if (!res.data || res.data.length === 0) {
        setHours(DAYS.map((_, i) => ({
          day_of_week: i,
          open_time: '09:00',
          close_time: '17:00',
          is_closed: i === 0,
          is_24_hours: false,
        })));
      } else {
        setHours(res.data);
      }
    } catch (err) {
      toast.error('Failed to load hours');
    } finally {
      setHoursLoading(false);
    }
  };

  const loadRules = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    setRulesLoading(true);
    try {
      const res = await apiClient.getCallRules(session.access_token, currentBusiness.id);
      setRules(res.data || []);
    } catch (err) {
      toast.error('Failed to load rules');
    } finally {
      setRulesLoading(false);
    }
  };

  const handleSave = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;

    setSaving(true);
    try {
      await apiClient.updateBusiness(session.access_token, currentBusiness.id, {
        name,
        industry: industry || undefined,
        website: website || undefined,
        timezone,
      });
      toast.success('Settings saved');
      refreshBusinesses();
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const addService = async () => {
    if (!session?.access_token || !currentBusiness?.id || !newService.name) return;
    try {
      await apiClient.createService(session.access_token, currentBusiness.id, newService);
      setNewService({ name: '', description: '', duration_mins: 30 });
      loadServices();
      toast.success('Service added!');
    } catch (err) {
      toast.error('Failed to add service');
    }
  };

  const deleteService = async (serviceId: string) => {
    if (!session?.access_token || !currentBusiness?.id) return;
    try {
      await apiClient.deleteService(session.access_token, currentBusiness.id, serviceId);
      loadServices();
      toast.success('Service deleted');
    } catch (err) {
      toast.error('Failed to delete service');
    }
  };

  const addFaq = async () => {
    if (!session?.access_token || !currentBusiness?.id || !newFaq.question || !newFaq.answer) return;
    try {
      await apiClient.createFaq(session.access_token, currentBusiness.id, newFaq);
      setNewFaq({ question: '', answer: '', category: 'General' });
      loadFaqs();
      toast.success('FAQ added!');
    } catch (err) {
      toast.error('Failed to add FAQ');
    }
  };

  const deleteFaq = async (faqId: string) => {
    if (!session?.access_token || !currentBusiness?.id) return;
    try {
      await apiClient.deleteFaq(session.access_token, currentBusiness.id, faqId);
      loadFaqs();
      toast.success('FAQ deleted');
    } catch (err) {
      toast.error('Failed to delete FAQ');
    }
  };

  const saveHours = async () => {
    if (!session?.access_token || !currentBusiness?.id) return;
    setSaving(true);
    try {
      await apiClient.updateBusinessHours(session.access_token, currentBusiness.id, hours);
      toast.success('Hours saved!');
    } catch (err) {
      toast.error('Failed to save hours');
    } finally {
      setSaving(false);
    }
  };

  const updateHour = (dayIndex: number, field: keyof BusinessHours, value: any) => {
    setHours(prev => prev.map(h => 
      h.day_of_week === dayIndex ? { ...h, [field]: value } : h
    ));
  };

  const currentPlan = businessDetails?.subscriptions?.[0]?.plan_name || 'free';

  if (loading) {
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
          <span className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#8B5CF6]" />
            Settings
          </span>
        } 
        subtitle="Manage your business settings, services, FAQs, and call behavior" 
      />
      
      <div className="p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25'
                  : 'bg-[#18181B] text-[#A1A1AA] hover:text-white border border-[#27272A]'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* Business Info Tab */}
            {activeTab === 'business' && (
              <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6 max-w-2xl">
                <h3 className="text-lg font-semibold text-white mb-6">Business Information</h3>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#A1A1AA]">Business Name</Label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-[#09090B] border-[#27272A] text-white" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#A1A1AA]">Industry</Label>
                      <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g., Healthcare, E-commerce" className="bg-[#09090B] border-[#27272A] text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[#A1A1AA]">Support Email</Label>
                      <Input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="bg-[#09090B] border-[#27272A] text-white" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[#A1A1AA]">Support Phone</Label>
                      <Input value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} className="bg-[#09090B] border-[#27272A] text-white" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#A1A1AA]">Website</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525B]" />
                      <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" className="pl-10 bg-[#09090B] border-[#27272A] text-white" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[#A1A1AA]">Timezone</Label>
                    <Select value={timezone} onValueChange={setTimezone}>
                      <SelectTrigger className="bg-[#09090B] border-[#27272A] text-white">
                        <Clock className="w-4 h-4 text-[#52525B] mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#18181B] border-[#27272A]">
                        {timezones.map((tz) => (
                          <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white">
                      {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Changes
                    </Button>
                  </motion.div>
                </div>
              </div>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
              <div className="space-y-4">
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Add New Service</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input placeholder="Service name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} className="bg-[#09090B] border-[#27272A] text-white" />
                    <Input placeholder="Description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} className="bg-[#09090B] border-[#27272A] text-white" />
                    <div className="flex gap-2">
                      <Input type="number" placeholder="Duration (mins)" value={newService.duration_mins} onChange={(e) => setNewService({ ...newService, duration_mins: Number(e.target.value) })} className="bg-[#09090B] border-[#27272A] text-white" />
                      <Button onClick={addService} className="bg-[#8B5CF6] text-white"><Plus className="w-4 h-4" /></Button>
                    </div>
                  </div>
                </div>

                {servicesLoading ? (
                  <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin" /></div>
                ) : services.length === 0 ? (
                  <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-12 text-center">
                    <Briefcase className="w-12 h-12 text-[#27272A] mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No services yet</h3>
                    <p className="text-[#A1A1AA]">Add services your business offers</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {services.map((service) => (
                      <motion.div key={service.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#18181B] rounded-xl border border-[#27272A] p-4 flex items-center justify-between hover:border-[#8B5CF6]/30 transition-all">
                        <div>
                          <h4 className="text-white font-medium">{service.name}</h4>
                          <p className="text-sm text-[#A1A1AA]">{service.description || 'No description'}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className="bg-[#8B5CF6]/10 text-[#8B5CF6]">{service.duration_mins} min</Badge>
                          <Button variant="ghost" size="icon" onClick={() => deleteService(service.id)} className="text-[#EF4444] hover:text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* FAQs Tab */}
            {activeTab === 'faqs' && (
              <div className="space-y-4">
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Add New FAQ</h3>
                  <div className="space-y-4">
                    <Input placeholder="Question" value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} className="bg-[#09090B] border-[#27272A] text-white" />
                    <Textarea placeholder="Answer" value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className="bg-[#09090B] border-[#27272A] text-white min-h-[100px]" />
                    <div className="flex gap-2">
                      <Input placeholder="Category" value={newFaq.category} onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })} className="bg-[#09090B] border-[#27272A] text-white w-48" />
                      <Button onClick={addFaq} className="bg-[#8B5CF6] text-white"><Plus className="w-4 h-4 mr-2" /> Add FAQ</Button>
                    </div>
                  </div>
                </div>

                {faqsLoading ? (
                  <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin" /></div>
                ) : faqs.length === 0 ? (
                  <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-12 text-center">
                    <HelpCircle className="w-12 h-12 text-[#27272A] mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No FAQs yet</h3>
                    <p className="text-[#A1A1AA]">Add FAQs to help your AI answer common questions</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {faqs.map((faq) => (
                      <motion.div key={faq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#18181B] rounded-xl border border-[#27272A] p-4 hover:border-[#8B5CF6]/30 transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="text-white font-medium">{faq.question}</h4>
                              <Badge className="bg-[#3B82F6]/10 text-[#3B82F6] text-xs">{faq.category}</Badge>
                            </div>
                            <p className="text-sm text-[#A1A1AA]">{faq.answer}</p>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => deleteFaq(faq.id)} className="text-[#EF4444] hover:text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Hours Tab */}
            {activeTab === 'hours' && (
              <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-white">Working Hours</h2>
                  <Button onClick={saveHours} disabled={saving} className="bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white">
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Hours
                  </Button>
                </div>

                {hoursLoading ? (
                  <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin" /></div>
                ) : (
                  <div className="space-y-3">
                    {hours.map((hour) => (
                      <motion.div key={hour.day_of_week} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: hour.day_of_week * 0.05 }} className={`flex items-center gap-4 p-4 rounded-lg border ${hour.is_closed ? 'bg-[#09090B] border-[#27272A]' : 'bg-[#27272A]/30 border-[#27272A]'}`}>
                        <div className="w-28 font-medium text-white">{DAYS[hour.day_of_week]}</div>
                        <div className="flex items-center gap-2">
                          <Switch checked={!hour.is_closed} onCheckedChange={(checked) => updateHour(hour.day_of_week, 'is_closed', !checked)} />
                          <span className="text-sm text-[#A1A1AA]">{hour.is_closed ? 'Closed' : 'Open'}</span>
                        </div>
                        {!hour.is_closed && (
                          <>
                            <Input type="time" value={hour.open_time || '09:00'} onChange={(e) => updateHour(hour.day_of_week, 'open_time', e.target.value)} className="w-32 bg-[#09090B] border-[#27272A] text-white" />
                            <span className="text-[#A1A1AA]">to</span>
                            <Input type="time" value={hour.close_time || '17:00'} onChange={(e) => updateHour(hour.day_of_week, 'close_time', e.target.value)} className="w-32 bg-[#09090B] border-[#27272A] text-white" />
                            <div className="flex items-center gap-2">
                              <Switch checked={hour.is_24_hours} onCheckedChange={(checked) => updateHour(hour.day_of_week, 'is_24_hours', checked)} />
                              <span className="text-sm text-[#A1A1AA]">24h</span>
                            </div>
                          </>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Rules Tab */}
            {activeTab === 'rules' && (
              <div className="space-y-4">
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />
                    <h3 className="text-lg font-semibold text-white">Call Behavior Rules</h3>
                  </div>
                  <p className="text-[#A1A1AA] mb-4">Define rules for how your AI agents handle escalation, call transfers, or voicemail.</p>
                  <Button className="bg-[#8B5CF6] text-white"><Plus className="w-4 h-4 mr-2" /> Create Rule</Button>
                </div>

                {rulesLoading ? (
                  <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 text-[#8B5CF6] animate-spin" /></div>
                ) : rules.length === 0 ? (
                  <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-12 text-center">
                    <PhoneForwarded className="w-12 h-12 text-[#27272A] mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No rules yet</h3>
                    <p className="text-[#A1A1AA]">Create rules to control call escalation and transfer behavior</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {rules.map((rule) => (
                      <div key={rule.id} className="bg-[#18181B] rounded-xl border border-[#27272A] p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-white font-medium">{rule.name}</h4>
                            <p className="text-sm text-[#A1A1AA]">{rule.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-[#8B5CF6]/10 text-[#8B5CF6]">{rule.rule_type}</Badge>
                            <Badge className={rule.is_active ? 'bg-[#10B981]/10 text-[#10B981]' : 'bg-[#EF4444]/10 text-[#EF4444]'}>{rule.is_active ? 'Active' : 'Inactive'}</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Team Tab */}
            {activeTab === 'team' && (
              <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Team Members</h3>
                    <p className="text-sm text-[#A1A1AA]">Manage who has access to your business</p>
                  </div>
                  <Button className="bg-[#27272A] text-white hover:bg-[#3F3F46]" disabled>Invite Member (Coming Soon)</Button>
                </div>
                
                <div className="space-y-3">
                  {businessDetails?.business_members?.map((member, index) => (
                    <div key={member.user_id || index} className="flex items-center justify-between p-4 bg-[#09090B] rounded-lg border border-[#27272A]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center">
                          <span className="text-[#8B5CF6] font-medium">{member.profiles?.full_name?.charAt(0) || member.profiles?.email?.charAt(0) || 'U'}</span>
                        </div>
                        <div>
                          <p className="text-white font-medium">{member.profiles?.full_name || 'Unknown'}</p>
                          <p className="text-sm text-[#A1A1AA]">{member.profiles?.email}</p>
                        </div>
                      </div>
                      <Badge className="bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20 capitalize">{member.role}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Subscription Tab */}
            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Current Plan</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-white capitalize">{currentPlan} Plan</p>
                      <p className="text-sm text-[#A1A1AA]">
                        {businessDetails?.subscriptions?.[0]?.included_minutes || 50} minutes • 
                        {businessDetails?.subscriptions?.[0]?.included_agents || 1} agents
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {plans.map((plan) => (
                    <div key={plan.name} className={`relative bg-[#18181B] rounded-xl border p-6 ${plan.popular ? 'border-[#8B5CF6] ring-1 ring-[#8B5CF6]' : currentPlan.toLowerCase() === plan.name.toLowerCase() ? 'border-[#8B5CF6]/50' : 'border-[#27272A]'}`}>
                      {plan.popular && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white border-0">Most Popular</Badge>}
                      <div className="text-center mb-6">
                        <h4 className="text-lg font-semibold text-white mb-1">{plan.name}</h4>
                        <div className="flex items-baseline justify-center gap-1">
                          <span className="text-3xl font-bold text-white">${plan.price}</span>
                          <span className="text-[#A1A1AA]">/mo</span>
                        </div>
                      </div>
                      <ul className="space-y-3 mb-6">
                        {plan.features.map((feature, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                            <span className="text-[#A1A1AA]">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Button className={`w-full ${currentPlan.toLowerCase() === plan.name.toLowerCase() ? 'bg-[#27272A] text-[#A1A1AA] cursor-default' : plan.popular ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white' : 'bg-[#27272A] text-white hover:bg-[#3F3F46]'}`} disabled={currentPlan.toLowerCase() === plan.name.toLowerCase()}>
                        {currentPlan.toLowerCase() === plan.name.toLowerCase() ? 'Current Plan' : plan.price > 0 ? 'Upgrade' : 'Downgrade'}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
