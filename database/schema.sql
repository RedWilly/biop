-- AI Agent Submissions Table
-- Clean, extensible design using metadata JSONB for all future features

CREATE TABLE agent_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Core submission fields
  agent_name VARCHAR(255) NOT NULL,
  short_description TEXT NOT NULL,
  image_url VARCHAR(500), -- Optional image for the agent
  github_link VARCHAR(500), -- Optional, but at least one of github_link or demo_link required
  demo_link VARCHAR(500), -- Optional, but at least one of github_link or demo_link required

  -- Status tracking
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'submitted')),

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Extensibility field for all future features
  -- Structure: { "team_members": [...], "milestones": [...], "tags": [...], "custom_field": "value", ... }
  metadata JSONB DEFAULT '{}'::jsonb,

  -- Constraint: At least one of github_link or demo_link must be provided
  CONSTRAINT at_least_one_link CHECK (
    github_link IS NOT NULL OR demo_link IS NOT NULL
  )
);

-- Indexes for performance
CREATE INDEX idx_agent_submissions_status ON agent_submissions(status);
CREATE INDEX idx_agent_submissions_created_at ON agent_submissions(created_at DESC);
CREATE INDEX idx_agent_submissions_updated_at ON agent_submissions(updated_at DESC);

-- JSONB index for metadata queries (GIN index for efficient JSONB operations)
CREATE INDEX idx_agent_submissions_metadata ON agent_submissions USING GIN (metadata);

-- Trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_agent_submissions_updated_at 
    BEFORE UPDATE ON agent_submissions 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) - Enable for future authentication
ALTER TABLE agent_submissions ENABLE ROW LEVEL SECURITY;

-- For now, allow all operations (can be restricted later with user authentication)
CREATE POLICY "Allow all operations for now" ON agent_submissions
    FOR ALL USING (true);

-- Comments for documentation
COMMENT ON TABLE agent_submissions IS 'Stores AI agent submissions for the Bio.xyz Launchpad Portal';
COMMENT ON COLUMN agent_submissions.agent_name IS 'Name of the AI agent';
COMMENT ON COLUMN agent_submissions.short_description IS 'Brief description of the agent';
COMMENT ON COLUMN agent_submissions.image_url IS 'Optional image/logo URL for the agent';
COMMENT ON COLUMN agent_submissions.github_link IS 'Optional GitHub repository link (at least one of github_link or demo_link required)';
COMMENT ON COLUMN agent_submissions.demo_link IS 'Optional demo/documentation link (at least one of github_link or demo_link required)';
COMMENT ON COLUMN agent_submissions.status IS 'Current status: draft or submitted';
COMMENT ON COLUMN agent_submissions.metadata IS 'Optional extensible JSONB field for all future features (team_members, milestones, tags, etc.)';

-- Helper functions for metadata operations
CREATE OR REPLACE FUNCTION add_metadata_field(
    submission_id UUID,
    field_name TEXT,
    field_value JSONB
) RETURNS VOID AS $$
BEGIN
    UPDATE agent_submissions
    SET metadata = metadata || jsonb_build_object(field_name, field_value)
    WHERE id = submission_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_metadata_field(
    submission_id UUID,
    field_name TEXT
) RETURNS JSONB AS $$
BEGIN
    RETURN (
        SELECT metadata -> field_name
        FROM agent_submissions
        WHERE id = submission_id
    );
END;
$$ LANGUAGE plpgsql;

-- Example queries for working with metadata:
--
-- 1. Find agents by metadata tag:
-- SELECT * FROM agent_submissions WHERE metadata->'tags' ? 'machine-learning';
--
-- 2. Find agents with specific team member:
-- SELECT * FROM agent_submissions WHERE metadata->'team_members' @> '[{"name": "John Doe"}]';
--
-- 3. Find agents by custom field:
-- SELECT * FROM agent_submissions WHERE metadata->>'license' = 'MIT';
--
-- 4. Find agents with funding goals over $10k:
-- SELECT * FROM agent_submissions WHERE (metadata->>'funding_goal')::numeric > 10000;
--
-- 5. Get all unique tags across all agents:
-- SELECT DISTINCT jsonb_array_elements_text(metadata->'tags') as tag
-- FROM agent_submissions WHERE metadata ? 'tags';

-- Create a view for easier querying with flattened metadata
CREATE OR REPLACE VIEW agent_submissions_with_metadata AS
SELECT
    id,
    agent_name,
    short_description,
    image_url,
    github_link,
    demo_link,
    status,
    created_at,
    updated_at,
    metadata,
    -- Extract commonly used metadata fields for easier querying
    metadata->'team_members' as team_members,
    metadata->'milestones' as milestones,
    metadata->'tags' as tags,
    metadata->>'license' as license,
    metadata->>'funding_goal' as funding_goal,
    metadata->'social_links' as social_links
FROM agent_submissions;

COMMENT ON VIEW agent_submissions_with_metadata IS 'View with flattened metadata fields for easier querying';
