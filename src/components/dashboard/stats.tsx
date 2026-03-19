import type { Note } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tag, FileText } from "lucide-react";

type StatsProps = {
  notes: Note[];
};

export function Stats({ notes }: StatsProps) {
  const totalNotes = notes.length;
  const totalTags = new Set(notes.flatMap(note => note.tags)).size;

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalNotes}</div>
        </CardContent>
      </Card>
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Unique Tags</CardTitle>
          <Tag className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalTags}</div>
        </CardContent>
      </Card>
    </div>
  );
}
