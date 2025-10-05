# AI Agenda Sync

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF.svg)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Edge%20Functions-green.svg)](https://supabase.com/)

A modern calendar application that integrates with Google Calendar to fetch and display meeting details using AI-powered backend services. Built with React, TypeScript, and Supabase Edge Functions.

## ✨ Features

- 🔐 **Google OAuth Authentication** - Secure sign-in with Google accounts
- 📅 **Calendar Integration** - Fetch upcoming and past meetings from Google Calendar
- 🎨 **Modern UI** - Clean, responsive interface with dark theme
- 🔄 **Real-time Updates** - Manual refresh to get latest meeting data
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 🚀 **Serverless Backend** - Powered by Supabase Edge Functions
- ⚡ **Fast Performance** - Built with Vite for optimal development experience

## 🖼️ Screenshots

> *Screenshots would be added here showing the application interface*

## 🚀 Quick Start

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Radix UI** for accessible components

### Backend
- **Supabase Edge Functions** for serverless backend
- **Composio** for Google Calendar API integration
- **Deno** runtime for edge functions

### Database
- **Supabase** for authentication and data storage

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── MeetingCard.tsx # Meeting display component
│   └── ui/            # Base UI components (buttons, cards, etc.)
├── hooks/             # Custom React hooks
│   ├── useGoogleAuth.tsx
│   └── use-toast.ts
├── pages/             # Application pages
│   ├── Calendar.tsx   # Main calendar page
│   └── NotFound.tsx   # 404 page
├── services/          # API services
│   ├── calendarApi.ts # Calendar connection service
│   └── composioApi.ts # Composio integration service
├── types/             # TypeScript type definitions
│   └── calendar.ts    # Calendar data types
└── integrations/      # External service integrations
    └── supabase/      # Supabase client configuration

supabase/
└── functions/         # Supabase Edge Functions
    └── fetch-calendar/ # Calendar data fetching function
```

## 🛠️ Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Google Cloud Console](https://console.cloud.google.com/) account
- [Supabase](https://supabase.com/) account

## 📦 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ai-agenda-sync.git
cd ai-agenda-sync
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Supabase Setup

1. **Initialize Supabase** (if not already done):
   ```bash
   npx supabase init
   ```

2. **Deploy Edge Functions**:
   ```bash
   npx supabase functions deploy fetch-calendar
   ```

3. **Set up environment variables in Supabase**:
   - `COMPOSE_API_KEY`: Your Composio API key
   - `GOOGLECALENDAR_CONFIG_ID`: Your Google Calendar config ID

### 5. Google Calendar API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google Calendar API
4. Create OAuth 2.0 credentials
5. Configure authorized redirect URIs

### 6. Start Development Server
```bash
npm run dev
# or
yarn dev
```

Visit `http://localhost:5173` to see the application.

## Usage

1. **Sign In** - Click "Sign in with Google" to authenticate
2. **View Meetings** - Your calendar meetings will be automatically loaded
3. **Refresh Data** - Use the "Refresh Calendar" button to get latest meetings
4. **Sign Out** - Click the red "Sign out" button to log out

## API Endpoints

### `fetch-calendar` Edge Function
- **Method**: POST
- **Purpose**: Fetches calendar events from Google Calendar
- **Parameters**: 
  - `accessToken`: Google OAuth access token
  - `userEmail`: User's email address
- **Returns**: Calendar events (upcoming and past meetings)

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Prettier for code formatting
- Tailwind CSS for styling

## Deployment

The application can be deployed to any static hosting service:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes** and commit them:
   ```bash
   git commit -m 'Add some amazing feature'
   ```
4. **Push to the branch**:
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Development Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## 📝 License

This project is licensed under the [MIT License](LICENSE) - see the LICENSE file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/) for the amazing frontend framework
- [Supabase](https://supabase.com/) for the backend infrastructure
- [Composio](https://composio.dev/) for Google Calendar integration
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Radix UI](https://www.radix-ui.com/) for accessible components

## 📞 Support

If you have any questions or need help, please:
- Open an [issue](https://github.com/yourusername/ai-agenda-sync/issues)
- Check the [documentation](https://github.com/yourusername/ai-agenda-sync/wiki)
- Contact the maintainers

---

⭐ **Star this repository if you found it helpful!**