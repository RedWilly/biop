import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Creates and configures the Supabase client for database operations
 * Used for AI Agent submission data management
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
import type { AgentMetadata } from '@/types/agent';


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
  metadata?: AgentMetadata;
}

/**
 * Form data type for new submissions
 */
export interface AgentSubmissionForm extends Pick<AgentSubmission, 'agent_name' | 'short_description' | 'image_url' | 'github_link' | 'demo_link' | 'metadata'> {}


// Typed helpers for metadata
export { MetadataHelpers } from '@/lib/metadata-helpers';
