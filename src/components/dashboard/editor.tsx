'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { Sparkles, Tag, Trash2, X } from 'lucide-react';
import { doc, serverTimestamp } from 'firebase/firestore';

import { suggestTags } from '@/ai/flows/ai-tagging-assistant-flow';
import { useFirestore, useUser, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import type { Note } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


const getTitleFromContent = (content: string): string => {
  if (!content) return 'Untitled Note';
  const firstLine = content.split('\n')[0].trim();
  return firstLine.length > 0 ? firstLine.slice(0, 50) : 'Untitled Note';
};

type EditorProps = {
  note: Note;
  onNoteDeleted: (id: string) => void;
};

export function Editor({ note, onNoteDeleted }: EditorProps) {
  const [content, setContent] = useState(note.content);
  const [tags, setTags] = useState<string[]>(note.tags);
  const [tagInput, setTagInput] = useState('');
  const [isSaving, startSavingTransition] = useTransition();
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setContent(note.content);
    setTags(note.tags);
    setSuggestedTags([]);
  }, [note.id, note.content, note.tags]);

  const debouncedSave = useDebouncedCallback(() => {
    if (!user) return;
    startSavingTransition(() => {
        const noteRef = doc(firestore, 'users', user.uid, 'notes', note.id);
        const updatedData = {
            content,
            tags,
            title: getTitleFromContent(content),
            updatedAt: serverTimestamp(),
        };
        updateDocumentNonBlocking(noteRef, updatedData);
    });
  }, 1000);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    debouncedSave();
  };
  
  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(e.target.value);
  }

  const handleAddTag = () => {
    if (tagInput && !tags.includes(tagInput.toLowerCase()) && user) {
      const newTags = [...tags, tagInput.toLowerCase()];
      setTags(newTags);
      setTagInput('');
      startSavingTransition(() => {
        const noteRef = doc(firestore, 'users', user.uid, 'notes', note.id);
        const updatedData = { tags: newTags, updatedAt: serverTimestamp() };
        updateDocumentNonBlocking(noteRef, updatedData);
      });
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    if (!user) return;
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    startSavingTransition(() => {
        const noteRef = doc(firestore, 'users', user.uid, 'notes', note.id);
        const updatedData = { tags: newTags, updatedAt: serverTimestamp() };
        updateDocumentNonBlocking(noteRef, updatedData);
    });
  }

  const handleSuggestTags = () => {
    if (!content) {
        toast({ title: "Cannot suggest tags", description: "Write some content first.", variant: 'destructive' });
        return;
    }
    startSuggestionTransition(async () => {
        const result = await suggestTags({ noteContent: content });
        const newSuggestions = result.tags.filter(t => !tags.includes(t));
        setSuggestedTags(newSuggestions);
    });
  }
  
  const addSuggestedTag = (tag: string) => {
    if (!tags.includes(tag) && user) {
        const newTags = [...tags, tag];
        setTags(newTags);
        setSuggestedTags(suggestedTags.filter(t => t !== tag));
        startSavingTransition(() => {
            const noteRef = doc(firestore, 'users', user.uid, 'notes', note.id);
            const updatedData = { tags: newTags, updatedAt: serverTimestamp() };
            updateDocumentNonBlocking(noteRef, updatedData);
        });
    }
  }

  const handleDelete = async () => {
    if (!user) return;
    const noteRef = doc(firestore, 'users', user.uid, 'notes', note.id);
    deleteDocumentNonBlocking(noteRef);
    onNoteDeleted(note.id);
    toast({ title: "Note Deleted", description: `"${note.title}" has been moved to trash.` });
  }

  return (
    <div className="flex h-full flex-col p-4 md:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold font-headline truncate pr-4">{note.title}</h2>
        <div className="flex items-center gap-2">
           {isSaving && <p className="text-sm text-muted-foreground">Saving...</p>}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your note titled &quot;{note.title}&quot;.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0">
          <Textarea
            value={content}
            onChange={handleContentChange}
            placeholder="Start writing..."
            className="flex-1 resize-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0 text-base"
          />
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="text-sm font-medium block mb-2">Tags</label>
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-sm py-1 pl-3 pr-2">
                {tag}
                <button onClick={() => handleRemoveTag(tag)} className="ml-1.5 rounded-full hover:bg-primary/20">
                    <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Input 
                value={tagInput}
                onChange={handleTagInputChange}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="Add a tag..."
                className="flex-1"
            />
            <Button onClick={handleAddTag} size="icon"><Tag className="h-4 w-4" /></Button>
          </div>
        </div>

        <div>
            <Button onClick={handleSuggestTags} disabled={isSuggesting} variant="outline" size="sm">
                <Sparkles className="h-4 w-4 mr-2" />
                {isSuggesting ? 'Thinking...' : 'AI Suggest Tags'}
            </Button>
            {isSuggesting && <div className="flex flex-wrap gap-2 mt-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-16" />
            </div>}
            {suggestedTags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                    {suggestedTags.map(tag => (
                        <button key={tag} onClick={() => addSuggestedTag(tag)}>
                            <Badge variant="outline" className="text-sm py-1 px-3 cursor-pointer hover:bg-accent hover:text-accent-foreground">
                                + {tag}
                            </Badge>
                        </button>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
