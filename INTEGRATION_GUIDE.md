# Calendar MCP Integration Guide

## 🎯 Overview
This app is structured to integrate with Google Calendar using MCP (Model Context Protocol) and Google OAuth. The frontend is complete with placeholder functions ready for your backend implementation.

## 📁 Project Structure

```
src/
├── pages/
│   └── Calendar.tsx          # Main calendar page
├── components/
│   └── MeetingCard.tsx       # Meeting display component
├── hooks/
│   └── useGoogleAuth.tsx     # Google OAuth integration
├── services/
│   └── calendarApi.ts        # API functions (IMPLEMENT HERE)
└── types/
    └── calendar.ts           # TypeScript types
```

## 🔧 What You Need to Implement

### 1. Google OAuth Configuration

**File:** `src/hooks/useGoogleAuth.tsx`

- Replace `YOUR_GOOGLE_CLIENT_ID_HERE` with your actual Google OAuth Client ID
- Implement proper OAuth 2.0 flow with `calendar.readonly` scope
- The current implementation uses Google Identity Services for sign-in only
- You need to get an access token with calendar permissions

**Resources:**
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [Google Calendar API Scopes](https://developers.google.com/calendar/api/guides/auth)

### 2. Calendar MCP Integration

**File:** `src/services/calendarApi.ts`

#### Function: `fetchCalendarMeetings(accessToken: string)`

Replace the mock implementation with your Composio MCP integration:

```typescript
export async function fetchCalendarMeetings(accessToken: string): Promise<CalendarData> {
  // TODO: Call your backend endpoint that uses Composio MCP
  // Example:
  // const response = await fetch('/api/calendar/meetings', {
  //   headers: { Authorization: `Bearer ${accessToken}` }
  // });
  // return response.json();
}
```

**Expected return format:**
```typescript
{
  upcoming: Meeting[],  // 5 upcoming meetings
  past: Meeting[]       // 5 past meetings
}
```

### 3. AI Summary Integration

**File:** `src/services/calendarApi.ts`

#### Function: `generateMeetingSummary(meeting: Meeting)`

Replace with your OpenAI or AI service integration:

```typescript
export async function generateMeetingSummary(meeting: Meeting): Promise<string> {
  // TODO: Call your backend endpoint that generates AI summaries
  // Example:
  // const response = await fetch('/api/ai/summarize', {
  //   method: 'POST',
  //   body: JSON.stringify({ meeting })
  // });
  // return response.text();
}
```

## 🎨 Features Implemented

✅ Dark AI-themed UI using semantic tokens  
✅ Google OAuth sign-in flow (needs OAuth 2.0 completion)  
✅ Meeting cards with title, time, duration, attendees, description  
✅ Separate sections for upcoming vs past meetings  
✅ AI summary generation button for past meetings  
✅ Loading states and error handling  
✅ Responsive layout  

## 🚀 Getting Started

1. **Set up Google OAuth:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create OAuth 2.0 credentials
   - Add authorized JavaScript origins and redirect URIs
   - Enable Google Calendar API
   - Copy your Client ID to `useGoogleAuth.tsx`

2. **Implement MCP Integration:**
   - Set up Composio or your chosen MCP provider
   - Create backend endpoints for calendar fetching
   - Update `calendarApi.ts` with your API calls

3. **Add AI Integration:**
   - Set up OpenAI or your chosen AI service
   - Create backend endpoint for summary generation
   - Update `calendarApi.ts` with your AI API call

## 📝 API Contracts

### Meeting Type
```typescript
interface Meeting {
  id: string;
  title: string;
  start: string;        // ISO 8601 date string
  end: string;          // ISO 8601 date string
  attendees?: string[]; // Email addresses
  description?: string;
  summary?: string;     // AI-generated summary
}
```

### CalendarData Type
```typescript
interface CalendarData {
  upcoming: Meeting[];  // Max 5 meetings
  past: Meeting[];      // Max 5 meetings
}
```

## 🎯 Testing with Mock Data

The app currently works with mock data so you can test the UI immediately. Once you implement the real API calls, the mock data will be replaced automatically.

## 🔐 Security Notes

- Never expose API keys in frontend code
- Implement all sensitive operations in your backend
- Use proper CORS configuration
- Validate and sanitize all API responses

## 📚 Resources

- [Composio Documentation](https://docs.composio.dev/)
- [Google Calendar API](https://developers.google.com/calendar/api)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [OpenAI API](https://platform.openai.com/docs)

## 🐛 Current Limitations

- OAuth flow only provides ID token, not access token with calendar scope
- Mock data is used until you implement real API calls
- AI summaries are mocked
- No calendar write operations (read-only)

---

**Happy coding! 🚀** Fill in the TODOs in the API files and you'll have a fully functional calendar MCP app.
