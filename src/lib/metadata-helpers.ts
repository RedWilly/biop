/**
 * Helpers for working with agent metadata in a typed way.
 */
import type { AgentMetadata } from '@/types/agent';

export const MetadataHelpers = {
  addTeamMember: (metadata: AgentMetadata = {}, member: { name: string; role?: string }) => ({
    ...metadata,
    team_members: [...(metadata.team_members || []), member],
  }),
  addMilestone: (metadata: AgentMetadata = {}, milestone: { title: string; date?: string }) => ({
    ...metadata,
    milestones: [...(metadata.milestones || []), milestone],
  }),
  addTag: (metadata: AgentMetadata = {}, tag: string) => ({
    ...metadata,
    tags: [...(metadata.tags || []), tag],
  }),
  setCustomField: (metadata: AgentMetadata = {}, key: string, value: unknown) => ({
    ...metadata,
    [key]: value,
  }),
  getField: (metadata: AgentMetadata = {}, key: string, defaultValue: unknown = null) => {
    return (metadata as Record<string, unknown>)[key] ?? defaultValue;
  },
};

