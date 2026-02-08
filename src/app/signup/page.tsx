'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, Mail, Lock, User, Building2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signIn, session } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!fullName || !businessName || !email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      // Sign up with backend API
      const { error, needsConfirmation } = await signUp(email, password, { full_name: fullName });
      
      if (error) {
        toast.error(error);
        setLoading(false);
        return;
      }

      // Store business name for later (after email confirmation)
      localStorage.setItem('pendingBusinessName', businessName);
      localStorage.setItem('pendingEmail', email);

      // Show success message - user needs to confirm email
      toast.success('Account created! Please check your email to confirm.');
      router.push('/auth/confirm-email');
    } catch (err: unknown) {
      console.error('Signup error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create account';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#3B82F6]" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-white">Altiora AI</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Start Your AI<br />Calling Journey
          </h1>
          <p className="text-xl text-white/80 max-w-md">
            Join thousands of businesses automating their customer communications 
            with intelligent AI voice agents.
          </p>
          
          <div className="mt-16 grid grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
              <div className="text-4xl font-bold text-white mb-2">50+</div>
              <p className="text-white/80">Free minutes/month</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
              <div className="text-4xl font-bold text-white mb-2">24/7</div>
              <p className="text-white/80">Always available</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
              <div className="text-4xl font-bold text-white mb-2">99%</div>
              <p className="text-white/80">Uptime guaranteed</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
              <div className="text-4xl font-bold text-white mb-2">5min</div>
              <p className="text-white/80">Setup time</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#09090B]">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-12 h-12 rounded-xl gradient-violet flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">Altiora AI</span>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Create account</h2>
            <p className="text-[#A1A1AA]">Get started with your free account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-[#A1A1AA]">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1A1AA]" />
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-11 h-12 bg-[#18181B] border-[#27272A] text-white placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessName" className="text-[#A1A1AA]">Business Name</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1A1AA]" />
                <Input
                  id="businessName"
                  type="text"
                  placeholder="Acme Inc"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="pl-11 h-12 bg-[#18181B] border-[#27272A] text-white placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#A1A1AA]">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1A1AA]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 bg-[#18181B] border-[#27272A] text-white placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#A1A1AA]">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A1A1AA]" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 h-12 bg-[#18181B] border-[#27272A] text-white placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                />
              </div>
              <p className="text-xs text-[#52525B]">Must be at least 6 characters</p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 gradient-violet hover:opacity-90 text-white font-medium text-base"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-[#A1A1AA]">
            Already have an account?{' '}
            <Link href="/login" className="text-[#8B5CF6] hover:text-[#A78BFA] font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
