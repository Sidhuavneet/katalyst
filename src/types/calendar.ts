export interface Meeting {
  id: string;
  title: string;
  start: string;
  end: string;
  attendees?: string[];
  description?: string;
  summary?: string; // AI-generated summary for past meetings
}

export interface CalendarData {
  upcoming: Meeting[];
  past: Meeting[];
}
