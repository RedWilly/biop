import { NextRequest, NextResponse } from 'next/server';
import { supabase, AgentSubmissionForm } from '@/lib/supabase';

/**
 * GET /api/agents/[id] - Retrieve a specific agent submission
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('agent_submissions')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Agent not found' },
          { status: 404 }
        );
      }
      console.error('Error fetching agent:', error);
      return NextResponse.json(
        { error: 'Failed to fetch agent' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/agents/[id] - Update an existing agent submission
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: Partial<AgentSubmissionForm> & { status?: 'draft' | 'submitted' } = await request.json();

    type Updatable = Partial<Pick<AgentSubmissionForm, 'agent_name' | 'short_description' | 'image_url' | 'github_link' | 'demo_link' | 'metadata'>> & { status?: 'draft' | 'submitted' };
    const updateData: Updatable = {};

    if (body.agent_name !== undefined) {
      updateData.agent_name = body.agent_name.trim();
    }
    if (body.short_description !== undefined) {
      updateData.short_description = body.short_description.trim();
    }
    if (body.image_url !== undefined) {
      if (body.image_url && body.image_url.trim()) {
        try {
          new URL(body.image_url);
          updateData.image_url = body.image_url.trim();
        } catch {
          return NextResponse.json(
            { error: 'Invalid image URL format' },
            { status: 400 }
          );
        }
      } else {
        updateData.image_url = null;
      }
    }
    if (body.github_link !== undefined) {
      if (body.github_link && body.github_link.trim()) {
        try {
          new URL(body.github_link);
          if (!body.github_link.includes('github.com')) {
            return NextResponse.json(
              { error: 'GitHub link must be a valid GitHub repository URL' },
              { status: 400 }
            );
          }
          updateData.github_link = body.github_link.trim();
        } catch {
          return NextResponse.json(
            { error: 'Invalid GitHub URL format' },
            { status: 400 }
          );
        }
      } else {
        updateData.github_link = null;
      }
    }
    if (body.demo_link !== undefined) {
      if (body.demo_link && body.demo_link.trim()) {
        try {
          new URL(body.demo_link);
          updateData.demo_link = body.demo_link.trim();
        } catch {
          return NextResponse.json(
            { error: 'Invalid demo URL format' },
            { status: 400 }
          );
        }
      } else {
        updateData.demo_link = null;
      }
    }
    if (body.metadata !== undefined) {
      updateData.metadata = body.metadata;
    }
    if (body.status !== undefined) {
      updateData.status = body.status;
    }

    if (body.github_link !== undefined || body.demo_link !== undefined) {
      const { data: currentData } = await supabase
        .from('agent_submissions')
        .select('github_link, demo_link')
        .eq('id', params.id)
        .single();

      const finalGithubLink = body.github_link !== undefined ? updateData.github_link : currentData?.github_link;
      const finalDemoLink = body.demo_link !== undefined ? updateData.demo_link : currentData?.demo_link;

      if (!finalGithubLink && !finalDemoLink) {
        return NextResponse.json(
          { error: 'At least one link (github_link or demo_link) must be provided' },
          { status: 400 }
        );
      }
    }

    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('agent_submissions')
      .update(updateData)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Agent not found' },
          { status: 404 }
        );
      }
      console.error('Error updating agent submission:', error);
      return NextResponse.json(
        { error: 'Failed to update submission' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/agents/[id] - Delete an agent submission
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error } = await supabase
      .from('agent_submissions')
      .delete()
      .eq('id', params.id);

    if (error) {
      console.error('Error deleting agent submission:', error);
      return NextResponse.json(
        { error: 'Failed to delete submission' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Agent submission deleted successfully' });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
