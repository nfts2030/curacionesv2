'use client';
import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ProjectSidebar from '@/components/project-sidebar';
import ProjectView from '@/components/project-view';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import type { Project, Task, StickyNote, User } from '@/lib/types';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { User as FirebaseUser } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

type VisionaryCanvasProps = {
  onLogout: () => void;
  user: FirebaseUser;
};

export default function VisionaryCanvas({ onLogout, user }: VisionaryCanvasProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  // Create a mock user list based on the logged-in user to avoid security rule violations.
  const users: User[] = useMemo(() => {
    if (!user) return [];
    return [
      {
        id: user.uid,
        name: user.displayName || user.email || 'Demo User',
        email: user.email || '',
        avatarUrl: user.photoURL || undefined,
      },
    ];
  }, [user]);


  // Memoize Firestore references
  const projectsRef = useMemoFirebase(() => collection(firestore, 'users', user.uid, 'projects'), [firestore, user.uid]);
  
  // Fetch data using hooks
  const { data: projects, isLoading: projectsLoading } = useCollection<Project>(projectsRef);

  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Set active project once projects are loaded
  useEffect(() => {
    if (projects && projects.length > 0 && !activeProject) {
      setActiveProject(projects[0]);
    } else if (projects && !projects.find(p => p.id === activeProject?.id)) {
      setActiveProject(projects[0] || null);
    }
  }, [projects, activeProject]);

  const tasksRef = useMemoFirebase(() => 
    activeProject ? collection(firestore, 'users', user.uid, 'projects', activeProject.id, 'tasks') : null,
    [firestore, user.uid, activeProject]
  );
  const stickyNotesRef = useMemoFirebase(() => 
    activeProject ? collection(firestore, 'users', user.uid, 'projects', activeProject.id, 'stickyNotes') : null,
    [firestore, user.uid, activeProject]
  );
  
  const { data: tasks, isLoading: tasksLoading } = useCollection<Task>(tasksRef);
  const { data: stickyNotes, isLoading: stickyNotesLoading } = useCollection<StickyNote>(stickyNotesRef);

  const updateTask = (updatedTask: Partial<Task>) => {
    if (!activeProject || !updatedTask.id) return;
    const taskRef = doc(firestore, 'users', user.uid, 'projects', activeProject.id, 'tasks', updatedTask.id);
    updateDocumentNonBlocking(taskRef, updatedTask);
  };
  
  const addTask = (newTask: Partial<Task>) => {
    if (!activeProject) return;
    const newTasksRef = collection(firestore, 'users', user.uid, 'projects', activeProject.id, 'tasks');
    addDocumentNonBlocking(newTasksRef, { ...newTask, ownerId: user.uid });
  }

  const updateStickyNote = (updatedNote: Partial<StickyNote>) => {
    if (!activeProject || !updatedNote.id) return;
    const noteRef = doc(firestore, 'users', user.uid, 'projects', activeProject.id, 'stickyNotes', updatedNote.id);
    updateDocumentNonBlocking(noteRef, updatedNote);
  }
  
  const addStickyNote = (newNote: Partial<StickyNote>) => {
    if (!activeProject) return;
    const newNotesRef = collection(firestore, 'users', user.uid, 'projects', activeProject.id, 'stickyNotes');
    addDocumentNonBlocking(newNotesRef, { ...newNote, ownerId: user.uid });
  }
  
  const updateAllStickyNotes = async (updatedNotes: StickyNote[]) => {
    if (!activeProject) return;
    const batch = writeBatch(firestore);
    updatedNotes.forEach(note => {
      const noteRef = doc(firestore, 'users', user.uid, 'projects', activeProject.id, 'stickyNotes', note.id);
      batch.update(noteRef, { x: note.x, y: note.y });
    });
    await batch.commit();
  }

  const handleNewProject = () => {
    const projectName = prompt("Enter the name for your new project:");
    if (projectName && projectName.trim() !== "") {
      const newProject = {
        name: projectName.trim(),
        ownerId: user.uid,
      };
      addDocumentNonBlocking(projectsRef, newProject).then((docRef) => {
        if(docRef) {
          setActiveProject({ ...newProject, id: docRef.id });
        }
        toast({
          title: "Project Created",
          description: `"${projectName}" has been successfully created.`,
        });
      });
    }
  };
  
  return (
    <SidebarProvider>
      <Sidebar className="bg-black">
        <ProjectSidebar 
          projects={projects || []} 
          activeProject={activeProject}
          setActiveProject={setActiveProject}
          onLogout={onLogout}
          user={user}
          onNewProject={handleNewProject}
        />
      </Sidebar>
      <SidebarInset>
        <ProjectView 
          project={activeProject!} 
          tasks={tasks || []}
          stickyNotes={stickyNotes || []}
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
