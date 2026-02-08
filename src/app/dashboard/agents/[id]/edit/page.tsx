'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { apiClient, Agent } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

const voiceOptions = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Female)' },
  { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi (Female)' },
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (Female)' },
  { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni (Male)' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (Female)' },
  { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh (Male)' },
  { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold (Male)' },
  { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam (Male)' },
];

const languageOptions = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'hi', label: 'Hindi' },
  { value: 'pt', label: 'Portuguese' },
];

const modelOptions = [
  { value: 'llama3.2:3b', label: 'Llama 3.2 (3B) - Fast' },
  { value: 'llama3.2:7b', label: 'Llama 3.2 (7B) - Balanced' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini - Smart' },
  { value: 'gpt-4o', label: 'GPT-4o - Premium' },
];

export default function EditAgentPage() {
  const params = useParams();
  const agentId = params.id as string;
  const { session } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [greetingMessage, setGreetingMessage] = useState('');
  const [voiceId, setVoiceId] = useState('');
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [language, setLanguage] = useState('en');
  const [llmModel, setLlmModel] = useState('llama3.2:3b');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(256);
  const [maxCallDuration, setMaxCallDuration] = useState(600);
  const [silenceTimeout, setSilenceTimeout] = useState(10);
  const [enableBargeIn, setEnableBargeIn] = useState(true);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchAgent = async () => {
      if (!session?.access_token) return;
      
      try {
        const response = await apiClient.getAgent(session.access_token, agentId);
        const agent = response.data;
        
        setName(agent.name);
        setDescription(agent.description || '');
        setSystemPrompt(agent.system_prompt);
        setGreetingMessage(agent.greeting_message);
        setVoiceId(agent.voice_id);
        setVoiceSpeed(agent.voice_speed);
        setLanguage(agent.language);
        setLlmModel(agent.llm_model);
        setTemperature(agent.temperature);
        setMaxTokens(agent.max_tokens);
        setMaxCallDuration(agent.max_call_duration_secs);
        setSilenceTimeout(agent.silence_timeout_secs);
        setEnableBargeIn(agent.enable_barge_in);
        setIsActive(agent.is_active);
      } catch (error) {
        toast.error('Failed to load agent');
      } finally {
        setLoading(false);
      }
    };

    fetchAgent();
  }, [session?.access_token, agentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !systemPrompt) {
      toast.error('Name and system prompt are required');
      return;
    }

    if (!session?.access_token) return;

    setSaving(true);
    
    try {
      await apiClient.updateAgent(session.access_token, agentId, {
        name,
        description,
        system_prompt: systemPrompt,
        greeting_message: greetingMessage,
        voice_id: voiceId,
        voice_speed: voiceSpeed,
        language,
        llm_model: llmModel,
        temperature,
        max_tokens: maxTokens,
        max_call_duration_secs: maxCallDuration,
        silence_timeout_secs: silenceTimeout,
        enable_barge_in: enableBargeIn,
        is_active: isActive,
      });
      
      toast.success('Agent updated successfully!');
      router.push(`/dashboard/agents/${agentId}`);
    } catch (error) {
      toast.error('Failed to update agent');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar 
        title="Edit Agent" 
        subtitle="Update agent configuration"
        action={
          <Link href={`/dashboard/agents/${agentId}`}>
            <Button variant="ghost" className="gap-2 text-[#A1A1AA] hover:text-white">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
        }
      />
      
      <form onSubmit={handleSubmit} className="p-6 max-w-4xl">
        <div className="space-y-8">
          {/* Basic Info */}
          <section className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-[#A1A1AA]">Agent Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-[#A1A1AA]">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-[#09090B] rounded-lg border border-[#27272A]">
                <div>
                  <Label className="text-white">Active Status</Label>
                  <p className="text-xs text-[#52525B]">Enable or disable this agent</p>
                </div>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
            </div>
          </section>

          {/* Personality */}
          <section className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Personality & Behavior</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="systemPrompt" className="text-[#A1A1AA]">System Prompt *</Label>
                <Textarea
                  id="systemPrompt"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  rows={6}
                  className="bg-[#09090B] border-[#27272A] text-white resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="greeting" className="text-[#A1A1AA]">Greeting Message</Label>
                <Textarea
                  id="greeting"
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  rows={2}
                  className="bg-[#09090B] border-[#27272A] text-white resize-none"
                />
              </div>
            </div>
          </section>

          {/* Voice Settings */}
          <section className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Voice Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">Voice</Label>
                <Select value={voiceId} onValueChange={setVoiceId}>
                  <SelectTrigger className="bg-[#09090B] border-[#27272A] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#18181B] border-[#27272A]">
                    {voiceOptions.map((voice) => (
                      <SelectItem key={voice.id} value={voice.id}>{voice.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="bg-[#09090B] border-[#27272A] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#18181B] border-[#27272A]">
                    {languageOptions.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label className="text-[#A1A1AA]">Voice Speed</Label>
                  <span className="text-white text-sm">{voiceSpeed.toFixed(1)}x</span>
                </div>
                <Slider
                  value={[voiceSpeed]}
                  onValueChange={(v) => setVoiceSpeed(v[0])}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="[&_[role=slider]]:bg-[#8B5CF6]"
                />
              </div>
            </div>
          </section>

          {/* AI Config */}
          <section className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h2 className="text-lg font-semibold text-white mb-6">AI Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">LLM Model</Label>
                <Select value={llmModel} onValueChange={setLlmModel}>
                  <SelectTrigger className="bg-[#09090B] border-[#27272A] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#18181B] border-[#27272A]">
                    {modelOptions.map((model) => (
                      <SelectItem key={model.value} value={model.value}>{model.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">Max Tokens</Label>
                <Input
                  type="number"
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label className="text-[#A1A1AA]">Temperature</Label>
                  <span className="text-white text-sm">{temperature.toFixed(1)}</span>
                </div>
                <Slider
                  value={[temperature]}
                  onValueChange={(v) => setTemperature(v[0])}
                  min={0}
                  max={1}
                  step={0.1}
                  className="[&_[role=slider]]:bg-[#8B5CF6]"
                />
              </div>
            </div>
          </section>

          {/* Call Behavior */}
          <section className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Call Behavior</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">Max Call Duration (seconds)</Label>
                <Input
                  type="number"
                  value={maxCallDuration}
                  onChange={(e) => setMaxCallDuration(parseInt(e.target.value))}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#A1A1AA]">Silence Timeout (seconds)</Label>
                <Input
                  type="number"
                  value={silenceTimeout}
                  onChange={(e) => setSilenceTimeout(parseInt(e.target.value))}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-[#09090B] rounded-lg border border-[#27272A]">
                <div>
                  <Label className="text-white">Enable Barge-In</Label>
                  <p className="text-xs text-[#52525B]">Allow caller to interrupt</p>
                </div>
                <Switch checked={enableBargeIn} onCheckedChange={setEnableBargeIn} />
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Link href={`/dashboard/agents/${agentId}`}>
              <Button type="button" variant="ghost" className="text-[#A1A1AA]">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={saving}
              className="gradient-violet text-white min-w-[120px]"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
