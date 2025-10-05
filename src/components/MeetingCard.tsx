import { Meeting } from "@/types/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, ChevronRight, MapPin } from "lucide-react";
import { format, differenceInMinutes } from "date-fns";
import { useState } from "react";

interface MeetingCardProps {
  meeting: Meeting;
}

export function MeetingCard({ meeting }: MeetingCardProps) {
  const [showDescription, setShowDescription] = useState(false);
  
  const startDateTime = meeting.start.dateTime || meeting.start.date;
  const endDateTime = meeting.end.dateTime || meeting.end.date;
  
  if (!startDateTime || !endDateTime) {
    return null; // Skip rendering if no valid start/end time
  }
  
  const startTime = format(new Date(startDateTime), "HH:mm");
  const endTime = format(new Date(endDateTime), "HH:mm");
  const duration = differenceInMinutes(new Date(endDateTime), new Date(startDateTime));
  const isPast = new Date(startDateTime) < new Date();

  return (
    <Card className="mb-4 overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card/80 hover:border-primary/20 transition-all duration-300 hover:shadow-[0_8px_32px_hsl(217_91%_60%/0.1)]">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-1 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">{meeting.summary}</h3>
            <p className="text-muted-foreground text-sm">
              {format(new Date(startDateTime), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
          {isPast && (
            <Badge variant="secondary" className="ml-2 shrink-0">Past</Badge>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/30 border border-border/50">
            <Clock className="w-4 h-4 text-primary" />
            <div>
              <span className="text-muted-foreground text-xs block">Time</span>
              <p className="font-medium">{startTime} - {endTime}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/30 border border-border/50">
            <Users className="w-4 h-4 text-primary" />
            <div>
              <span className="text-muted-foreground text-xs block">Duration</span>
              <p className="font-medium">{duration} minutes</p>
            </div>
          </div>
        </div>

        {meeting.location && (
          <div className="mb-4 p-4 rounded-lg bg-secondary/20 border border-border/30">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground font-medium">Location</p>
                <p className="text-sm">{meeting.location}</p>
              </div>
            </div>
          </div>
        )}

        {meeting.attendees && meeting.attendees.length > 0 && (
          <div className="mb-4 p-4 rounded-lg bg-secondary/20 border border-border/30">
            <p className="text-sm text-muted-foreground mb-3 font-medium">Attendees</p>
            <div className="flex flex-wrap gap-2">
              {meeting.attendees.map((attendee, idx) => (
                <Badge key={idx} variant="outline" className="px-3 py-1 bg-background/50">
                  <Users className="w-3 h-3 mr-1.5" />
                  {attendee.displayName || attendee.email}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {meeting.description && (
          <div className="mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDescription(!showDescription)}
              className="mb-2 hover:bg-secondary/50"
            >
              <ChevronRight className={`w-4 h-4 mr-1 transition-transform duration-200 ${showDescription ? 'rotate-90' : ''}`} />
              {showDescription ? "Hide" : "Show"} Description
            </Button>
            {showDescription && (
              <p className="text-sm text-muted-foreground p-4 rounded-lg bg-secondary/20 border border-border/30 animate-in fade-in-0 slide-in-from-top-1 duration-200">
                {meeting.description}
              </p>
            )}
          </div>
        )}

      </CardContent>
    </Card>
  );
}
