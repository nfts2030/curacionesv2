'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import KanbanBoard from "@/components/kanban/kanban-board";
import StickyNotesBoard from "@/components/stickies/sticky-notes-board";
import type { Project, Task, StickyNote, User } from '@/lib/types';

type ProjectViewProps = {
  project: Project;
  tasks: Task[];
  stickyNotes: StickyNote[];
  users: User[];
  updateTask: (task: Task) => void;
  addTask: (task: Task) => void;
  updateStickyNote: (note: StickyNote) => void;
  addStickyNote: (note: StickyNote) => void;
  updateAllStickyNotes: (notes: StickyNote[]) => void;
};

export default function ProjectView({ project, tasks, stickyNotes, users, updateTask, addTask, updateStickyNote, addStickyNote, updateAllStickyNotes }: ProjectViewProps) {
  const marqueeText = stickyNotes.map(note => note.content.split(' ').slice(0,5).join(' ')).join(' • ');

  return (
    <div className="flex flex-col h-full bg-slate-900/50 rounded-xl m-2 border border-slate-800/50 overflow-hidden">
      <header className="p-6 border-b border-slate-800/50">
        {stickyNotes.length > 0 && (
          <div className="relative flex overflow-hidden mb-4">
            <div className="animate-marquee whitespace-nowrap text-slate-400">
              <span className="mx-4">{marqueeText}</span>
              <span className="mx-4">{marqueeText}</span>
            </div>
          </div>
        )}
        <h2 className="font-headline text-3xl font-bold text-slate-100">{project.name}</h2>
      </header>
      <main className="flex-1 p-6 overflow-auto">
        <Tabs defaultValue="kanban" className="h-full flex flex-col">
          <TabsList className="bg-slate-800/50 border border-slate-700/50 w-fit">
            <TabsTrigger value="kanban" className="data-[state=active]:bg-slate-700">Kanban Board</TabsTrigger>
            <TabsTrigger value="stickies" className="data-[state=active]:bg-slate-700">Sticky Notes</TabsTrigger>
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
