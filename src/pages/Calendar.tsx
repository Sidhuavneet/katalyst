import { useEffect, useState } from "react";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { fetchCalendarMeetings, generateMeetingSummary } from "@/services/calendarApi";
import { CalendarData, Meeting } from "@/types/calendar";
import { MeetingCard } from "@/components/MeetingCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Calendar as CalendarIcon, LogOut, AlertCircle } from "lucide-react";

export default function Calendar() {
  const { user, isLoading: isAuthLoading, accessToken, signIn, signOut } = useGoogleAuth();
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && accessToken) {
      loadCalendar();
    }
  }, [user, accessToken]);

  const loadCalendar = async () => {
    if (!accessToken) return;
    
    setIsLoadingCalendar(true);
    setError(null);
    
    try {
      const data = await fetchCalendarMeetings(accessToken);
      setCalendarData(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load calendar";
      setError(message);
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoadingCalendar(false);
    }
  };

  const handleGenerateSummary = async (meeting: Meeting) => {
    try {
      const summary = await generateMeetingSummary(meeting);
      
      setCalendarData((prev) => {
        if (!prev) return prev;
        
        return {
          ...prev,
          past: prev.past.map((m) =>
            m.id === meeting.id ? { ...m, summary } : m
          ),
        };
      });
      
      toast({
        title: "Summary generated",
        description: "AI summary has been added to the meeting.",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to generate summary",
        variant: "destructive",
      });
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-12 rounded-full mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-6 max-w-md">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <CalendarIcon className="w-12 h-12 text-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Calendar MCP</h1>
            <p className="text-muted-foreground">
              Sign in with Google to view your calendar meetings
            </p>
          </div>
          <Button size="lg" onClick={signIn} className="w-full">
            Sign in with Google
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Calendar MCP</h1>
                <p className="text-sm text-muted-foreground">
                  Powered by Google Calendar & AI
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
              {user.picture && (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-10 h-10 rounded-full border-2 border-primary"
                />
              )}
              <Button variant="outline" size="icon" onClick={signOut}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {isLoadingCalendar ? (
          <div className="space-y-6">
            <Skeleton className="h-8 w-48" />
            <div className="grid gap-4 md:grid-cols-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </div>
        ) : calendarData ? (
          <div className="grid lg:grid-cols-2 gap-8">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Upcoming Meetings</h2>
                <span className="text-sm text-muted-foreground">
                  {calendarData.upcoming.length} meeting{calendarData.upcoming.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              {calendarData.upcoming.length > 0 ? (
                <div className="space-y-4">
                  {calendarData.upcoming.map((meeting) => (
                    <MeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      isPast={false}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  No upcoming meetings
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Past Meetings</h2>
                <span className="text-sm text-muted-foreground">
                  {calendarData.past.length} meeting{calendarData.past.length !== 1 ? 's' : ''}
                </span>
              </div>
              
              {calendarData.past.length > 0 ? (
                <div className="space-y-4">
                  {calendarData.past.map((meeting) => (
                    <MeetingCard
                      key={meeting.id}
                      meeting={meeting}
                      isPast={true}
                      onGenerateSummary={handleGenerateSummary}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  No past meetings
                </div>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
