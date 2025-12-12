'use client';
import { useState, useRef, useEffect } from 'react';
import type { StickyNote as StickyNoteType } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

type StickyNoteProps = {
  note: StickyNoteType;
  onUpdate: (note: Partial<StickyNoteType>) => void;
  bounds?: DOMRect;
};

const colorVariants = {
  yellow: 'bg-yellow-200 text-yellow-800 border-yellow-300',
  green: 'bg-green-200 text-green-800 border-green-300',
  pink: 'bg-pink-200 text-pink-800 border-pink-300',
  blue: 'bg-blue-200 text-blue-800 border-blue-300',
  purple: 'bg-purple-200 text-purple-800 border-purple-300',
};

export default function StickyNote({ note, onUpdate, bounds }: StickyNoteProps) {
  const [content, setContent] = useState(note.content);
  const [isDragging, setIsDragging] = useState(false);
  const noteRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setContent(note.content);
  }, [note.content])

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!noteRef.current) return;
    setIsDragging(true);
    const noteRect = noteRef.current.getBoundingClientRect();
    dragOffset.current = {
      x: e.clientX - noteRect.left,
      y: e.clientY - noteRect.top,
    };
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !bounds || !noteRef.current) return;
      
      const noteWidth = noteRef.current.offsetWidth;
      const noteHeight = noteRef.current.offsetHeight;

      let newX = e.clientX - bounds.left - dragOffset.current.x;
      let newY = e.clientY - bounds.top - dragOffset.current.y;

      // Constrain to bounds
      newX = Math.max(0, Math.min(newX, bounds.width - noteWidth));
      newY = Math.max(0, Math.min(newY, bounds.height - noteHeight));

      onUpdate({ id: note.id, x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, bounds, note.id, onUpdate]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };
  
  const handleBlur = () => {
      if (content !== note.content) {
        onUpdate({ id: note.id, content: content});
      }
  }

  return (
    <div
      ref={noteRef}
      className={cn(
        'absolute w-[200px] h-[200px] rounded-lg shadow-lg flex flex-col transition-transform duration-100 ease-linear',
        colorVariants[note.color],
        isDragging ? 'shadow-2xl scale-105 z-10' : 'z-0'
      )}
      style={{
        transform: `translate(${note.x}px, ${note.y}px)`,
        width: `${note.width}px`,
        height: `${note.height}px`,
      }}
    >
      <div
        className="h-6 bg-black/10 rounded-t-lg cursor-move flex items-center justify-center"
        onMouseDown={handleMouseDown}
      >
        <GripVertical className="h-4 w-4 text-black/30" />
      </div>
      <textarea
        value={content}
        onChange={handleContentChange}
        onBlur={handleBlur}
        className="flex-1 p-3 bg-transparent resize-none focus:outline-none font-body text-sm"
        spellCheck="false"
      />
    </div>
  );
}
