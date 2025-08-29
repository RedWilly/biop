'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AgentSubmissionForm as FormData } from '@/lib/supabase';

interface AgentSubmissionPortalProps {
  onSubmit: (data: FormData) => Promise<void>;
  initialData?: Partial<FormData>;
  isLoading?: boolean;
}

interface FormErrors {
  agent_name?: string;
  short_description?: string;
  image_url?: string;
  github_link?: string;
  demo_link?: string;
  links?: string;
}

type Step = 'welcome' | 'basic-info' | 'description' | 'links' | 'image' | 'review' | 'success';

/**
 * Multi-step portal-style agent submission experience
 */
export default function AgentSubmissionPortal({
  onSubmit,
  initialData,
  isLoading = false
}: AgentSubmissionPortalProps) {
  const [currentStep, setCurrentStep] = useState<Step>('welcome');
  const [formData, setFormData] = useState<FormData>({
    agent_name: initialData?.agent_name || '',
    short_description: initialData?.short_description || '',
    image_url: initialData?.image_url || '',
    github_link: initialData?.github_link || '',
    demo_link: initialData?.demo_link || ''
  });

  const [errors, setErrors] = useState<FormErrors>({});

  /**
   * Step configuration with titles and descriptions
   */
  const stepConfig = {
    welcome: {
      title: 'Submit your AI agent',
      subtitle: 'A clear, guided submission flow',
      description: 'Complete a few short steps to publish your agent to the Bio.xyz gallery.',
      icon: ''
    },
    'basic-info': {
      title: 'Basic details',
      subtitle: 'Name your agent',
      description: 'Use a concise, recognizable name.',
      icon: ''
    },
    description: {
      title: 'Overview',
      subtitle: 'Describe what it does',
      description: 'Write 1–3 sentences about the problem it solves and how it helps.',
      icon: ''
    },
    links: {
      title: 'Links',
      subtitle: 'GitHub or demo',
      description: 'Provide at least one link so others can review or try your work.',
      icon: ''
    },
    image: {
      title: 'Image (optional)',
      subtitle: 'Add a visual',
      description: 'A logo or screenshot helps your agent stand out.',
      icon: ''
    },
    review: {
      title: 'Review',
      subtitle: 'Confirm details',
      description: 'Double-check your information before submitting.',
      icon: ''
    },
    success: {
      title: 'Submitted',
      subtitle: 'Your agent is live',
      description: 'Thanks for contributing to Bio.xyz.',
      icon: ''
    }
  };


  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isValidGitHubUrl = (url: string): boolean => {
    return isValidUrl(url) && url.includes('github.com');
  };

  /**
   * Validates current step
   */
  const validateCurrentStep = (): boolean => {
    const newErrors: FormErrors = {};

    switch (currentStep) {
      case 'basic-info':
        if (!formData.agent_name.trim()) {
          newErrors.agent_name = 'Agent name is required';
        } else if (formData.agent_name.length < 2) {
          newErrors.agent_name = 'Agent name must be at least 2 characters';
        } else if (formData.agent_name.length > 100) {
          newErrors.agent_name = 'Agent name must be less than 100 characters';
        }
        break;

      case 'description':
        if (!formData.short_description.trim()) {
          newErrors.short_description = 'Description is required';
        } else if (formData.short_description.length < 10) {
          newErrors.short_description = 'Description must be at least 10 characters';
        } else if (formData.short_description.length > 500) {
          newErrors.short_description = 'Description must be less than 500 characters';
        }
        break;

      case 'links':
        if (formData.github_link && formData.github_link.trim() && !isValidGitHubUrl(formData.github_link)) {
          newErrors.github_link = 'Please enter a valid GitHub URL';
        }
        if (formData.demo_link && formData.demo_link.trim() && !isValidUrl(formData.demo_link)) {
          newErrors.demo_link = 'Please enter a valid URL';
        }
        const hasGithubLink = formData.github_link && formData.github_link.trim();
        const hasDemoLink = formData.demo_link && formData.demo_link.trim();
        if (!hasGithubLink && !hasDemoLink) {
          newErrors.links = 'Please provide at least one link (GitHub or Demo)';
        }
        break;

      case 'image':
        if (formData.image_url && formData.image_url.trim() && !isValidUrl(formData.image_url)) {
          newErrors.image_url = 'Please enter a valid image URL';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleInputChange = (field: keyof FormData, value: string) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);

    if (field !== 'metadata' && errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }

    if ((field === 'github_link' || field === 'demo_link') && errors.links) {
      setErrors(prev => ({ ...prev, links: undefined }));
    }
  };


  const nextStep = () => {
    if (validateCurrentStep()) {
      const steps: Step[] = ['welcome', 'basic-info', 'description', 'links', 'image', 'review', 'success'];
      const currentIndex = steps.indexOf(currentStep);
      if (currentIndex < steps.length - 1) {
        setCurrentStep(steps[currentIndex + 1]);
      }
    }
  };

  const prevStep = () => {
    const steps: Step[] = ['welcome', 'basic-info', 'description', 'links', 'image', 'review', 'success'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const handleSubmit = async () => {
    try {
      await onSubmit(formData);
      setCurrentStep('success');
    } catch (error) {
      console.error('Submission failed:', error);
    }
  };

  /**
   * Progress calculation
   */
  const getProgress = (): number => {
    const steps: Step[] = ['welcome', 'basic-info', 'description', 'links', 'image', 'review', 'success'];
    const currentIndex = steps.indexOf(currentStep);
    return ((currentIndex + 1) / steps.length) * 100;
  };

  const config = stepConfig[currentStep];

  /**
   * Close the submission flow and navigate away
   */
  const router = useRouter();
  const handleClose = () => {
    router.push('/agents');
  };

  /**
   * Keyboard shortcuts: Enter to Next==submit, Esc to back
   */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (target as any)?.isContentEditable;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (currentStep === 'welcome') handleClose();
        else if (currentStep !== 'success') prevStep();
      } else if (e.key === 'Enter' && !isTyping) {
        e.preventDefault();
        if (currentStep === 'review') handleSubmit();
        else if (currentStep !== 'success') nextStep();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStep]);

  return (
    <div className="w-full text-slate-100">
      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-800">
        <div
          className="h-full bg-emerald-600 transition-all duration-500 ease-out"
          style={{ width: `${getProgress()}%` }}
        />
      </div>

      <div className="h-full flex items-center justify-center p-6">
        <div className="w-full max-w-5xl relative">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-wide text-white font-mono mb-3">{config.title}</h1>
            <h2 className="text-base md:text-lg text-slate-400 font-mono mb-2">{config.subtitle}</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">{config.description}</p>
          </div>

          <div className="bg-slate-900/70 backdrop-blur rounded-2xl border border-slate-800 p-12 md:p-16 mb-4 min-h-[380px]">
            {currentStep === 'welcome' && (
              <div className="text-center mt-20 md:mt-24">
                <button
                  onClick={nextStep}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
                >
                  Start submission
                </button>
              </div>
            )}

            {currentStep === 'basic-info' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-medium text-slate-200 mb-3">
                    What's your agent's name? *
                  </label>
                  <input
                    type="text"
                    value={formData.agent_name}
                    onChange={(e) => handleInputChange('agent_name', e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-xl text-gray-900 placeholder-gray-400 caret-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.agent_name ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                    }`}
                    placeholder="e.g., BioResearch Assistant, Gene Analyzer Pro..."
                    disabled={isLoading}
                  />
                  {errors.agent_name && (
                    <p className="mt-2 text-red-600">{errors.agent_name}</p>
                  )}
                  <p className="mt-2 text-gray-500 text-sm">
                    Choose a clear, memorable name that describes what your agent does
                  </p>
                </div>
              </div>
            )}

            {currentStep === 'description' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-medium text-slate-200 mb-3">
                    Describe your agent *
                  </label>
                  <textarea
                    value={formData.short_description}
                    onChange={(e) => handleInputChange('short_description', e.target.value)}
                    rows={6}
                    className={`w-full px-4 py-3 text-lg border rounded-xl text-gray-900 placeholder-gray-400 caret-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none ${
                      errors.short_description ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                    }`}
                    placeholder="Tell us what your agent does, what problems it solves, and what makes it unique..."
                    disabled={isLoading}
                  />
                  <div className="flex justify-between mt-2">
                    {errors.short_description ? (
                      <p className="text-red-600">{errors.short_description}</p>
                    ) : (
                      <p className="text-slate-400 text-sm">
                        Help others understand what makes your agent special
                      </p>
                    )}
                    <span className={`text-sm ${
                      formData.short_description.length > 500 ? 'text-red-500' : 'text-gray-400'
                    }`}>
                      {formData.short_description.length}/500
                    </span>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 'links' && (
              <div className="space-y-6">
                {errors.links && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <p className="text-red-600">{errors.links}</p>
                  </div>
                )}

                <div>
                  <label className="block text-lg font-medium text-slate-200 mb-3">
                    GitHub Repository
                  </label>
                  <input
                    type="url"
                    value={formData.github_link || ''}
                    onChange={(e) => handleInputChange('github_link', e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-xl text-gray-900 placeholder-gray-400 caret-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.github_link ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                    }`}
                    placeholder="https://github.com/user/repo"
                    disabled={isLoading}
                  />
                  {errors.github_link && (
                    <p className="mt-2 text-red-600">{errors.github_link}</p>
                  )}
                  <p className="mt-2 text-gray-500 text-sm">
                    Share your source code so others can learn and contribute
                  </p>
                </div>

                <div className="text-center text-gray-400 font-medium">OR</div>

                <div>
                  <label className="block text-lg font-medium text-slate-200 mb-3">
                    Demo Link
                  </label>
                  <input
                    type="url"
                    value={formData.demo_link || ''}
                    onChange={(e) => handleInputChange('demo_link', e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-xl text-gray-900 placeholder-gray-400 caret-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.demo_link ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                    }`}
                    placeholder="https://demoLink.com"
                    disabled={isLoading}
                  />
                  {errors.demo_link && (
                    <p className="mt-2 text-red-600">{errors.demo_link}</p>
                  )}
                  <p className="mt-2 text-gray-500 text-sm">
                    Let people try your agent live in action
                  </p>
                </div>
              </div>
            )}

            {currentStep === 'image' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-medium text-slate-200 mb-3">
                    Agent Image (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.image_url || ''}
                    onChange={(e) => handleInputChange('image_url', e.target.value)}
                    className={`w-full px-4 py-3 text-lg border rounded-xl text-gray-900 placeholder-gray-400 caret-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                      errors.image_url ? 'border-red-500' : 'border-gray-300 focus:border-blue-500'
                    }`}
                    placeholder="https://example.com/agent-logo.png"
                    disabled={isLoading}
                  />
                  {errors.image_url && (
                    <p className="mt-2 text-red-600">{errors.image_url}</p>
                  )}
                  <p className="mt-2 text-gray-500 text-sm">
                    Add a logo or screenshot to make your agent stand out
                  </p>
                </div>

                {formData.image_url && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-slate-300 mb-2">Preview</p>
                    <div className="relative h-40 w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-800/50">
                      <img
                        src={formData.image_url}
                        alt="Agent preview"
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                          if (nextElement) {
                            nextElement.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="hidden absolute inset-0 items-center justify-center text-gray-400">
                        <span>Image failed to load</span>
                      </div>
                    </div>
                  </div>
                )}


              </div>
            )}

            {currentStep === 'review' && (
              <div className="space-y-6">
                <p className="text-sm text-gray-600">Preview of how your agent will appear in the list</p>

                {/* Card preview matching AgentsList styling */}
                <div className="group relative bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                  <div className="relative h-32 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 overflow-hidden">
                    {formData.image_url ? (
                      <img
                        src={formData.image_url}
                        alt={`${formData.agent_name} background`}
                        className="w-full h-full object-cover opacity-80"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500" />
                    )}

                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-slate-800 text-slate-300">Preview</span>
                    </div>


                  </div>

                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {formData.agent_name || 'Agent name'}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {formData.short_description}
                    </p>

                    <div className="flex gap-3 mb-4">
                      {formData.github_link && (
                        <span className="inline-flex items-center text-xs px-2 py-1 bg-slate-800 text-slate-300 rounded-md">
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                          </svg>
                          GitHub
                        </span>
                      )}
                      {formData.demo_link && (
                        <span className="inline-flex items-center text-xs px-2 py-1 bg-green-100 text-green-700 rounded-md">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Demo
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-center text-gray-600">
                  <p>Everything look correct? Submit to publish your agent.</p>
                </div>
              </div>
            )}

            {currentStep === 'success' && (
              <div className="text-center">
                <div className="mb-6">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {formData.agent_name} is now live!
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Your agent has been successfully submitted and is now visible in the Bio.xyz gallery.
                  </p>
                </div>

                <div className="flex gap-4 justify-center">
                  <button
                    onClick={() => window.location.href = '/agents'}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View All Agents
                  </button>
                  <button
                    onClick={() => window.location.href = '/'}
                    className="px-6 py-3 border border-slate-700 text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          {currentStep !== 'welcome' && currentStep !== 'success' && (
            <div className="bg-slate-900/70 backdrop-blur border border-slate-800 rounded-2xl px-6 py-4 flex items-center justify-between">
              <button
                onClick={prevStep}
                className="px-6 py-2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                ← Back
              </button>

              {currentStep !== 'review' && (
                <button
                  onClick={nextStep}
                  className="ml-auto px-6 py-2 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  {currentStep === 'image' ? 'Continue to review →' : 'Continue →'}
                </button>
              )}

              {currentStep === 'review' && (
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="ml-auto px-8 py-3 bg-emerald-600 text-white rounded-full font-semibold hover:bg-emerald-700 transition-all duration-200 shadow-sm disabled:opacity-50"
                >
                  {isLoading ? 'Submitting...' : 'Submit Agent'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
