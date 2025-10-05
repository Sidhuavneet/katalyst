// @ts-expect-error - Polyfill for process.exit in Deno environment
globalThis.process = {
  ...globalThis.process,
  exit: (code?: number) => {
    console.log("process.exit called with", code);
  }
};

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Composio } from "https://esm.sh/@composio/core@latest";
import { AuthScheme } from "https://esm.sh/@composio/core@latest";

interface ConnectionResponse {
  success: boolean;
  connectionId?: string;
  status?: string;
  error?: string;
  userEmail?: string;
}

interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  location?: string;
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
  status?: string;
  htmlLink?: string;
}

interface CalendarEventsResponse {
  success: boolean;
  upcoming?: CalendarEvent[];
  past?: CalendarEvent[];
  error?: string;
  message?: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-requested-with, accept, origin, referer, user-agent',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Max-Age': '86400',
};

// Helper function to create CORS-enabled responses
const createCorsResponse = (body: unknown, status: number = 200, additionalHeaders: Record<string, string> = {}) => {
  return new Response(
    typeof body === 'string' ? body : JSON.stringify(body),
    { 
      status,
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        ...additionalHeaders
      }
    }
  );
};

// Utility function to validate access token
const isValidAccessToken = (token: string): boolean => {
  if (typeof token !== 'string' || token.length === 0) {
    return false;
  }
  
  // Check for common OAuth token patterns
  const oauthPatterns = [
    /^ya29\.[a-zA-Z0-9_-]+$/, // Google OAuth 2.0 access token
    /^[a-zA-Z0-9\-_.]+$/, // Generic token pattern
  ];
  
  return oauthPatterns.some(pattern => pattern.test(token));
};

// Utility function to validate Google OAuth token format
const isGoogleOAuthToken = (token: string): boolean => {
  return /^ya29\.[a-zA-Z0-9_-]+$/.test(token);
};

// Authentication function using the official Composio documentation approach
// This function will check for existing connections first, then create new ones if needed
async function authenticateToolkit(composio: Composio, userId: string, authConfigId: string, bearerToken: string) {
  // Create new connection with allowMultiple option
  
  const connectionRequest = await composio.connectedAccounts.initiate(
    userId,
    authConfigId,
    {
      config: AuthScheme.BearerToken({
        token: bearerToken
      }),
      allowMultiple: true  // Allow multiple connections for the same user
    }
  );
  
  return connectionRequest.id;
}

// Function to fetch calendar events using Composio
async function fetchCalendarEvents(composio: Composio, connectionId: string, userEmail: string) {
  try {
    // Get the connection to verify it's active
    const connection = await composio.connectedAccounts.get(connectionId);
    
    if (!connection || connection.status !== 'ACTIVE') {
      throw new Error('Connection is not active');
    }
    
    // Get current time for filtering
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    // Format dates for Google Calendar API
    const timeMin = oneWeekAgo.toISOString();
    const timeMax = oneWeekFromNow.toISOString();
    
    const executeParams = {
      userId: userEmail,
      arguments: {
        calendarId: 'primary',
        timeMin: timeMin,
        timeMax: timeMax,
        maxResults: 10,
        singleEvents: true,
        orderBy: 'startTime'
      }
    };
    
    const eventsResult = await composio.tools.execute('GOOGLECALENDAR_EVENTS_LIST', executeParams);
    
    if (!eventsResult.successful) {
      throw new Error(eventsResult.error || 'Failed to fetch events');
    }
    
    const events = eventsResult.data?.items || [];
    
    // Separate past and upcoming events
    const upcoming: CalendarEvent[] = [];
    const past: CalendarEvent[] = [];
    
    events.forEach((event: Record<string, unknown>) => {
      const eventStart = (event.start as Record<string, unknown>)?.dateTime || (event.start as Record<string, unknown>)?.date;
      if (!eventStart) return;
      
      const startTime = new Date(eventStart as string);
      const isUpcoming = startTime > now;
      
      const startData = event.start as Record<string, unknown>;
      const endData = event.end as Record<string, unknown>;
      const attendeesData = event.attendees as Array<Record<string, unknown>>;
      
      const calendarEvent: CalendarEvent = {
        id: event.id as string,
        summary: (event.summary as string) || 'No Title',
        description: event.description as string | undefined,
        start: {
          dateTime: startData?.dateTime as string | undefined,
          date: startData?.date as string | undefined,
          timeZone: startData?.timeZone as string | undefined
        },
        end: {
          dateTime: endData?.dateTime as string | undefined,
          date: endData?.date as string | undefined,
          timeZone: endData?.timeZone as string | undefined
        },
        location: event.location as string | undefined,
        attendees: attendeesData?.map((att: Record<string, unknown>) => ({
          email: att.email as string,
          displayName: att.displayName as string | undefined,
          responseStatus: att.responseStatus as string | undefined
        })),
        status: event.status as string | undefined,
        htmlLink: event.htmlLink as string | undefined
      };
      
      if (isUpcoming) {
        upcoming.push(calendarEvent);
      } else {
        past.push(calendarEvent);
      }
    });
    
    // Sort upcoming by start time (ascending)
    upcoming.sort((a, b) => {
      const aTime = new Date(a.start.dateTime || a.start.date || 0);
      const bTime = new Date(b.start.dateTime || b.start.date || 0);
      return aTime.getTime() - bTime.getTime();
    });
    
    // Sort past by start time (descending - most recent first)
    past.sort((a, b) => {
      const aTime = new Date(a.start.dateTime || a.start.date || 0);
      const bTime = new Date(b.start.dateTime || b.start.date || 0);
      return bTime.getTime() - aTime.getTime();
    });
    
    // Limit to 5 events each
    const limitedUpcoming = upcoming.slice(0, 5);
    const limitedPast = past.slice(0, 5);
    
    return {
      success: true,
      upcoming: limitedUpcoming,
      past: limitedPast
    };
    
  } catch (error) {
    console.error('❌ Error fetching calendar events:', error);
    throw error;
  }
}

serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Length': '0'
      }
    });
  }

  if (req.method !== 'POST') {
    return createCorsResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const { accessToken, userEmail } = await req.json();

    // Validate required parameters
    if (!accessToken || !isValidAccessToken(accessToken)) {
      return createCorsResponse({ 
        success: false, 
        error: 'Invalid or missing access token' 
      }, 400);
    }

    if (!userEmail || typeof userEmail !== 'string') {
      return createCorsResponse({ 
        success: false, 
        error: 'User email is required' 
      }, 400);
    }

    // Validate token type
    const isGoogleToken = isGoogleOAuthToken(accessToken);

    // Initialize Composio client
    const apiKey = Deno.env.get('COMPOSE_API_KEY');
    if (!apiKey) {
      throw new Error('COMPOSE_API_KEY environment variable is not set');
    }

    const composio = new Composio({ apiKey });

    // Get Google Calendar auth config ID
    const googleCalendarAuthConfigId = Deno.env.get('GOOGLECALENDAR_CONFIG_ID');
    if (!googleCalendarAuthConfigId) {
      throw new Error('GOOGLECALENDAR_CONFIG_ID environment variable is not set. Ensure it uses the V3 ac_id format (e.g., ac_xxx) from the Composio dashboard.');
    }

    // Establish connection
    let connectionId: string;
    try {
      connectionId = await authenticateToolkit(composio, userEmail, googleCalendarAuthConfigId, accessToken);
    } catch (authError) {
      return createCorsResponse({ 
        success: false, 
        error: `Failed to authenticate with Google Calendar: ${authError instanceof Error ? authError.message : 'Unknown error'}` 
      }, 500);
    }

    // Verify the connection
    let connectedAccount;
    try {
      connectedAccount = await composio.connectedAccounts.get(connectionId);
    } catch (verifyError) {
      return createCorsResponse({ 
        success: false, 
        error: `Failed to verify connection: ${verifyError instanceof Error ? verifyError.message : 'Unknown error'}` 
      }, 500);
    }

    // Always fetch calendar events with details
    let calendarEvents;
    try {
      calendarEvents = await fetchCalendarEvents(composio, connectionId, userEmail);
    } catch (eventsError) {
      // Still return success for connection, but include events error
      return createCorsResponse({
        success: true,
        connectionId: connectionId,
        status: connectedAccount?.status || 'unknown',
        userEmail: userEmail,
        error: `Connection successful but failed to fetch events: ${eventsError instanceof Error ? eventsError.message : 'Unknown error'}`
      }, 200);
    }

    const result: CalendarEventsResponse = {
      success: true,
      upcoming: calendarEvents.upcoming,
      past: calendarEvents.past,
      message: 'Calendar events fetched successfully'
    };

    return createCorsResponse(result, 200);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return createCorsResponse({ 
      success: false, 
      error: errorMessage 
    }, 500);
  }
});