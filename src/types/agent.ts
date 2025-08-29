/**
 * Shared types for agent metadata and submissions.
 */
export interface AgentTeamMember {
  name: string;
  role?: string;
}

export interface AgentMilestone {
  title: string;
  date?: string; // ISO string
}

export interface AgentMetadata {
  team_members?: AgentTeamMember[];
  milestones?: AgentMilestone[];
  tags?: string[];
  [key: string]: unknown;
}

