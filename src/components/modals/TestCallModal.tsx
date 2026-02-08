'use client';

import { useState, useEffect } from 'react';
import { Phone, X, Loader2, CheckCircle, AlertCircle, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiClient, Agent } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface TestCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
}

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91', name: 'India' },
  { code: '+1', label: 'US +1', name: 'USA' },
  { code: '+44', label: 'UK +44', name: 'UK' },
  { code: '+971', label: 'AE +971', name: 'UAE' },
  { code: '+65', label: 'SG +65', name: 'Singapore' },
  { code: '+61', label: 'AU +61', name: 'Australia' },
  { code: '+49', label: 'DE +49', name: 'Germany' },
  { code: '+33', label: 'FR +33', name: 'France' },
  { code: '+81', label: 'JP +81', name: 'Japan' },
  { code: '+86', label: 'CN +86', name: 'China' },
];

export function TestCallModal({ isOpen, onClose, businessId }: TestCallModalProps) {
  const { session } = useAuth();
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'ringing' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (isOpen && session?.access_token) {
      loadAgents();
      // Reset state when modal opens
      setCallStatus('idle');
      setStatusMessage('');
    }
  }, [isOpen, session]);

  const loadAgents = async () => {
    try {
      const response = await apiClient.getAgents(session!.access_token, businessId);
      if (response.success) {
        setAgents(response.data.filter(a => a.is_active));
        if (response.data.length > 0) {
          setSelectedAgent(response.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load agents:', err);
    }
  };

  const handleCall = async () => {
    if (!phoneNumber || !selectedAgent) {
      setStatusMessage('Please enter a phone number and select an agent');
      setCallStatus('error');
      return;
    }

    // Format phone number with country code
    const formattedNumber = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;

    setLoading(true);
    setCallStatus('calling');
    setStatusMessage('Initiating call...');

    try {
      const response = await apiClient.triggerCall(session!.access_token, {
        to_number: formattedNumber,
        business_id: businessId,
        agent_id: selectedAgent,
      });

      if (response.success) {
        setCallStatus('ringing');
        setStatusMessage(`Calling ${formattedNumber}...`);
        
        // After a moment, show success
        setTimeout(() => {
          setCallStatus('success');
          setStatusMessage('Call connected! AI agent is now speaking.');
        }, 2000);
        
        // Close modal after showing success
        setTimeout(() => {
          onClose();
          setCallStatus('idle');
          setPhoneNumber('');
        }, 5000);
      } else {
        throw new Error('Failed to initiate call');
      }
    } catch (err) {
      setCallStatus('error');
      setStatusMessage(err instanceof Error ? err.message : 'Failed to initiate call');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Show calling animation view
  if (callStatus === 'calling' || callStatus === 'ringing' || callStatus === 'success') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
        
        <div className="relative bg-gradient-to-b from-[#18181B] to-[#09090B] border border-[#27272A] rounded-2xl w-full max-w-sm mx-4 p-8 shadow-2xl text-center">
          {/* Calling Animation */}
          <div className="relative mb-6">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
              callStatus === 'success' ? 'bg-[#10B981]/20' : 'bg-[#8B5CF6]/20'
            }`}>
              <div className={`absolute w-24 h-24 rounded-full ${
                callStatus === 'success' ? 'bg-[#10B981]/10' : 'bg-[#8B5CF6]/10'
              } animate-ping`} />
              {callStatus === 'success' ? (
                <CheckCircle className="w-12 h-12 text-[#10B981]" />
              ) : (
                <PhoneCall className="w-12 h-12 text-[#8B5CF6] animate-pulse" />
              )}
            </div>
          </div>

          {/* Status */}
          <h3 className="text-xl font-semibold text-white mb-2">
            {callStatus === 'calling' && 'Initiating Call...'}
            {callStatus === 'ringing' && 'Calling...'}
            {callStatus === 'success' && 'Connected!'}
          </h3>
          
          <p className="text-[#A1A1AA] mb-4">{statusMessage}</p>
          
          {/* Phone Number Display */}
          <div className="bg-[#27272A]/50 rounded-lg px-4 py-3 mb-6">
            <p className="text-lg font-mono text-white">{countryCode} {phoneNumber}</p>
          </div>

          {/* Cancel Button */}
          {callStatus !== 'success' && (
            <Button
              variant="outline"
              onClick={() => {
                setCallStatus('idle');
                setLoading(false);
                onClose();
              }}
              className="border-[#EF4444]/50 text-[#EF4444] hover:bg-[#EF4444]/10"
            >
              Cancel Call
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-[#18181B] border border-[#27272A] rounded-xl w-full max-w-md mx-4 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8B5CF6]/20 flex items-center justify-center">
              <Phone className="w-5 h-5 text-[#8B5CF6]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Make Test Call</h2>
              <p className="text-sm text-[#A1A1AA]">Test your AI agent with a real call</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-[#A1A1AA] hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <Label className="text-[#A1A1AA] mb-2 block">Phone Number</Label>
            <div className="flex gap-2">
              {/* Country Code Selector */}
              <Select value={countryCode} onValueChange={setCountryCode} disabled={loading}>
                <SelectTrigger className="w-[120px] bg-[#09090B] border-[#27272A] text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#18181B] border-[#27272A] z-[100]">
                  {COUNTRY_CODES.map((cc) => (
                    <SelectItem key={cc.code} value={cc.code} className="text-white hover:bg-[#27272A]">
                      {cc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* Phone Number Input */}
              <Input
                type="tel"
                placeholder="98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="flex-1 bg-[#09090B] border-[#27272A] text-white"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <Label className="text-[#A1A1AA] mb-2 block">Select Agent</Label>
            <Select value={selectedAgent} onValueChange={setSelectedAgent} disabled={loading}>
              <SelectTrigger className="bg-[#09090B] border-[#27272A] text-white">
                <SelectValue placeholder={agents.length === 0 ? "Loading agents..." : "Select an agent"} />
              </SelectTrigger>
              <SelectContent className="bg-[#18181B] border-[#27272A] z-[100]">
                {agents.length === 0 ? (
                  <div className="p-2 text-sm text-[#71717A]">No agents found. Create one first.</div>
                ) : (
                  agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id} className="text-white hover:bg-[#27272A] cursor-pointer">
                      {agent.name} {agent.personality ? `(${agent.personality})` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Error Message */}
          {callStatus === 'error' && (
            <div className="p-3 rounded-lg flex items-center gap-2 bg-[#EF4444]/10 text-[#EF4444]">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{statusMessage}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-[#27272A] text-white hover:bg-[#27272A]"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCall}
              disabled={loading || !phoneNumber || !selectedAgent}
              className="flex-1 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Calling...
                </>
              ) : (
                <>
                  <Phone className="w-4 h-4 mr-2" />
                  Call Now
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
