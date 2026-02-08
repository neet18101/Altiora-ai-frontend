'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function CreateBusinessCard() {
  const { session } = useAuth();
  const { refreshBusinesses } = useBusiness();
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessName.trim()) {
      toast.error('Please enter a business name');
      return;
    }

    if (!session?.access_token) {
      toast.error('Please login first');
      return;
    }

    setLoading(true);
    try {
      await apiClient.createBusiness(session.access_token, businessName);
      toast.success('Business created successfully!');
      await refreshBusinesses();
    } catch (error) {
      console.error('Failed to create business:', error);
      toast.error('Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen flex items-center justify-center p-8"
    >
      <div className="w-full max-w-md">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#18181B] rounded-2xl border border-[#27272A] p-8 relative overflow-hidden"
        >
          {/* Background gradient */}
          <motion.div 
            className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/10 to-transparent"
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          
          <div className="relative z-10">
            {/* Icon */}
            <motion.div 
              className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] flex items-center justify-center shadow-lg shadow-[#8B5CF6]/25"
              animate={{ 
                y: [0, -5, 0],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Building2 className="w-8 h-8 text-white" />
            </motion.div>

            <h1 className="text-2xl font-bold text-white text-center mb-2">
              Create Your Business
            </h1>
            <p className="text-[#A1A1AA] text-center mb-8">
              Set up your business to start using AI agents for voice calls
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="businessName" className="text-white">
                  Business Name
                </Label>
                <Input
                  id="businessName"
                  type="text"
                  placeholder="Acme Corporation"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="h-12 bg-[#09090B] border-[#27272A] text-white placeholder:text-[#52525B] focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                  disabled={loading}
                />
              </div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-[#8B5CF6]/25 hover:opacity-90"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Create Business
                    </>
                  )}
                </Button>
              </motion.div>
            </form>

            <p className="text-[#71717A] text-sm text-center mt-6">
              You can update your business details later in settings
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
