# Supabase Backend Setup Guide

This document explains how to set up and connect your own Supabase backend to the Calendar MCP app.

## Prerequisites

- A Supabase account ([supabase.com](https://supabase.com))
- Google Cloud Console account for OAuth setup
- Node.js and npm/bun installed

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in your project details:
   - Project name
   - Database password (save this!)
   - Region (choose closest to your users)
4. Wait for the project to be created (~2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

3. Create a `.env` file in your project root (copy from `.env.example`):
   ```bash
   VITE_SUPABASE_URL=your_project_url_here
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```

## Step 3: Set Up Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/migrations/20240101000000_initial_schema.sql`
3. Paste and run the SQL in the editor
4. This will create:
   - `meetings` table to cache Google Calendar data
   - Row Level Security (RLS) policies
   - Helper functions and triggers

## Step 4: Configure Google OAuth

### In Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing one
3. Enable **Google Calendar API**:
   - Go to **APIs & Services** > **Library**
   - Search for "Google Calendar API"
   - Click "Enable"

4. Create OAuth 2.0 Credentials:
   - Go to **APIs & Services** > **Credentials**
   - Click **Create Credentials** > **OAuth client ID**
   - Choose **Web application**
   - Add authorized JavaScript origins:
     - `http://localhost:5173` (for development)
     - Your production URL
   - Add authorized redirect URIs:
     - `http://localhost:5173`
     - Your production URL
   - Copy the **Client ID**

5. Configure OAuth consent screen:
   - Go to **APIs & Services** > **OAuth consent screen**
   - Add scopes:
     - `https://www.googleapis.com/auth/calendar.readonly`
     - `openid`
     - `profile`
     - `email`

### In Your App

1. Open `src/hooks/useGoogleAuth.tsx`
2. Replace `YOUR_GOOGLE_CLIENT_ID_HERE` with your actual Client ID
3. Or add to `.env`:
   ```bash
   VITE_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
   ```
   And update the code to use: `import.meta.env.VITE_GOOGLE_CLIENT_ID`

## Step 5: Deploy Edge Functions (Optional)

If you want to use Supabase Edge Functions for backend logic:

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Link your project:
   ```bash
   supabase login
   supabase link --project-ref your-project-ref
   ```

3. Deploy functions:
   ```bash
   supabase functions deploy fetch-calendar
   supabase functions deploy generate-summary
   ```

## Step 6: Implement MCP Integration

The placeholder functions in `src/services/calendarApi.ts` need to be replaced with:

### Fetch Calendar Meetings

Replace the mock implementation in `fetchCalendarMeetings()` with:
- Call to Composio MCP for Google Calendar
- Use the access token from Google OAuth
- Transform the response to match the `CalendarData` interface

### Generate AI Summary

Replace the mock implementation in `generateMeetingSummary()` with:
- Call to your preferred AI service (OpenAI, Anthropic, etc.)
- Pass meeting details as context
- Return the generated summary

## Folder Structure

```
supabase/
├── config.toml              # Supabase configuration
├── migrations/              # Database migrations
│   └── 20240101000000_initial_schema.sql
└── functions/               # Edge functions
    ├── fetch-calendar/
    │   └── index.ts
    └── generate-summary/
        └── index.ts

src/
├── integrations/
│   └── supabase/
│       ├── client.ts        # Supabase client setup
│       └── types.ts         # Database types
└── services/
    └── calendarApi.ts       # API integration layer
```

## Environment Variables Summary

```bash
# Required
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Required for OAuth
VITE_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com

# Optional - for AI summaries (if using OpenAI)
OPENAI_API_KEY=sk-...
```

## Testing

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:5173`
3. Click "Sign in with Google"
4. Grant calendar permissions
5. You should see your meetings (or mock data if MCP not implemented)

## Troubleshooting

### "Invalid credentials" error
- Check that your `.env` file exists and has correct values
- Restart your dev server after changing `.env`

### OAuth errors
- Verify redirect URIs in Google Cloud Console match your app URL
- Check that Google Calendar API is enabled
- Ensure OAuth consent screen is configured

### RLS policy errors
- Make sure you ran the migration SQL
- Check that the user is authenticated before making database calls

## Next Steps

1. Replace mock data in `calendarApi.ts` with real Composio MCP calls
2. Implement AI summary generation with your preferred provider
3. Add error handling and loading states
4. Configure production environment variables
5. Deploy to your hosting platform

## Support

For more information:
- [Supabase Documentation](https://supabase.com/docs)
- [Google Calendar API](https://developers.google.com/calendar)
- [Composio MCP](https://composio.dev)
