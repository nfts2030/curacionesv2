'use client';
import { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ProjectSidebar from '@/components/project-sidebar';
import ProjectView from '@/components/project-view';
import { mockProjects, mockTasks, mockStickyNotes, mockUsers } from '@/lib/data';
import type { Project, Task, StickyNote, User } from '@/lib/types';

type VisionaryCanvasProps = {
  onLogout: () => void;
};

export default function VisionaryCanvas({ onLogout }: VisionaryCanvasProps) {
  const [projects] = useState<Project[]>(mockProjects);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [stickyNotes, setStickyNotes] = useState<StickyNote[]>(mockStickyNotes);
  const [users] = useState<User[]>(mockUsers);
  const [activeProject, setActiveProject] = useState<Project>(projects[0]);

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
  };
  
  const addTask = (newTask: Task) => {
    setTasks([...tasks, newTask]);
  }

  const updateStickyNote = (updatedNote: StickyNote) => {
    setStickyNotes(stickyNotes.map(note => note.id === updatedNote.id ? updatedNote : note));
  }
  
  const addStickyNote = (newNote: StickyNote) => {
    setStickyNotes([...stickyNotes, newNote]);
  }
  
  const updateAllStickyNotes = (updatedNotes: StickyNote[]) => {
    const updatedNoteIds = new Set(updatedNotes.map(un => un.id));
    const otherNotes = stickyNotes.filter(sn => !updatedNoteIds.has(sn.id));
    setStickyNotes([...otherNotes, ...updatedNotes]);
  }
  
  return (
    <SidebarProvider>
      <Sidebar className="bg-black">
        <ProjectSidebar 
          projects={projects} 
          activeProject={activeProject}
          setActiveProject={setActiveProject}
          onLogout={onLogout}
          users={users}
        />
      </Sidebar>
      <SidebarInset>
        <ProjectView 
          project={activeProject} 
          tasks={tasks.filter(t => t.projectId === activeProject.id)}
          stickyNotes={stickyNotes.filter(s => s.projectId === activeProject.id)}
          users={users}
          updateTask={updateTask}
          addTask={addTask}
          updateStickyNote={updateStickyNote}
          addStickyNote={addStickyNote}
          updateAllStickyNotes={updateAllStickyNotes}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
