'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import KanbanBoard from "@/components/kanban/kanban-board";
import StickyNotesBoard from "@/components/stickies/sticky-notes-board";
import type { Project, Task, StickyNote, User } from '@/lib/types';
import { Folder } from "lucide-react";

type ProjectViewProps = {
  project: Project | null;
  tasks: Task[];
  stickyNotes: StickyNote[];
  users: User[];
  updateTask: (task: Partial<Task>) => void;
  addTask: (task: Partial<Task>) => void;
  updateStickyNote: (note: Partial<StickyNote>) => void;
  addStickyNote: (note: Partial<StickyNote>) => void;
  updateAllStickyNotes: (notes: StickyNote[]) => void;
};

export default function ProjectView({ project, tasks, stickyNotes, users, updateTask, addTask, updateStickyNote, addStickyNote, updateAllStickyNotes }: ProjectViewProps) {
  const marqueeText = stickyNotes.map(note => note.content.split(' ').slice(0,5).join(' ')).join(' • ');

  if (!project) {
    return (
      <div className="flex flex-col h-full bg-card/30 rounded-xl m-2 border border-border/50 overflow-hidden items-center justify-center text-center">
        <Folder className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h2 className="font-headline text-3xl font-bold text-foreground">Select a project</h2>
        <p className="text-muted-foreground mt-2">Choose a project from the sidebar to see its tasks and notes.<br/>If you don't have any projects, create one to get started.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-card/30 rounded-xl m-2 border border-border/50 overflow-hidden">
      <header className="p-6 border-b border-border/50">
        {stickyNotes.length > 0 && (
          <div className="relative flex overflow-hidden mb-4">
            <div className="animate-marquee whitespace-nowrap text-muted-foreground">
              <span className="mx-4">{marqueeText}</span>
              <span className="mx-4">{marqueeText}</span>
            </div>
          </div>
        )}
        <h2 className="font-headline text-3xl font-bold text-foreground">{project.name}</h2>
      </header>
      <main className="flex-1 p-6 overflow-auto">
        <Tabs defaultValue="kanban" className="h-full flex flex-col">
          <TabsList className="bg-secondary/50 border border-border/50 w-fit">
            <TabsTrigger value="kanban" className="data-[state=active]:bg-card data-[state=active]:text-foreground">Kanban Board</TabsTrigger>
            <TabsTrigger value="stickies" className="data-[state=active]:bg-card data-[state=active]:text-foreground">Sticky Notes</TabsTrigger>
          </TabsList>
          <TabsContent value="kanban" className="flex-1 mt-6">
            <KanbanBoard 
              tasks={tasks}
              users={users}
              projectId={project.id}
              updateTask={updateTask}
              addTask={addTask}
            />
          </TabsContent>
          <TabsContent value="stickies" className="flex-1 mt-6 h-[calc(100%-4rem)]">
            <StickyNotesBoard 
              notes={stickyNotes} 
              projectId={project.id}
              updateStickyNote={updateStickyNote}
              addStickyNote={addStickyNote}
              updateAllStickyNotes={updateAllStickyNotes}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
