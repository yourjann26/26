'use client';

import { formatDistanceToNow } from 'date-fns';
import { Plus, Search, ArrowDownAZ, ArrowUpAZ, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Timestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import type { Note } from '@/lib/types';
import { cn } from '@/lib/utils';

type NoteListProps = {
  notes: Note[];
  activeNoteId: string | null;
  onSelectNote: (id: string) => void;
  onCreateNote: () => Promise<string | undefined>;
};

type SortMode = 'updatedAt' | 'title-asc' | 'title-desc';

export function NoteList({ notes, activeNoteId, onSelectNote, onCreateNote }: NoteListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('updatedAt');

  const filteredAndSortedNotes = useMemo(() => {
    const filtered = notes.filter(
      note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return filtered.sort((a, b) => {
      switch (sortMode) {
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'updatedAt':
        default:
          const timeA = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : new Date(a.updatedAt).getTime();
          const timeB = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : new Date(b.updatedAt).getTime();
          return timeB - timeA;
      }
    });
  }, [notes, searchTerm, sortMode]);
  
  const handleCreateNote = async () => {
    const newNoteId = await onCreateNote();
    if (newNoteId) {
      onSelectNote(newNoteId);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Button className="w-full" onClick={handleCreateNote}>
            <Plus className="h-4 w-4" />
            New Note
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={sortMode} onValueChange={(value: SortMode) => setSortMode(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updatedAt">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Recently Updated</span>
              </div>
            </SelectItem>
            <SelectItem value="title-asc">
              <div className="flex items-center gap-2">
                <ArrowDownAZ className="h-4 w-4" />
                <span>Title (A-Z)</span>
              </div>
            </SelectItem>
            <SelectItem value="title-desc">
              <div className="flex items-center gap-2">
                <ArrowUpAZ className="h-4 w-4" />
                <span>Title (Z-A)</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto">
        {filteredAndSortedNotes.length > 0 ? (
          <ul className="divide-y divide-border">
            {filteredAndSortedNotes.map(note => (
              <li key={note.id}>
                <button
                  onClick={() => onSelectNote(note.id)}
                  className={cn(
                    'w-full text-left p-4 hover:bg-muted/50 focus:outline-none focus:bg-muted/50 transition-colors',
                    activeNoteId === note.id && 'bg-muted'
                  )}
                >
                  <h3 className="font-semibold truncate">{note.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{note.content || 'No content'}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {note.updatedAt && formatDistanceToNow(note.updatedAt?.toDate ? note.updatedAt.toDate() : new Date(note.updatedAt), { addSuffix: true })}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-4 text-center text-muted-foreground">No notes found.</p>
        )}
      </div>
    </div>
  );
}
