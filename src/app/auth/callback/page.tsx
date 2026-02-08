'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Sparkles, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AuthCallbackPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Confirming your email...');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get email from localStorage (saved during signup)
        const pendingEmail = localStorage.getItem('pendingEmail');
        const pendingBusinessName = localStorage.getItem('pendingBusinessName');

        // Check for Supabase auth tokens in URL hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        if (type === 'signup' && accessToken) {
          setMessage('Email confirmed! Setting up your account...');
          
          // Store the session
          const expiresIn = parseInt(hashParams.get('expires_in') || '3600');
          const sessionData = {
            access_token: accessToken,
            refresh_token: refreshToken || '',
            expires_at: Math.floor(Date.now() / 1000) + expiresIn
          };
          
          localStorage.setItem('altiora_session', JSON.stringify(sessionData));

          // Get user info
          try {
            const userResponse = await apiClient.getCurrentUser(accessToken);
            if (userResponse.success && userResponse.data) {
              localStorage.setItem('altiora_user', JSON.stringify({
                id: userResponse.data.id,
                email: userResponse.data.email,
                fullName: userResponse.data.fullName
              }));
            }
          } catch (err) {
            console.error('Failed to get user:', err);
          }

          // Create business if pending
          if (pendingBusinessName && accessToken) {
            try {
              setMessage('Creating your business...');
              await apiClient.createBusiness(accessToken, pendingBusinessName);
              localStorage.removeItem('pendingBusinessName');
            } catch (err) {
              console.error('Failed to create business:', err);
            }
          }

          // Clear pending items
          localStorage.removeItem('pendingEmail');

          setStatus('success');
          setMessage('Account confirmed successfully!');
          
          // Redirect to dashboard
          setTimeout(() => {
            router.push('/dashboard');
          }, 2000);
        } else if (type === 'recovery') {
          // Password reset flow
          setStatus('success');
          setMessage('Password reset link verified!');
          router.push('/auth/reset-password');
        } else {
          // No valid tokens
          setStatus('error');
          setMessage('Invalid or expired confirmation link');
        }
      } catch (err) {
        console.error('Callback error:', err);
        setStatus('error');
        setMessage('Something went wrong. Please try again.');
      }
    };

    handleCallback();
  }, [router, signIn]);

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-[#09090B]">
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 rounded-xl gradient-violet flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">Altiora AI</span>
        </div>

        {/* Status Icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
          style={{ 
            backgroundColor: status === 'loading' ? 'rgba(139, 92, 246, 0.2)' : 
                           status === 'success' ? 'rgba(34, 197, 94, 0.2)' : 
                           'rgba(239, 68, 68, 0.2)'
          }}>
          {status === 'loading' && <Loader2 className="w-10 h-10 text-[#8B5CF6] animate-spin" />}
          {status === 'success' && <CheckCircle className="w-10 h-10 text-[#22C55E]" />}
          {status === 'error' && <XCircle className="w-10 h-10 text-[#EF4444]" />}
        </div>

        <h1 className="text-2xl font-bold text-white mb-4">{message}</h1>

        {status === 'success' && (
          <p className="text-[#A1A1AA] mb-6">
            Redirecting you to your dashboard...
          </p>
        )}

        {status === 'error' && (
          <div className="space-y-4 mt-6">
            <Link href="/signup">
              <Button className="w-full h-12 gradient-violet hover:opacity-90 text-white">
                Try Again
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="w-full h-12 border-[#27272A] text-white hover:bg-[#27272A]">
                Back to Login
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
