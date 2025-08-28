import { useCallback } from 'react';
import { AgentSubmission, AgentSubmissionForm } from '@/lib/supabase';

/**
 * Custom hook for agent operations
 */
export const useAgents = () => {
  /**
   * Create a new agent submission
   */
  const createAgent = useCallback(async (data: AgentSubmissionForm & { status?: 'draft' | 'submitted' }) => {
    const response = await fetch('/api/agents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create agent');
    }

    return response.json();
  }, []);

  /**
   * Update an existing agent submission by ID
   */
  const updateAgent = useCallback(async (id: string, data: Partial<AgentSubmissionForm> & { status?: 'draft' | 'submitted' }) => {
    const response = await fetch(`/api/agents/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update agent');
    }

    return response.json();
  }, []);

  /**
   * Get a specific agent by ID
   */
  const getAgent = useCallback(async (id: string): Promise<{ data: AgentSubmission }> => {
    const response = await fetch(`/api/agents/${id}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch agent');
    }

    return response.json();
  }, []);

  /**
   * Get all agents
   */
  const getAgents = useCallback(async (): Promise<{ data: AgentSubmission[] }> => {
    const response = await fetch('/api/agents');

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch agents');
    }

    return response.json();
  }, []);

  /**
   * Delete an agent by ID
   */
  const deleteAgent = useCallback(async (id: string) => {
    const response = await fetch(`/api/agents/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete agent');
    }

    return response.json();
  }, []);

  return {
    createAgent,
    updateAgent,
    getAgent,
    getAgents,
    deleteAgent,
  };
};
