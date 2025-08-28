import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Creates and configures the Supabase client for database operations
 * Used for AI Agent submission data management
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Database types for AI Agent submissions
 */
export interface AgentSubmission {
  id: string;
  agent_name: string;
  short_description: string;
  image_url?: string;
  github_link?: string;
  demo_link?: string;
  status: 'draft' | 'submitted';
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
}

/**
 * Form data type for new submissions
 */
export interface AgentSubmissionForm extends Pick<AgentSubmission, 'agent_name' | 'short_description' | 'image_url' | 'github_link' | 'demo_link' | 'metadata'> {}

/**
 * Helper functions for working with metadata JSONB field
 */
export const MetadataHelpers = {
  /**
   * Add team member to metadata
   */
  addTeamMember: (metadata: Record<string, any> = {}, member: any) => ({
    ...metadata,
    team_members: [...(metadata.team_members || []), member]
  }),

  /**
   * Add milestone to metadata
   */
  addMilestone: (metadata: Record<string, any> = {}, milestone: any) => ({
    ...metadata,
    milestones: [...(metadata.milestones || []), milestone]
  }),

  /**
   * Add tag to metadata
   */
  addTag: (metadata: Record<string, any> = {}, tag: string) => ({
    ...metadata,
    tags: [...(metadata.tags || []), tag]
  }),

  /**
   * Set custom field in metadata
   */
  setCustomField: (metadata: Record<string, any> = {}, key: string, value: any) => ({
    ...metadata,
    [key]: value
  }),

  /**
   * Get field from metadata with default value
   */
  getField: (metadata: Record<string, any> = {}, key: string, defaultValue: any = null) => {
    return metadata[key] ?? defaultValue;
  }
};
