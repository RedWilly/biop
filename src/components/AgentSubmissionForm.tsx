'use client';

import { useState, useEffect } from 'react';
import { AgentSubmissionForm as FormData } from '@/lib/supabase';

interface AgentSubmissionFormProps {
  onSubmit: (data: FormData) => Promise<void>;
  onSaveDraft: (data: FormData) => Promise<void>;
  initialData?: Partial<FormData>;
  isLoading?: boolean;
  editMode?: boolean;
  agentId?: string;
}

interface FormErrors {
  agent_name?: string;
  short_description?: string;
  image_url?: string;
  github_link?: string;
  demo_link?: string;
  links?: string; // For the "at least one link" validation
}

/**
 * AI Agent submission form component with validation and auto-save functionality
 */
export default function AgentSubmissionForm({
  onSubmit,
  onSaveDraft,
  initialData,
  isLoading = false,
  editMode = false,
  agentId
}: AgentSubmissionFormProps) {
  const [formData, setFormData] = useState<FormData>({
    agent_name: initialData?.agent_name || '',
    short_description: initialData?.short_description || '',
    image_url: initialData?.image_url || '',
    github_link: initialData?.github_link || '',
    demo_link: initialData?.demo_link || ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);


  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  /**
   * Validates GitHub URL specifically
   */
  const isValidGitHubUrl = (url: string): boolean => {
    return isValidUrl(url) && url.includes('github.com');
  };

  /**
   * Validates form fields and returns errors
   */
  const validateForm = (data: FormData): FormErrors => {
    const newErrors: FormErrors = {};

    if (!data.agent_name.trim()) {
      newErrors.agent_name = 'Agent name is required';
    } else if (data.agent_name.length < 2) {
      newErrors.agent_name = 'Agent name must be at least 2 characters';
    } else if (data.agent_name.length > 100) {
      newErrors.agent_name = 'Agent name must be less than 100 characters';
    }

    if (!data.short_description.trim()) {
      newErrors.short_description = 'Description is required';
    } else if (data.short_description.length < 10) {
      newErrors.short_description = 'Description must be at least 10 characters';
    } else if (data.short_description.length > 500) {
      newErrors.short_description = 'Description must be less than 500 characters';
    }

    // Validate image URL if provided
    if (data.image_url && data.image_url.trim() && !isValidUrl(data.image_url)) {
      newErrors.image_url = 'Please enter a valid image URL';
    }

    // Validate GitHub link if provided
    if (data.github_link && data.github_link.trim() && !isValidGitHubUrl(data.github_link)) {
      newErrors.github_link = 'Please enter a valid GitHub URL';
    }

    // Validate demo link if provided
    if (data.demo_link && data.demo_link.trim() && !isValidUrl(data.demo_link)) {
      newErrors.demo_link = 'Please enter a valid URL';
    }

    // At least one link is required
    const hasGithubLink = data.github_link && data.github_link.trim();
    const hasDemoLink = data.demo_link && data.demo_link.trim();

    if (!hasGithubLink && !hasDemoLink) {
      newErrors.links = 'Please provide at least one link (GitHub or Demo)';
    }

    return newErrors;
  };

  /**
   * Handles input changes with validation
   */
  const handleInputChange = (field: keyof FormData, value: string) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    setIsDirty(true);

    // Clear field error when user starts typing (only for fields that exist in FormErrors)
    if (field !== 'metadata' && errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }

    // Clear the "links" error when either link field is updated
    if ((field === 'github_link' || field === 'demo_link') && errors.links) {
      setErrors(prev => ({ ...prev, links: undefined }));
    }
  };

  /**
   * Auto-save functionality - saves draft every 30 seconds if form is dirty
   */
  useEffect(() => {
    if (!isDirty) return;

    const autoSaveInterval = setInterval(async () => {
      const formErrors = validateForm(formData);
      // Only auto-save if there are no critical errors
      if (Object.keys(formErrors).length === 0) {
        try {
          await onSaveDraft(formData);
          setLastSaved(new Date());
          setIsDirty(false);
        } catch (error) {
          console.error('Auto-save failed:', error);
        }
      }
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [formData, isDirty, onSaveDraft]);

  /**
   * Handles form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const formErrors = validateForm(formData);
    setErrors(formErrors);

    if (Object.keys(formErrors).length === 0) {
      try {
        await onSubmit(formData);
      } catch (error) {
        console.error('Submission failed:', error);
      }
    }
  };

  /**
   * Handles manual draft save
   */
  const handleSaveDraft = async () => {
    try {
      await onSaveDraft(formData);
      setLastSaved(new Date());
      setIsDirty(false);
    } catch (error) {
      console.error('Save draft failed:', error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {editMode ? 'Edit Your AI Agent' : 'Submit Your AI Agent'}
        </h2>
        <p className="text-gray-600">
          {editMode
            ? 'Update your AI agent information below.'
            : 'Share your AI agent with the Bio.xyz community. Fill out the form below to get started.'
          }
        </p>
        {lastSaved && (
          <p className="text-sm text-green-600 mt-2">
            Last saved: {lastSaved.toLocaleTimeString()}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Links Requirement Notice */}
        {errors.links && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
            <p className="text-sm text-red-600">{errors.links}</p>
          </div>
        )}

        {/* Agent Name */}
        <div>
          <label htmlFor="agent_name" className="block text-sm font-medium text-gray-700 mb-2">
            Agent Name *
          </label>
          <input
            type="text"
            id="agent_name"
            value={formData.agent_name}
            onChange={(e) => handleInputChange('agent_name', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
              errors.agent_name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your AI agent's name"
            disabled={isLoading}
          />
          {errors.agent_name && (
            <p className="mt-1 text-sm text-red-600">{errors.agent_name}</p>
          )}
        </div>

        {/* Short Description */}
        <div>
          <label htmlFor="short_description" className="block text-sm font-medium text-gray-700 mb-2">
            Short Description *
          </label>
          <textarea
            id="short_description"
            value={formData.short_description}
            onChange={(e) => handleInputChange('short_description', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
              errors.short_description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Describe what your AI agent does and its key features"
            disabled={isLoading}
          />
          <div className="flex justify-between mt-1">
            {errors.short_description && (
              <p className="text-sm text-red-600">{errors.short_description}</p>
            )}
            <p className="text-sm text-gray-500 ml-auto">
              {formData.short_description.length}/500
            </p>
          </div>
        </div>

        {/* Image URL */}
        <div>
          <label htmlFor="image_url" className="block text-sm font-medium text-gray-700 mb-2">
            Agent Image (Optional)
          </label>
          <input
            type="url"
            id="image_url"
            value={formData.image_url || ''}
            onChange={(e) => handleInputChange('image_url', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
              errors.image_url ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://example.com/agent-image.png"
            disabled={isLoading}
          />
          {errors.image_url && (
            <p className="mt-1 text-sm text-red-600">{errors.image_url}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            Optional: Add an image or logo for your AI agent
          </p>
        </div>

        {/* GitHub Link */}
        <div>
          <label htmlFor="github_link" className="block text-sm font-medium text-gray-700 mb-2">
            GitHub Link (Optional)
          </label>
          <input
            type="url"
            id="github_link"
            value={formData.github_link || ''}
            onChange={(e) => handleInputChange('github_link', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
              errors.github_link ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://github.com/username/repository"
            disabled={isLoading}
          />
          {errors.github_link && (
            <p className="mt-1 text-sm text-red-600">{errors.github_link}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            Link to your agent's source code repository
          </p>
        </div>

        {/* Demo Link */}
        <div>
          <label htmlFor="demo_link" className="block text-sm font-medium text-gray-700 mb-2">
            Demo Link (Optional)
          </label>
          <input
            type="url"
            id="demo_link"
            value={formData.demo_link || ''}
            onChange={(e) => handleInputChange('demo_link', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white ${
              errors.demo_link ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://your-demo-link.com"
            disabled={isLoading}
          />
          {errors.demo_link && (
            <p className="mt-1 text-sm text-red-600">{errors.demo_link}</p>
          )}
          <p className="mt-1 text-sm text-gray-500">
            Link to live demo, documentation, or project website
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> You must provide at least one link (GitHub or Demo) for your agent submission.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isLoading}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isLoading
              ? (editMode ? 'Updating...' : 'Submitting...')
              : (editMode ? 'Update Agent' : 'Submit Agent')
            }
          </button>
        </div>
      </form>
    </div>
  );
}
