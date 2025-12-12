'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Sparkles } from 'lucide-react';
import StickyNote from './sticky-note';
import type { StickyNote as StickyNoteType, StickyNoteColor } from '@/lib/types';
import { suggestStickyNoteLayout } from '@/ai/flows/suggest-sticky-note-layout';
import { useToast } from '@/hooks/use-toast';

type StickyNotesBoardProps = {
  notes: StickyNoteType[];
  projectId: string;
  updateStickyNote: (note: Partial<StickyNoteType>) => void;
  addStickyNote: (note: Partial<StickyNoteType>) => void;
  updateAllStickyNotes: (notes: StickyNoteType[]) => void;
};

const noteColors: StickyNoteColor[] = ['yellow', 'green', 'pink', 'blue', 'purple'];
const NOTE_WIDTH = 200;
const NOTE_HEIGHT = 200;

export default function StickyNotesBoard({ notes, projectId, updateStickyNote, addStickyNote, updateAllStickyNotes }: StickyNotesBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [boardSize, setBoardSize] = useState({ width: 0, height: 0 });
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const resizeObserver = new ResizeObserver(() => {
      setBoardSize({ width: board.offsetWidth, height: board.offsetHeight });
    });
    resizeObserver.observe(board);
    return () => resizeObserver.disconnect();
  }, []);

  const handleAddNote = () => {
    // projectId is required for a new note.
    if (!projectId) {
      console.error("Cannot add note without a projectId");
      toast({ variant: "destructive", title: "Error", description: "A project must be selected to add a note." });
      return;
    }
    const newNote: Partial<StickyNoteType> = {
      projectId,
      content: 'New note...',
      color: noteColors[Math.floor(Math.random() * noteColors.length)],
      x: 50,
      y: 50,
      width: NOTE_WIDTH,
      height: NOTE_HEIGHT,
    };
    addStickyNote(newNote);
  };
  
  const handleArrangeWithAI = async () => {
    if (notes.length === 0) {
      toast({ title: "No notes to arrange", description: "Add some sticky notes first." });
      return;
    }
    
    setIsAiLoading(true);
    try {
      const layout = await suggestStickyNoteLayout({
        numNotes: notes.length,
        boardWidth: boardSize.width,
        boardHeight: boardSize.height,
        noteWidth: NOTE_WIDTH,
        noteHeight: NOTE_HEIGHT,
      });

      const updatedNotes = notes.map((note, index) => ({
        ...note,
        x: layout[index].x,
        y: layout[index].y,
      }));
      
      updateAllStickyNotes(updatedNotes);
      toast({ title: "Success", description: "Sticky notes have been arranged by AI." });

    } catch(error) {
      console.error("AI arrangement failed:", error);
      toast({ variant: "destructive", title: "AI Error", description: "Could not arrange sticky notes." });
    } finally {
      setIsAiLoading(false);
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-end mb-4 gap-2">
        <Button onClick={handleArrangeWithAI} variant="outline" className="border-accent/50 text-accent hover:bg-accent/10 hover:text-accent" disabled={isAiLoading}>
          <Sparkles className={`mr-2 h-4 w-4 ${isAiLoading ? 'animate-spin' : ''}`} />
          {isAiLoading ? 'Acomodando...' : 'Acomodar con IA'}
        </Button>
        <Button onClick={handleAddNote} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="mr-2 h-4 w-4" />
          Nueva Notita
        </Button>
      </div>
      <div ref={boardRef} className="flex-1 bg-card/30 rounded-lg border border-border/50 relative overflow-hidden">
        {notes.map((note) => (
          <StickyNote
            key={note.id}
            note={note}
            onUpdate={updateStickyNote}
            bounds={boardRef.current?.getBoundingClientRect()}
          />
        ))}
      </div>
    </div>
  );
}
