import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { accessToken } = await req.json();

    if (!accessToken) {
      return new Response(
        JSON.stringify({ error: 'Access token is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // TODO: Implement Composio MCP integration here
    // Use the accessToken to fetch calendar data from Google Calendar
    // via Composio MCP
    
    console.log('Fetching calendar with access token:', accessToken.substring(0, 10) + '...');

    // Placeholder response - replace with actual MCP call
    const mockData = {
      upcoming: [
        {
          id: '1',
          title: 'Team Standup',
          start: new Date(Date.now() + 86400000).toISOString(),
          end: new Date(Date.now() + 90000000).toISOString(),
          attendees: ['alice@example.com', 'bob@example.com'],
          description: 'Daily team synchronization',
        },
      ],
      past: [
        {
          id: '2',
          title: 'Project Review',
          start: new Date(Date.now() - 86400000).toISOString(),
          end: new Date(Date.now() - 82800000).toISOString(),
          attendees: ['charlie@example.com'],
          description: 'Quarterly project review meeting',
        },
      ],
    };

    return new Response(
      JSON.stringify(mockData),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in fetch-calendar function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
