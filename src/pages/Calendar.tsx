import { useEffect, useState, useCallback } from "react";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { establishComposioConnection } from "@/services/calendarApi";
import { fetchComposioCalendarMeetings } from "@/services/composioApi";
import { CalendarData, Meeting } from "@/types/calendar";
import { MeetingCard } from "@/components/MeetingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "@/hooks/use-toast";

import { Calendar as CalendarIcon, ChevronDown, ChevronRight, RefreshCw } from "lucide-react";

interface ConnectionResponse {
  success: boolean;
  connectionId?: string;
  status?: string;
  error?: string;
  userEmail?: string;
}

export default function Calendar() {
  const { 
    user: googleUser, 
    isLoading: isGoogleAuthLoading, 
    accessToken: googleAccessToken, 
    signIn: googleSignIn, 
    signOut: googleSignOut 
  } = useGoogleAuth();
  
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUpcomingOpen, setIsUpcomingOpen] = useState(true);
  const [isPastOpen, setIsPastOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionResponse | null>(null);
  
  
  // Use Google auth only
  const user = googleUser;
  const accessToken = googleAccessToken;
  const isAuthLoading = isGoogleAuthLoading;

  const establishConnection = useCallback(async () => {
    if (!accessToken || !user?.email) return;
    
    setIsLoadingCalendar(true);
    setError(null);
    
    try {
      console.log("🔗 Establishing Composio connection...");
      const connection = await establishComposioConnection(accessToken, user.email);
      setConnectionStatus(connection);
      
      if (connection.success) {
        toast({
          title: "Connection Established",
          description: `Successfully connected to Google Calendar via Composio. Connection ID: ${connection.connectionId}`,
        });
      } else {
        throw new Error(connection.error || "Connection failed");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to establish connection";
      setError(message);
      toast({
        title: "Connection Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoadingCalendar(false);
    }
  }, [accessToken, user?.email]);

  const loadCalendar = useCallback(async () => {
    if (!accessToken) return;
    
    setIsLoadingCalendar(true);
    setError(null);
    
    try {
      // Always use Composio API since it's working and returns the data
      const data = await fetchComposioCalendarMeetings(accessToken, user?.email || '');
      setCalendarData(data);
        toast({
          title: "Meetings fetched",
        });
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
  }, [accessToken, user?.email]);

  const handleRefreshCalendar = useCallback(async () => {
    if (!connectionStatus?.success) {
      // If no connection, establish it first
      await establishConnection();
    }
    
    // Then load calendar data
    await loadCalendar();
  }, [connectionStatus, establishConnection, loadCalendar]);

  useEffect(() => {
    if (user && accessToken && !connectionStatus) {
      // Auto-establish connection and fetch meetings on first login
      establishConnection().then(() => {
        loadCalendar();
      });
    }
  }, [user, accessToken, connectionStatus, establishConnection, loadCalendar]);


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
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <CalendarIcon className="h-16 w-16 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-bold">Welcome to AI Agenda Sync</h1>
            <p className="text-muted-foreground">
              Sign in to sync your Google Calendar and get AI-powered meeting insights
            </p>
          </div>
          
          <div className="space-y-4">
            <Button onClick={googleSignIn} className="w-full max-w-xs">
              <CalendarIcon className="mr-2 h-4 w-4" />
              Sign in with Google
            </Button>
            
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">AI Agenda Sync</h1>
            <p className="text-foreground/70">
              Welcome back, {user.name || user.email}!
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button onClick={googleSignOut} variant="outline" className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white">
              Sign out
            </Button>
          </div>
        </div>

        {/* Connection Status */}
        {connectionStatus && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`h-2 w-2 rounded-full ${connectionStatus.success ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-medium text-foreground">
                    {connectionStatus.success ? 'Connected' : 'Connection Failed'}
                  </span>
                  {connectionStatus.connectionId && (
                    <span className="text-sm text-foreground/60">
                      ID: {connectionStatus.connectionId}
                    </span>
                  )}
                </div>
                {connectionStatus.success && (
                  <Button 
                    onClick={handleRefreshCalendar}
                    disabled={isLoadingCalendar}
                    variant="outline"
                    size="sm"
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingCalendar ? 'animate-spin' : ''}`} />
                    {isLoadingCalendar ? 'Loading...' : 'Refresh Calendar'}
                  </Button>
                )}
              </div>
              {connectionStatus.error && (
                <p className="text-sm text-red-500 mt-2">{connectionStatus.error}</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Calendar Content */}
        {isLoadingCalendar ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </div>
        ) : error ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="text-red-500">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2" />
                  <h3 className="text-lg font-semibold text-foreground">Error Loading Calendar</h3>
                  <p className="text-sm text-foreground/70">{error}</p>
                </div>
                <Button onClick={establishConnection}>
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : calendarData ? (
          <div className="space-y-6">
            {/* Upcoming Meetings */}
            <Collapsible open={isUpcomingOpen} onOpenChange={setIsUpcomingOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="w-full justify-between p-4 h-14 border-2 hover:border-primary/50 transition-all">
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-foreground" />
                    <span className="font-semibold text-foreground text-lg">
                      Upcoming Meetings ({calendarData.upcoming.length})
                    </span>
                  </div>
                  {isUpcomingOpen ? (
                    <ChevronDown className="h-5 w-5 text-foreground" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 mt-4">
                {calendarData.upcoming.length > 0 ? (
                  calendarData.upcoming.map((meeting) => (
                    <MeetingCard key={meeting.id} meeting={meeting} />
                  ))
                ) : (
                  <p className="text-foreground/60 text-center py-8">
                    No upcoming meetings found
                  </p>
                )}
              </CollapsibleContent>
            </Collapsible>

            {/* Past Meetings */}
            <Collapsible open={isPastOpen} onOpenChange={setIsPastOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" className="w-full justify-between p-4 h-14 border-2 hover:border-primary/50 transition-all">
                  <div className="flex items-center space-x-3">
                    <CalendarIcon className="h-5 w-5 text-foreground" />
                    <span className="font-semibold text-foreground text-lg">
                      Past Meetings ({calendarData.past.length})
                    </span>
                  </div>
                  {isPastOpen ? (
                    <ChevronDown className="h-5 w-5 text-foreground" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 mt-4">
                {calendarData.past.length > 0 ? (
                  calendarData.past.map((meeting) => (
                    <MeetingCard 
                      key={meeting.id} 
                      meeting={meeting} 
                    />
                  ))
                ) : (
                  <p className="text-foreground/60 text-center py-8">
                    No past meetings found
                  </p>
                )}
              </CollapsibleContent>
            </Collapsible>
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <CalendarIcon className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-semibold text-foreground">No Calendar Data</h3>
                <p className="text-sm text-foreground/70">
                  {connectionStatus?.success 
                    ? "Click 'Refresh Calendar' to fetch your meetings."
                    : "Your meetings are being loaded automatically..."
                  }
                </p>
                {connectionStatus?.success ? (
                  <Button onClick={handleRefreshCalendar} disabled={isLoadingCalendar}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingCalendar ? 'animate-spin' : ''}`} />
                    {isLoadingCalendar ? 'Loading...' : 'Fetch Calendar'}
                  </Button>
                ) : (
                  <Button onClick={establishConnection} disabled={isLoadingCalendar}>
                    {isLoadingCalendar ? 'Loading...' : 'Load Meetings'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}