import { useEffect, useState } from "react";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { fetchCalendarMeetings, generateMeetingSummary } from "@/services/calendarApi";
import { CalendarData, Meeting } from "@/types/calendar";
import { MeetingCard } from "@/components/MeetingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Calendar as CalendarIcon } from "lucide-react";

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-background/95 p-4">
        <Card className="max-w-md w-full border-border/50 bg-card/50 backdrop-blur-sm shadow-2xl">
          <CardContent className="p-8 text-center space-y-6">
            <div className="flex justify-center">
              <div className="p-6 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl">
                <CalendarIcon className="w-16 h-16 text-primary" />
              </div>
            </div>
            <div className="space-y-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                Calendar MCP
              </h1>
              <p className="text-muted-foreground text-lg">
                Connect your Google Calendar and unlock AI-powered meeting summaries
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={signIn} 
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-primary/25 transition-all duration-300"
            >
              Sign in with Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div className="space-y-2">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
              My Calendar
            </h1>
            <p className="text-muted-foreground text-lg">
              Manage your meetings and generate AI summaries with MCP
            </p>
          </div>
          {user && (
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 shadow-lg">
              <div className="text-right">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <Button 
                onClick={signOut} 
                variant="outline"
                className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 transition-colors"
              >
                Sign Out
              </Button>
            </div>
          )}
        </div>

        {isLoadingCalendar ? (
          <div className="space-y-8">
            <Skeleton className="h-12 w-64" />
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-xl" />
              ))}
            </div>
          </div>
        ) : calendarData ? (
          <>
            {/* Upcoming Meetings */}
            <div className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full"></div>
                <h2 className="text-3xl font-bold">Upcoming Meetings</h2>
              </div>
              {calendarData.upcoming.length === 0 ? (
                <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
                  <CardContent className="p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/50 flex items-center justify-center">
                      <CalendarIcon className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground text-lg">No upcoming meetings scheduled</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {calendarData.upcoming.map((meeting) => (
                    <MeetingCard key={meeting.id} meeting={meeting} isPast={false} />
                  ))}
                </div>
              )}
            </div>

            {/* Past Meetings */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-muted-foreground to-muted-foreground/50 rounded-full"></div>
                <h2 className="text-3xl font-bold">Past Meetings</h2>
              </div>
              {calendarData.past.length === 0 ? (
                <Card className="border-border/50 bg-card/30 backdrop-blur-sm">
                  <CardContent className="p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/50 flex items-center justify-center">
                      <CalendarIcon className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground text-lg">No past meetings</p>
                  </CardContent>
                </Card>
              ) : (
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
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
