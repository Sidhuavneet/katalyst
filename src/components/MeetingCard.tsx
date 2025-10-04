import { Meeting } from "@/types/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, Sparkles, ChevronRight } from "lucide-react";
import { format, differenceInMinutes } from "date-fns";
import { useState } from "react";

interface MeetingCardProps {
  meeting: Meeting;
  isPast: boolean;
  onGenerateSummary?: (meeting: Meeting) => void;
}

export function MeetingCard({ meeting, isPast, onGenerateSummary }: MeetingCardProps) {
  const [showDescription, setShowDescription] = useState(false);
  
  const startTime = format(new Date(meeting.start), "HH:mm");
  const endTime = format(new Date(meeting.end), "HH:mm");
  const duration = differenceInMinutes(new Date(meeting.end), new Date(meeting.start));

  return (
    <Card className="mb-4 overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card/80 hover:border-primary/20 transition-all duration-300 hover:shadow-[0_8px_32px_hsl(217_91%_60%/0.1)]">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-1 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">{meeting.title}</h3>
            <p className="text-muted-foreground text-sm">
              {format(new Date(meeting.start), "EEEE, MMMM d, yyyy")}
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

        {meeting.attendees && meeting.attendees.length > 0 && (
          <div className="mb-4 p-4 rounded-lg bg-secondary/20 border border-border/30">
            <p className="text-sm text-muted-foreground mb-3 font-medium">Attendees</p>
            <div className="flex flex-wrap gap-2">
              {meeting.attendees.map((attendee, idx) => (
                <Badge key={idx} variant="outline" className="px-3 py-1 bg-background/50">
                  <Users className="w-3 h-3 mr-1.5" />
                  {attendee}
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

        {isPast && onGenerateSummary && !meeting.summary && (
          <Button
            onClick={() => onGenerateSummary(meeting)}
            className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-primary/25 transition-all duration-300"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate AI Summary
          </Button>
        )}

        {meeting.summary && (
          <div className="mt-4 p-5 bg-gradient-to-br from-secondary/40 to-secondary/20 rounded-lg border border-primary/20 animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h4 className="font-semibold">AI Summary</h4>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{meeting.summary}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
