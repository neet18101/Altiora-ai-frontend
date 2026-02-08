'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  PhoneIncoming, 
  PhoneOutgoing,
  Clock,
  Bot,
  User,
  DollarSign,
  Play,
  Pause,
  Download
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, CallDetail, Transcript } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

export default function CallDetailPage() {
  const params = useParams();
  const callId = params.id as string;
  const { session } = useAuth();
  const [call, setCall] = useState<CallDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const fetchCall = async () => {
      if (!session?.access_token) return;
      
      try {
        const response = await apiClient.getCall(session.access_token, callId);
        setCall(response.data);
      } catch (error) {
        toast.error('Failed to load call details');
      } finally {
        setLoading(false);
      }
    };

    fetchCall();
  }, [session?.access_token, callId]);

  const formatDuration = (secs?: number) => {
    if (!secs) return '-';
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (secs?: number) => {
    if (!secs) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date?: string) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!call) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#A1A1AA]">Call not found</p>
      </div>
    );
  }

  const sentimentColor = call.sentiment === 'positive' ? 'text-[#10B981]' : 
                          call.sentiment === 'negative' ? 'text-[#EF4444]' : 'text-[#A1A1AA]';

  return (
    <div className="min-h-screen">
      <TopBar 
        title="Call Details"
        subtitle={`Call from ${formatDate(call.started_at)}`}
        action={
          <Link href="/dashboard/calls">
            <Button variant="ghost" className="gap-2 text-[#A1A1AA] hover:text-white">
              <ArrowLeft className="w-4 h-4" />
              Back to Calls
            </Button>
          </Link>
        }
      />
      
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Call Info Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
              <h3 className="font-semibold text-white mb-6">Call Information</h3>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {call.direction === 'inbound' ? (
                    <div className="w-10 h-10 rounded-lg bg-[#10B981]/10 flex items-center justify-center">
                      <PhoneIncoming className="w-5 h-5 text-[#10B981]" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center">
                      <PhoneOutgoing className="w-5 h-5 text-[#3B82F6]" />
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-[#52525B]">Direction</p>
                    <p className="text-white capitalize">{call.direction}</p>
                  </div>
                </div>

                <div className="flex justify-between py-2 border-t border-[#27272A]">
                  <span className="text-[#52525B]">From</span>
                  <span className="text-white font-medium">{call.from_number}</span>
                </div>
                <div className="flex justify-between py-2 border-t border-[#27272A]">
                  <span className="text-[#52525B]">To</span>
                  <span className="text-white font-medium">{call.to_number}</span>
                </div>
                <div className="flex justify-between py-2 border-t border-[#27272A]">
                  <span className="text-[#52525B]">Agent</span>
                  <span className="text-white">{call.ai_agents?.name || '-'}</span>
                </div>
                <div className="flex justify-between py-2 border-t border-[#27272A]">
                  <span className="text-[#52525B]">Duration</span>
                  <span className="text-white">{formatDuration(call.duration_secs)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-t border-[#27272A]">
                  <span className="text-[#52525B]">Status</span>
                  <StatusBadge status={call.status} size="sm" />
                </div>
                {call.outcome && (
                  <div className="flex justify-between py-2 border-t border-[#27272A]">
                    <span className="text-[#52525B]">Outcome</span>
                    <span className="text-white capitalize">{call.outcome}</span>
                  </div>
                )}
                {call.sentiment && (
                  <div className="flex justify-between py-2 border-t border-[#27272A]">
                    <span className="text-[#52525B]">Sentiment</span>
                    <span className={`capitalize ${sentimentColor}`}>{call.sentiment}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#10B981]" />
                Cost Breakdown
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#52525B]">Twilio</span>
                  <span className="text-white">${(call.cost_twilio || 0).toFixed(4)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#52525B]">STT</span>
                  <span className="text-white">${(call.cost_stt || 0).toFixed(4)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#52525B]">LLM</span>
                  <span className="text-white">${(call.cost_llm || 0).toFixed(4)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#52525B]">TTS</span>
                  <span className="text-white">${(call.cost_tts || 0).toFixed(4)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#27272A] font-medium">
                  <span className="text-white">Total</span>
                  <span className="text-[#8B5CF6]">${(call.cost_total || 0).toFixed(4)}</span>
                </div>
              </div>
            </div>

            {/* Audio Player */}
            {call.recording_url && (
              <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                <h3 className="font-semibold text-white mb-4">Recording</h3>
                <audio ref={audioRef} src={call.recording_url} onEnded={() => setIsPlaying(false)} />
                <div className="flex items-center gap-3">
                  <Button 
                    onClick={toggleAudio}
                    className="w-10 h-10 rounded-full gradient-violet p-0"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </Button>
                  <div className="flex-1">
                    <p className="text-sm text-white">Audio Recording</p>
                    <p className="text-xs text-[#52525B]">{formatDuration(call.recording_duration_secs)}</p>
                  </div>
                  <a href={call.recording_url} download>
                    <Button variant="ghost" size="icon" className="text-[#A1A1AA] hover:text-white">
                      <Download className="w-4 h-4" />
                    </Button>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Transcript */}
          <div className="lg:col-span-2 bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
            <div className="p-6 border-b border-[#27272A]">
              <h3 className="font-semibold text-white">Transcript</h3>
              <p className="text-sm text-[#A1A1AA]">{call.call_transcripts?.length || 0} messages</p>
            </div>
            
            <ScrollArea className="h-[600px]">
              <div className="p-6 space-y-4">
                {(!call.call_transcripts || call.call_transcripts.length === 0) ? (
                  <div className="text-center py-12">
                    <p className="text-[#A1A1AA]">No transcript available</p>
                  </div>
                ) : (
                  call.call_transcripts.map((msg, index) => (
                    <div 
                      key={msg.id || index} 
                      className={`flex gap-3 ${msg.speaker === 'agent' ? 'flex-row-reverse' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        msg.speaker === 'agent' 
                          ? 'bg-[#8B5CF6]/20' 
                          : 'bg-[#27272A]'
                      }`}>
                        {msg.speaker === 'agent' 
                          ? <Bot className="w-4 h-4 text-[#8B5CF6]" />
                          : <User className="w-4 h-4 text-[#A1A1AA]" />
                        }
                      </div>
                      
                      <div className={`max-w-[80%] ${msg.speaker === 'agent' ? 'text-right' : ''}`}>
                        <div className={`inline-block rounded-2xl px-4 py-3 ${
                          msg.speaker === 'agent'
                            ? 'bg-[#8B5CF6] text-white rounded-tr-sm'
                            : 'bg-[#27272A] text-white rounded-tl-sm'
                        }`}>
                          <p className="text-sm">{msg.message}</p>
                        </div>
                        <div className={`flex items-center gap-2 mt-1 text-xs text-[#52525B] ${
                          msg.speaker === 'agent' ? 'justify-end' : ''
                        }`}>
                          <Clock className="w-3 h-3" />
                          <span>{formatTimestamp(msg.timestamp_secs)}</span>
                          {msg.confidence && (
                            <span className="text-[#3F3F46]">• {(msg.confidence * 100).toFixed(0)}% conf</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        {/* Summary */}
        {call.summary && (
          <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6">
            <h3 className="font-semibold text-white mb-3">Call Summary</h3>
            <p className="text-[#A1A1AA]">{call.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
