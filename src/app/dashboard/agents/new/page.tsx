'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient } from '@/lib/api';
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

export default function NewAgentPage() {
  const { session } = useAuth();
  const { currentBusiness } = useBusiness();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState(
    `You are a helpful AI assistant for a business. Be professional, friendly, and concise. 
Answer questions about the business and help customers with their inquiries.
If you don't know something, politely say so and offer to connect them with a human representative.`
  );
  const [greetingMessage, setGreetingMessage] = useState('Hello! Thank you for calling. How can I help you today?');
  const [voiceId, setVoiceId] = useState('21m00Tcm4TlvDq8ikWAM');
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [language, setLanguage] = useState('en');
  const [llmModel, setLlmModel] = useState('llama3.2:3b');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(256);
  const [maxCallDuration, setMaxCallDuration] = useState(600);
  const [silenceTimeout, setSilenceTimeout] = useState(10);
  const [enableBargeIn, setEnableBargeIn] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !systemPrompt) {
      toast.error('Name and system prompt are required');
      return;
    }

    if (!session?.access_token || !currentBusiness?.id) {
      toast.error('Please select a business first');
      return;
    }

    setLoading(true);
    
    try {
      await apiClient.createAgent(session.access_token, {
        business_id: currentBusiness.id,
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
      });
      
      toast.success('Agent created successfully!');
      router.push('/dashboard/agents');
    } catch (error) {
      toast.error('Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar 
        title="Create Agent" 
        subtitle="Set up a new AI voice agent"
        action={
          <Link href="/dashboard/agents">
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
                  placeholder="e.g., Customer Support Agent"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="text-[#A1A1AA]">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of this agent"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-[#09090B] border-[#27272A] text-white"
                />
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
                  placeholder="Define the agent's personality, role, and behavior..."
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  rows={6}
                  className="bg-[#09090B] border-[#27272A] text-white resize-none"
                />
                <p className="text-xs text-[#52525B]">This defines how the AI agent should behave and respond</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="greeting" className="text-[#A1A1AA]">Greeting Message</Label>
                <Textarea
                  id="greeting"
                  placeholder="What the agent says when answering a call..."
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
                <p className="text-xs text-[#52525B]">Lower = more focused, Higher = more creative</p>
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
                  <p className="text-xs text-[#52525B]">Allow caller to interrupt the AI</p>
                </div>
                <Switch
                  checked={enableBargeIn}
                  onCheckedChange={setEnableBargeIn}
                />
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Link href="/dashboard/agents">
              <Button type="button" variant="ghost" className="text-[#A1A1AA]">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={loading}
              className="gradient-violet text-white min-w-[120px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Agent'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
