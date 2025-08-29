'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import AgentSubmissionPortal from '@/components/AgentSubmissionPortal';
import { AgentSubmissionForm as FormData } from '@/lib/supabase';
import { useAgents } from '@/hooks/useAgents';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { createAgent } = useAgents();

  /**
   * Handles form submission for new agent
   */
  const handleSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await createAgent({ ...data, status: 'submitted' });
      router.push('/agents?submitted=true');
    } catch (error) {
      console.error('Submission error:', error);
      alert(error instanceof Error ? error.message : 'Failed to submit agent');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navigation />

      <main className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Submission Form */}
          <AgentSubmissionPortal
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
}
