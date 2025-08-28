'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AgentSubmissionForm from '@/components/AgentSubmissionForm';
import { AgentSubmissionForm as FormData, AgentSubmission } from '@/lib/supabase';
import { useAgents } from '@/hooks/useAgents';

/**
 * Example component showing how to edit an existing agent
 */
export default function EditAgentExample({ agentId }: { agentId: string }) {
  const [agent, setAgent] = useState<AgentSubmission | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAgent, setIsLoadingAgent] = useState(true);
  const router = useRouter();
  const { getAgent, updateAgent } = useAgents();

  useEffect(() => {
    const loadAgent = async () => {
      try {
        const result = await getAgent(agentId);
        setAgent(result.data);
      } catch (error) {
        console.error('Failed to load agent:', error);
        alert('Failed to load agent data');
      } finally {
        setIsLoadingAgent(false);
      }
    };

    loadAgent();
  }, [agentId, getAgent]);

  const handleSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      await updateAgent(agentId, { ...data, status: 'submitted' });
      router.push('/agents?updated=true');
    } catch (error) {
      console.error('Update error:', error);
      alert(error instanceof Error ? error.message : 'Failed to update agent');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDraft = async (data: FormData) => {
    try {
      await updateAgent(agentId, { ...data, status: 'draft' });
    } catch (error) {
      console.error('Draft save error:', error);
      throw error;
    }
  };

  if (isLoadingAgent) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Agent Not Found</h2>
        <p className="text-gray-600">The agent you're trying to edit could not be found.</p>
      </div>
    );
  }

  return (
    <AgentSubmissionForm
      onSubmit={handleSubmit}
      onSaveDraft={handleSaveDraft}
      initialData={{
        agent_name: agent.agent_name,
        short_description: agent.short_description,
        image_url: agent.image_url,
        github_link: agent.github_link,
        demo_link: agent.demo_link,
        metadata: agent.metadata
      }}
      isLoading={isLoading}
      editMode={true}
      agentId={agentId}
    />
  );
}
