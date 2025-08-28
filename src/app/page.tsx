'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import AgentSubmissionForm from '@/components/AgentSubmissionForm';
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

  /**
   * Handles saving draft
   */
  const handleSaveDraft = async (data: FormData) => {
    try {
      await createAgent({ ...data, status: 'draft' });
    } catch (error) {
      console.error('Draft save error:', error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Launch Your AI Agent on Bio.xyz
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Submit your AI agent to the Bio.xyz Launchpad Portal. Join the community of builders
              creating the future of scientific innovation through decentralized AI.
            </p>
          </div>

          {/* Submission Form */}
          <AgentSubmissionForm
            onSubmit={handleSubmit}
            onSaveDraft={handleSaveDraft}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  );
}
