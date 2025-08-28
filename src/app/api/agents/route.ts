import { NextRequest, NextResponse } from 'next/server';
import { supabase, AgentSubmissionForm } from '@/lib/supabase';

/**
 * GET /api/agents - Retrieve all agent submissions
 */
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('agent_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching agents:', error);
      return NextResponse.json(
        { error: 'Failed to fetch agents' },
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
 * POST /api/agents - Create a new agent submission
 */
export async function POST(request: NextRequest) {
  try {
    const body: AgentSubmissionForm & { status?: 'draft' | 'submitted' } = await request.json();

    // Validate required fields
    if (!body.agent_name || !body.short_description) {
      return NextResponse.json(
        { error: 'Missing required fields: agent_name and short_description are required' },
        { status: 400 }
      );
    }

    // At least one link is required
    if (!body.github_link && !body.demo_link) {
      return NextResponse.json(
        { error: 'At least one link (github_link or demo_link) is required' },
        { status: 400 }
      );
    }

    // Validate URL formats if provided
    if (body.github_link) {
      try {
        new URL(body.github_link);
        if (!body.github_link.includes('github.com')) {
          return NextResponse.json(
            { error: 'GitHub link must be a valid GitHub repository URL' },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'Invalid GitHub URL format' },
          { status: 400 }
        );
      }
    }

    if (body.demo_link) {
      try {
        new URL(body.demo_link);
      } catch {
        return NextResponse.json(
          { error: 'Invalid demo URL format' },
          { status: 400 }
        );
      }
    }

    if (body.image_url) {
      try {
        new URL(body.image_url);
      } catch {
        return NextResponse.json(
          { error: 'Invalid image URL format' },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from('agent_submissions')
      .insert([
        {
          agent_name: body.agent_name.trim(),
          short_description: body.short_description.trim(),
          image_url: body.image_url?.trim() || null,
          github_link: body.github_link?.trim() || null,
          demo_link: body.demo_link?.trim() || null,
          status: body.status || 'submitted',
          metadata: body.metadata || {}
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating agent submission:', error);
      return NextResponse.json(
        { error: 'Failed to create submission' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
