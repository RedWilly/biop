'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Navigation from '@/components/Navigation';
import AgentsList from '@/components/AgentsList';

export default function AgentsPage() {
  const searchParams = useSearchParams();
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    // Show success message if redirected from successful submission
    if (searchParams.get('submitted') === 'true') {
      setShowSuccessMessage(true);
      // Hide message after 5 seconds
      const timer = setTimeout(() => {
        setShowSuccessMessage(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navigation />
      
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Message */}
          {showSuccessMessage && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Agent Submitted Successfully!
                  </h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>Your AI agent has been submitted to the Bio.xyz Launchpad Portal. It will be reviewed and may appear in the community showcase.</p>
                  </div>
                  <div className="mt-4">
                    <div className="-mx-2 -my-1.5 flex">
                      <button
                        type="button"
                        onClick={() => setShowSuccessMessage(false)}
                        className="bg-green-50 px-2 py-1.5 rounded-md text-sm font-medium text-green-800 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-50 focus:ring-green-600"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Page Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-100 font-mono tracking-wide mb-3">
              AI Agents Showcase
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Discover innovative AI agents submitted by the Bio.xyz community. 
              Each agent represents cutting-edge work in scientific AI and decentralized innovation.
            </p>
          </div>

          {/* Agents List */}
          <AgentsList />
        </div>
      </main>
    </div>
  );
}
