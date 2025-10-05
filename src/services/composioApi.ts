import { CalendarData, Meeting, CalendarEvent, CalendarEventsResponse } from "@/types/calendar";
import { supabase } from "@/integrations/supabase/client";

// Helper function to convert CalendarEvent to Meeting
const convertCalendarEventToMeeting = (event: CalendarEvent): Meeting => {
  return {
    id: event.id,
    summary: event.summary,
    description: event.description,
    start: event.start,
    end: event.end,
    location: event.location,
    attendees: event.attendees,
    status: event.status,
    htmlLink: event.htmlLink
  };
};

export const fetchComposioCalendarMeetings = async (accessToken: string, userEmail: string): Promise<CalendarData> => {
  console.log("📅 Fetching calendar meetings via Composio...");
  
  try {
    const { data, error } = await supabase.functions.invoke('fetch-calendar', {
      body: { 
        accessToken,
        userEmail
      }
    });

    if (error) {
      console.error('Supabase function error:', error);
      throw new Error(`Failed to fetch calendar: ${error.message}`);
    }

    if (!data) {
      throw new Error('No data returned from fetch-calendar function');
    }

    // Convert CalendarEvent[] to Meeting[]
    const upcoming = (data.upcoming || []).map(convertCalendarEventToMeeting);
    const past = (data.past || []).map(convertCalendarEventToMeeting);

    return {
      upcoming,
      past,
    };
  } catch (error) {
    console.error('Error fetching calendar meetings:', error);
    throw error;
  }
};
