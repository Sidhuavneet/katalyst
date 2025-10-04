import { Meeting } from "@/types/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users, FileText, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

interface MeetingCardProps {
  meeting: Meeting;
  isPast: boolean;
  onGenerateSummary?: (meeting: Meeting) => void;
}

export function MeetingCard({ meeting, isPast, onGenerateSummary }: MeetingCardProps) {
  const [showDescription, setShowDescription] = useState(false);
  
  const startDate = new Date(meeting.start);
  const endDate = new Date(meeting.end);
  const duration = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60));

  return (
    <Card className="hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{meeting.title}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-2">
              <Calendar className="w-4 h-4" />
              {format(startDate, "MMM dd, yyyy")}
            </CardDescription>
          </div>
          {isPast && (
            <Badge variant="secondary" className="ml-2">Past</Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {format(startDate, "HH:mm")} - {format(endDate, "HH:mm")}
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {duration} min
          </div>
        </div>

        {meeting.attendees && meeting.attendees.length > 0 && (
          <div className="flex items-start gap-2 text-sm">
            <Users className="w-4 h-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <span className="text-muted-foreground">Attendees: </span>
              <span className="text-foreground">{meeting.attendees.join(", ")}</span>
            </div>
          </div>
        )}

        {meeting.description && (
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDescription(!showDescription)}
              className="h-auto p-0 text-sm text-muted-foreground hover:text-foreground"
            >
              <FileText className="w-4 h-4 mr-1" />
              {showDescription ? "Hide" : "Show"} description
            </Button>
            {showDescription && (
              <p className="text-sm text-muted-foreground pl-5">{meeting.description}</p>
            )}
          </div>
        )}

        {isPast && !meeting.summary && onGenerateSummary && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onGenerateSummary(meeting)}
            className="w-full"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Generate AI Summary
          </Button>
        )}

        {meeting.summary && (
          <div className="bg-accent/50 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="w-4 h-4 text-primary" />
              AI Summary
            </div>
            <p className="text-sm text-muted-foreground">{meeting.summary}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
