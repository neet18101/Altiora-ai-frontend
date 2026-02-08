'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { BusinessProvider, useBusiness } from '@/context/BusinessContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { CreateBusinessCard } from '@/components/CreateBusinessCard';

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { currentBusiness, loading, businesses } = useBusiness();

  // Show loading while fetching businesses
  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-[#8B5CF6] border-t-transparent rounded-full"
          />
          <p className="text-[#A1A1AA]">Loading...</p>
        </div>
      </div>
    );
  }

  // Show create business card if no business exists
  if (!loading && businesses.length === 0) {
    return (
      <div className="min-h-screen bg-[#09090B]">
        <CreateBusinessCard />
      </div>
    );
  }

  // Normal dashboard with sidebar
  return (
    <div className="min-h-screen bg-[#09090B]">
      <Sidebar />
      <main className="ml-64 min-h-screen">
        {children}
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-[#8B5CF6] border-t-transparent rounded-full"
          />
          <p className="text-[#A1A1AA]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <BusinessProvider>
      <DashboardContent>{children}</DashboardContent>
    </BusinessProvider>
  );
}
