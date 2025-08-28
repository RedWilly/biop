'use client';

import { useState, useEffect, useCallback } from 'react';
import { AgentSubmission } from '@/lib/supabase';
import { useAgents } from '@/hooks/useAgents';

interface AgentsListProps {
  showDrafts?: boolean;
}

/**
 * Component to display a list of submitted AI agents
 */
export default function AgentsList({ showDrafts = false }: AgentsListProps) {
  const [agents, setAgents] = useState<AgentSubmission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getAgents } = useAgents();

  /**
   * Fetches agents from the API
   */
  const fetchAgents = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await getAgents();

      const filteredAgents = showDrafts
        ? result.data
        : result.data.filter((agent: AgentSubmission) => agent.status === 'submitted');

      setAgents(filteredAgents);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [getAgents, showDrafts]);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  /**
   * Formats date for display
   */
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };



  /**
   * Truncates text to specified length
   */
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="border rounded-lg p-4">
                  <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Agents</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchAgents}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {showDrafts ? 'All Submissions' : 'Submitted AI Agents'}
              </h2>
              <p className="text-gray-600 mt-1">
                {agents.length} {agents.length === 1 ? 'agent' : 'agents'} found
              </p>
            </div>
            <button
              onClick={fetchAgents}
              className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Refresh
            </button>
          </div>
        </div>

        {agents.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Agents Found</h3>
            <p className="text-gray-600">
              {showDrafts
                ? 'No agent submissions have been created yet.'
                : 'No agents have been submitted yet. Be the first to submit your AI agent!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div key={agent.id} className="group relative bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                {/* Card Header with Image Background */}
                <div className="relative h-32 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 overflow-hidden">
                  {agent.image_url ? (
                    <img
                      src={agent.image_url}
                      alt={`${agent.agent_name} background`}
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500" />
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      agent.status === 'submitted'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {agent.status}
                    </span>
                  </div>

                  {/* Agent Avatar */}
                  <div className="absolute -bottom-6 left-4">
                    {agent.image_url ? (
                      <img
                        src={agent.image_url}
                        alt={`${agent.agent_name} logo`}
                        className="w-12 h-12 rounded-lg border-2 border-white shadow-lg object-cover bg-white"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          if (nextElement) {
                            nextElement.style.display = 'flex';
                          }
                        }}
                      />
                    ) : null}
                    <div className={`w-12 h-12 rounded-lg border-2 border-white shadow-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center ${agent.image_url ? 'hidden' : 'flex'}`}>
                      <span className="text-white font-bold text-lg">
                        {agent.agent_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="pt-8 p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {agent.agent_name}
                  </h3>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {truncateText(agent.short_description, 120)}
                  </p>

                  {/* Links */}
                  <div className="flex gap-3 mb-4">
                    {agent.github_link && (
                      <a
                        href={agent.github_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                      >
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                        </svg>
                        GitHub
                      </a>
                    )}
                    {agent.demo_link && (
                      <a
                        href={agent.demo_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-xs px-2 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
                      >
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Demo
                      </a>
                    )}
                  </div>

                  {/* Metadata Tags */}
                  {agent.metadata?.tags && agent.metadata.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {agent.metadata.tags.slice(0, 3).map((tag: string, index: number) => (
                        <span key={index} className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full">
                          {tag}
                        </span>
                      ))}
                      {agent.metadata.tags.length > 3 && (
                        <span className="text-xs px-2 py-1 bg-gray-50 text-gray-500 rounded-full">
                          +{agent.metadata.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="text-xs text-gray-500 border-t border-gray-100 pt-3">
                    <span>Created: {formatDate(agent.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
