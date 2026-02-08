'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Bot, 
  Pencil, 
  Volume2, 
  Globe, 
  Cpu,
  Clock,
  MessageSquare,
  Plus,
  FileText,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient, Agent, Knowledge, Script } from '@/lib/api';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function AgentDetailPage() {
  const params = useParams();
  const agentId = params.id as string;
  const { session } = useAuth();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);

  // Knowledge form
  const [showKnowledgeDialog, setShowKnowledgeDialog] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [savingKnowledge, setSavingKnowledge] = useState(false);

  // Script form
  const [showScriptDialog, setShowScriptDialog] = useState(false);
  const [newScriptName, setNewScriptName] = useState('');
  const [newScriptContent, setNewScriptContent] = useState('');
  const [newScriptType, setNewScriptType] = useState('general');
  const [savingScript, setSavingScript] = useState(false);

  const fetchAgent = async () => {
    if (!session?.access_token) return;
    
    try {
      const response = await apiClient.getAgent(session.access_token, agentId);
      setAgent(response.data);
    } catch (error) {
      toast.error('Failed to load agent');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgent();
  }, [session?.access_token, agentId]);

  const handleAddKnowledge = async () => {
    if (!session?.access_token || !newQuestion || !newAnswer) {
      toast.error('Question and answer are required');
      return;
    }

    setSavingKnowledge(true);
    try {
      await apiClient.addKnowledge(session.access_token, agentId, {
        question: newQuestion,
        answer: newAnswer,
        category: newCategory || undefined,
      });
      toast.success('Knowledge added');
      setShowKnowledgeDialog(false);
      setNewQuestion('');
      setNewAnswer('');
      setNewCategory('');
      fetchAgent();
    } catch (error) {
      toast.error('Failed to add knowledge');
    } finally {
      setSavingKnowledge(false);
    }
  };

  const handleAddScript = async () => {
    if (!session?.access_token || !newScriptName || !newScriptContent) {
      toast.error('Name and content are required');
      return;
    }

    setSavingScript(true);
    try {
      await apiClient.addScript(session.access_token, agentId, {
        name: newScriptName,
        content: newScriptContent,
        script_type: newScriptType,
      });
      toast.success('Script added');
      setShowScriptDialog(false);
      setNewScriptName('');
      setNewScriptContent('');
      fetchAgent();
    } catch (error) {
      toast.error('Failed to add script');
    } finally {
      setSavingScript(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[#A1A1AA]">Agent not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar 
        title={agent.name}
        subtitle="Agent configuration and knowledge base"
        action={
          <div className="flex gap-2">
            <Link href="/dashboard/agents">
              <Button variant="ghost" className="gap-2 text-[#A1A1AA] hover:text-white">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
            <Link href={`/dashboard/agents/${agentId}/edit`}>
              <Button className="gap-2 bg-[#18181B] border border-[#27272A] text-white hover:bg-[#27272A]">
                <Pencil className="w-4 h-4" />
                Edit
              </Button>
            </Link>
          </div>
        }
      />

      <div className="p-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-[#18181B] border border-[#27272A] p-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-[#27272A]">Overview</TabsTrigger>
            <TabsTrigger value="knowledge" className="data-[state=active]:bg-[#27272A]">Knowledge Base</TabsTrigger>
            <TabsTrigger value="scripts" className="data-[state=active]:bg-[#27272A]">Scripts</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Agent Info Card */}
              <div className="lg:col-span-2 bg-[#18181B] rounded-xl border border-[#27272A] p-6">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-[#8B5CF6]/10 flex items-center justify-center">
                    <Bot className="w-8 h-8 text-[#8B5CF6]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">{agent.name}</h2>
                    <p className="text-[#A1A1AA]">{agent.description || 'No description'}</p>
                    <Badge className={agent.is_active 
                      ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20 mt-2'
                      : 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20 mt-2'
                    }>
                      {agent.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-white">System Prompt</h3>
                  <div className="bg-[#09090B] rounded-lg p-4 border border-[#27272A]">
                    <p className="text-sm text-[#A1A1AA] whitespace-pre-wrap">{agent.system_prompt}</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="font-medium text-white">Greeting Message</h3>
                  <div className="bg-[#09090B] rounded-lg p-4 border border-[#27272A]">
                    <p className="text-sm text-[#A1A1AA]">{agent.greeting_message}</p>
                  </div>
                </div>
              </div>

              {/* Config Card */}
              <div className="bg-[#18181B] rounded-xl border border-[#27272A] p-6 space-y-6">
                <h3 className="font-medium text-white">Configuration</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-[#8B5CF6]" />
                    <div>
                      <p className="text-xs text-[#52525B]">Voice</p>
                      <p className="text-sm text-white">{agent.voice_id?.slice(0, 12)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-[#3B82F6]" />
                    <div>
                      <p className="text-xs text-[#52525B]">Language</p>
                      <p className="text-sm text-white">{agent.language?.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Cpu className="w-5 h-5 text-[#10B981]" />
                    <div>
                      <p className="text-xs text-[#52525B]">Model</p>
                      <p className="text-sm text-white">{agent.llm_model}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-[#F59E0B]" />
                    <div>
                      <p className="text-xs text-[#52525B]">Max Duration</p>
                      <p className="text-sm text-white">{agent.max_call_duration_secs}s</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#27272A] space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#52525B]">Temperature</span>
                    <span className="text-white">{agent.temperature}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#52525B]">Max Tokens</span>
                    <span className="text-white">{agent.max_tokens}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#52525B]">Voice Speed</span>
                    <span className="text-white">{agent.voice_speed}x</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#52525B]">Barge-In</span>
                    <span className="text-white">{agent.enable_barge_in ? 'Enabled' : 'Disabled'}</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Knowledge Base Tab */}
          <TabsContent value="knowledge">
            <div className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
              <div className="p-6 border-b border-[#27272A] flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Knowledge Base</h3>
                  <p className="text-sm text-[#A1A1AA]">FAQ and common questions the agent can answer</p>
                </div>
                <Dialog open={showKnowledgeDialog} onOpenChange={setShowKnowledgeDialog}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white">
                      <Plus className="w-4 h-4" />
                      Add Knowledge
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#18181B] border-[#27272A]">
                    <DialogHeader>
                      <DialogTitle className="text-white">Add Knowledge</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label className="text-[#A1A1AA]">Question</Label>
                        <Input
                          placeholder="What's your return policy?"
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                          className="bg-[#09090B] border-[#27272A] text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#A1A1AA]">Answer</Label>
                        <Textarea
                          placeholder="We offer 30-day returns..."
                          value={newAnswer}
                          onChange={(e) => setNewAnswer(e.target.value)}
                          rows={4}
                          className="bg-[#09090B] border-[#27272A] text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#A1A1AA]">Category (optional)</Label>
                        <Input
                          placeholder="Returns, Shipping, etc."
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          className="bg-[#09090B] border-[#27272A] text-white"
                        />
                      </div>
                      <Button 
                        onClick={handleAddKnowledge}
                        disabled={savingKnowledge}
                        className="w-full gradient-violet text-white"
                      >
                        {savingKnowledge ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Knowledge'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {(!agent.agent_knowledge || agent.agent_knowledge.length === 0) ? (
                <div className="p-12 text-center">
                  <MessageSquare className="w-12 h-12 text-[#27272A] mx-auto mb-4" />
                  <p className="text-[#A1A1AA]">No knowledge entries yet</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#27272A] hover:bg-transparent">
                      <TableHead className="text-[#A1A1AA]">Question</TableHead>
                      <TableHead className="text-[#A1A1AA]">Answer</TableHead>
                      <TableHead className="text-[#A1A1AA]">Category</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agent.agent_knowledge.map((k) => (
                      <TableRow key={k.id} className="border-[#27272A]">
                        <TableCell className="text-white font-medium">{k.question}</TableCell>
                        <TableCell className="text-[#A1A1AA] max-w-md truncate">{k.answer}</TableCell>
                        <TableCell>
                          {k.category && (
                            <Badge variant="outline" className="bg-[#27272A] text-[#A1A1AA] border-[#3F3F46]">
                              {k.category}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>

          {/* Scripts Tab */}
          <TabsContent value="scripts">
            <div className="bg-[#18181B] rounded-xl border border-[#27272A] overflow-hidden">
              <div className="p-6 border-b border-[#27272A] flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">Scripts</h3>
                  <p className="text-sm text-[#A1A1AA]">Pre-defined responses and conversation flows</p>
                </div>
                <Dialog open={showScriptDialog} onOpenChange={setShowScriptDialog}>
                  <DialogTrigger asChild>
                    <Button className="gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white">
                      <Plus className="w-4 h-4" />
                      Add Script
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#18181B] border-[#27272A]">
                    <DialogHeader>
                      <DialogTitle className="text-white">Add Script</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label className="text-[#A1A1AA]">Script Name</Label>
                        <Input
                          placeholder="Welcome Script"
                          value={newScriptName}
                          onChange={(e) => setNewScriptName(e.target.value)}
                          className="bg-[#09090B] border-[#27272A] text-white"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[#A1A1AA]">Content</Label>
                        <Textarea
                          placeholder="The script content..."
                          value={newScriptContent}
                          onChange={(e) => setNewScriptContent(e.target.value)}
                          rows={6}
                          className="bg-[#09090B] border-[#27272A] text-white"
                        />
                      </div>
                      <Button 
                        onClick={handleAddScript}
                        disabled={savingScript}
                        className="w-full gradient-violet text-white"
                      >
                        {savingScript ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Script'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {(!agent.agent_scripts || agent.agent_scripts.length === 0) ? (
                <div className="p-12 text-center">
                  <FileText className="w-12 h-12 text-[#27272A] mx-auto mb-4" />
                  <p className="text-[#A1A1AA]">No scripts yet</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="border-[#27272A] hover:bg-transparent">
                      <TableHead className="text-[#A1A1AA]">Name</TableHead>
                      <TableHead className="text-[#A1A1AA]">Type</TableHead>
                      <TableHead className="text-[#A1A1AA]">Content Preview</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agent.agent_scripts.map((s) => (
                      <TableRow key={s.id} className="border-[#27272A]">
                        <TableCell className="text-white font-medium">{s.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-[#27272A] text-[#A1A1AA] border-[#3F3F46]">
                            {s.script_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[#A1A1AA] max-w-md truncate">{s.content}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
