'use client';

import { useEffect, useState, useTransition } from 'react';

import { createNote, getNotes } from '@/lib/actions';
import type { Note } from '@/lib/types';
import { Editor } from '@/components/dashboard/editor';
import { NoteList } from '@/components/dashboard/note-list';
import { Stats } from '@/components/dashboard/stats';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';

function WelcomeMessage() {
    return (
        <div className="flex h-full flex-col items-center justify-center text-center p-8">
            <h2 className="text-2xl font-bold font-headline">Welcome to BrutalPad</h2>
            <p className="text-muted-foreground mt-2">Select a note to start editing, or create a new one.</p>
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-full">
            <div className="col-span-1 border-r border-border h-full flex flex-col">
                <div className="p-4 space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Separator />
                <div className="flex-1 p-4 space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </div>
            </div>
            <div className="col-span-1 md:col-span-2 lg:col-span-3 p-8">
                 <Skeleton className="h-8 w-1/3 mb-6" />
                 <Skeleton className="h-full w-full" />
            </div>
        </div>
    )
}

export default function DashboardPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isLoading, startLoadingTransition] = useTransition();

  useEffect(() => {
    startLoadingTransition(async () => {
      const fetchedNotes = await getNotes();
      setNotes(fetchedNotes);
      if (fetchedNotes.length > 0 && !activeNoteId) {
        setActiveNoteId(fetchedNotes[0].id);
      }
    });
  }, [activeNoteId]);

  const activeNote = notes.find(note => note.id === activeNoteId);

  const handleCreateNote = async () => {
    const newNote = await createNote();
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    return newNote.id;
  };
  
  const handleNoteDeleted = (deletedId: string) => {
    setNotes(prev => prev.filter(n => n.id !== deletedId));
    if (activeNoteId === deletedId) {
        const firstNote = notes[0]?.id || null;
        setActiveNoteId(firstNote === deletedId ? (notes[1]?.id || null) : firstNote);
    }
  }

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 flex-1">
      <div className="col-span-1 border-r border-border flex flex-col h-[calc(100vh-4rem)]">
        <NoteList 
            notes={notes} 
            activeNoteId={activeNoteId} 
            onSelectNote={setActiveNoteId} 
            onCreateNote={handleCreateNote}
        />
        <Separator />
        <div className="p-4">
            <Stats notes={notes} />
        </div>
      </div>
      <div className="col-span-1 md:col-span-2 lg:col-span-3 h-[calc(100vh-4rem)] overflow-y-auto">
        {activeNote ? (
            <Editor key={activeNote.id} note={activeNote} onNoteDeleted={handleNoteDeleted}/>
        ) : (
            <WelcomeMessage />
        )}
      </div>
    </div>
  );
}
