'use client';

import { useEffect, useState, useMemo } from 'react';
import { collection, serverTimestamp, Timestamp } from 'firebase/firestore';

import { useUser, useFirestore, useCollection, addDocumentNonBlocking, useMemoFirebase } from '@/firebase';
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
  const { user } = useUser();
  const firestore = useFirestore();
  
  const notesCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'notes');
  }, [firestore, user]);
  
  const { data: notes, isLoading } = useCollection<Note>(notesCollectionRef);

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  const sortedNotes = useMemo(() => {
    if (!notes) return [];
    return [...notes].sort((a, b) => {
        const timeA = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : new Date(a.updatedAt).getTime();
        const timeB = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : new Date(b.updatedAt).getTime();
        return timeB - timeA;
    });
  }, [notes]);
  
  useEffect(() => {
    if (sortedNotes && sortedNotes.length > 0) {
        if(!activeNoteId || !sortedNotes.find(n => n.id === activeNoteId)) {
            setActiveNoteId(sortedNotes[0].id);
        }
    } else if (!sortedNotes || sortedNotes.length === 0) {
        setActiveNoteId(null);
    }
  }, [sortedNotes, activeNoteId]);

  const activeNote = useMemo(() => sortedNotes.find(note => note.id === activeNoteId), [sortedNotes, activeNoteId]);

  const handleCreateNote = async () => {
    if (!user) return;
    const newNoteData = {
      userId: user.uid,
      title: 'New Note',
      content: '',
      tags: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const notesCol = collection(firestore, 'users', user.uid, 'notes');
    const newNoteRef = await addDocumentNonBlocking(notesCol, newNoteData);
    if (newNoteRef) {
        setActiveNoteId(newNoteRef.id);
        return newNoteRef.id;
    }
  };
  
  const handleNoteDeleted = (deletedId: string) => {
    if (activeNoteId === deletedId) {
        const currentIndex = sortedNotes.findIndex(n => n.id === deletedId);
        if (currentIndex > 0) {
            setActiveNoteId(sortedNotes[currentIndex - 1].id);
        } else if (sortedNotes.length > 1) {
            // current was first, select the new first (which was second)
            const newActiveId = sortedNotes.filter(n => n.id !== deletedId)[0]?.id;
            setActiveNoteId(newActiveId || null);
        } else {
            setActiveNoteId(null);
        }
    }
  }

  if (isLoading && !notes) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 flex-1">
      <div className="col-span-1 border-r border-border flex flex-col h-[calc(100vh-4rem)]">
        <NoteList 
            notes={sortedNotes} 
            activeNoteId={activeNoteId} 
            onSelectNote={setActiveNoteId} 
            onCreateNote={handleCreateNote}
        />
        <Separator />
        <div className="p-4">
            <Stats notes={sortedNotes} />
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
