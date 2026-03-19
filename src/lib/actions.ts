'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { mockNotes } from './mock-data';
import type { Note } from './types';

// Helper to simulate database latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to extract title from content
const getTitleFromContent = (content: string): string => {
  if (!content) return 'Untitled Note';
  const firstLine = content.split('\n')[0].trim();
  return firstLine.length > 0 ? firstLine.slice(0, 50) : 'Untitled Note';
};

// --- Note Actions ---

let notes: Note[] = [...mockNotes];

export async function getNotes(): Promise<Note[]> {
  await delay(200);
  return notes;
}

export async function getNote(id: string): Promise<Note | undefined> {
  await delay(100);
  return notes.find(note => note.id === id);
}

export async function createNote(): Promise<Note> {
  await delay(300);
  const newNote: Note = {
    id: Date.now().toString(),
    title: 'New Note',
    content: '',
    tags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(newNote);
  revalidatePath('/dashboard');
  return newNote;
}

export async function updateNote(
  id: string,
  content: string,
  tags: string[]
): Promise<Note | undefined> {
  await delay(300);
  const noteIndex = notes.findIndex(note => note.id === id);
  if (noteIndex === -1) return undefined;

  const updatedNote = {
    ...notes[noteIndex],
    content,
    tags,
    title: getTitleFromContent(content),
    updatedAt: new Date().toISOString(),
  };

  notes[noteIndex] = updatedNote;
  // Make sure the most recently updated note is at the top
  notes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  revalidatePath('/dashboard');
  return updatedNote;
}

export async function deleteNote(id: string): Promise<{ success: boolean }> {
  await delay(300);
  const initialLength = notes.length;
  notes = notes.filter(note => note.id !== id);
  
  if (notes.length < initialLength) {
    revalidatePath('/dashboard');
    return { success: true };
  }
  return { success: false };
}


// --- Auth Actions ---

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function login(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      error: 'Invalid email or password.',
    };
  }
  
  await delay(500);

  // In a real app, you'd verify credentials here.
  // We'll simulate a successful login.
  
  redirect('/dashboard');
}


const signupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

export async function signup(prevState: any, formData: FormData) {
    const validatedFields = signupSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
        error: 'Invalid email or password must be at least 6 characters.',
        };
    }

    await delay(500);
    // In a real app, you'd create a new user here.
    
    redirect('/dashboard');
}

export async function logout() {
  // In a real app, you would clear the user's session here.
  redirect('/login');
}
