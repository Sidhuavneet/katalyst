export interface Meeting {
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
  aiSummary?: string; // AI-generated summary for past meetings
}

export interface CalendarData {
  upcoming: Meeting[];
  past: Meeting[];
}

// Interface for the Composio calendar events response
export interface CalendarEvent {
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

export interface CalendarEventsResponse {
  success: boolean;
  upcoming?: CalendarEvent[];
  past?: CalendarEvent[];
  error?: string;
  message?: string;
}
