'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, Mail, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ConfirmEmailPage() {
  const [email, setEmail] = useState('');

  useEffect(() => {
    const pendingEmail = localStorage.getItem('pendingEmail');
    if (pendingEmail) {
      setEmail(pendingEmail);
    }
  }, []);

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

        {/* Email Icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center">
          <Mail className="w-10 h-10 text-[#8B5CF6]" />
        </div>

        <h1 className="text-3xl font-bold text-white mb-4">Check your email</h1>
        
        <p className="text-[#A1A1AA] mb-2">
          We&apos;ve sent a confirmation link to:
        </p>
        
        {email && (
          <p className="text-white font-medium mb-6">{email}</p>
        )}
        
        <p className="text-[#71717A] text-sm mb-8">
          Click the link in your email to confirm your account and complete signup.
        </p>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A]">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-[#22C55E] mt-0.5" />
              <div className="text-left">
                <p className="text-white font-medium">What happens next?</p>
                <p className="text-[#A1A1AA] text-sm mt-1">
                  After confirming your email, you&apos;ll be automatically redirected to complete your account setup.
                </p>
              </div>
            </div>
          </div>

          <p className="text-[#71717A] text-sm">
            Didn&apos;t receive the email? Check your spam folder or{' '}
            <Link href="/signup" className="text-[#8B5CF6] hover:text-[#A78BFA]">
              try again
            </Link>
          </p>

          <Link href="/login">
            <Button variant="outline" className="w-full h-12 border-[#27272A] text-white hover:bg-[#27272A]">
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
