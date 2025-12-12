'use client';
import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ProjectSidebar from '@/components/project-sidebar';
import ProjectView from '@/components/project-view';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, query } from 'firebase/firestore';
import type { Project, Task, StickyNote, User, Group } from '@/lib/types';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { User as FirebaseUser } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

type VisionaryCanvasProps = {
  onLogout: () => void;
  user: FirebaseUser;
};

const ADMIN_UID = 'MsR6jT2aB4Z8xW9D1E1fG2H3J4k5';

export default function VisionaryCanvas({ onLogout, user }: VisionaryCanvasProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const isAdmin = user.uid === ADMIN_UID;
  const { isUserLoading } = useUser();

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

  // Step 1: Fetch all groups. The security rules now permit this for any authenticated user.
  const groupsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'groups');
  }, [firestore]);

  const { data: allGroups, isLoading: groupsLoading } = useCollection<Group>(groupsQuery);
  
  // Filter groups to only those the user is a member of.
  const userGroups = useMemo(() => {
    if (!allGroups || !user?.uid) return [];
    return allGroups.filter(group => group.members.includes(user.uid));
  }, [allGroups, user?.uid]);


  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Step 2: Set the active group from the user's filtered list.
  useEffect(() => {
    if (userGroups && userGroups.length > 0 && !activeGroup) {
      setActiveGroup(userGroups[0]);
    } else if (userGroups && !userGroups.find(g => g.id === activeGroup?.id)) {
      // If the active group is no longer in the list of available groups, reset it.
      setActiveGroup(userGroups[0] || null);
    }
  }, [userGroups, activeGroup]);

  // Step 3: Fetch projects for the active group.
  const projectsRef = useMemoFirebase(() => 
    (firestore && activeGroup) ? collection(firestore, 'groups', activeGroup.id, 'projects') : null,
    [firestore, activeGroup]
  );
  const { data: projects, isLoading: projectsLoading } = useCollection<Project>(projectsRef);

  // Step 4: Set the active project when projects for the active group load.
  useEffect(() => {
    if (projects && projects.length > 0) {
      // If there's no active project, or the active project isn't in the new list of projects, set it to the first one.
      if (!activeProject || !projects.find(p => p.id === activeProject.id)) {
        setActiveProject(projects[0]);
      }
    } else if (projects && projects.length === 0) {
      // If the group has no projects, set active project to null.
      setActiveProject(null);
    }
  }, [projects, activeProject]);


  // Step 5: Fetch tasks and notes for the active project.
  const tasksRef = useMemoFirebase(() => 
    (firestore && activeGroup && activeProject) ? collection(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'tasks') : null,
    [firestore, activeGroup, activeProject]
  );
  const stickyNotesRef = useMemoFirebase(() => 
    (firestore && activeGroup && activeProject) ? collection(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'stickyNotes') : null,
    [firestore, activeGroup, activeProject]
  );
  
  const { data: tasks } = useCollection<Task>(tasksRef);
  const { data: stickyNotes } = useCollection<StickyNote>(stickyNotesRef);

  // --- Data Mutation Functions ---
  const updateTask = (updatedTask: Partial<Task>) => {
    if (!firestore || !activeGroup || !activeProject || !updatedTask.id) return;
    const taskRef = doc(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'tasks', updatedTask.id);
    updateDocumentNonBlocking(taskRef, updatedTask);
  };
  
  const addTask = (newTask: Partial<Task>) => {
    if (!firestore || !activeGroup || !activeProject) return;
    const newTasksRef = collection(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'tasks');
    addDocumentNonBlocking(newTasksRef, { ...newTask });
  }

  const updateStickyNote = (updatedNote: Partial<StickyNote>) => {
    if (!firestore || !activeGroup || !activeProject || !updatedNote.id) return;
    const noteRef = doc(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'stickyNotes', updatedNote.id);
    updateDocumentNonBlocking(noteRef, updatedNote);
  }
  
  const addStickyNote = (newNote: Partial<StickyNote>) => {
    if (!firestore || !activeGroup || !activeProject) return;
    const newNotesRef = collection(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'stickyNotes');
    addDocumentNonBlocking(newNotesRef, { ...newNote });
  }
  
  const updateAllStickyNotes = async (updatedNotes: StickyNote[]) => {
    if (!firestore || !activeGroup || !activeProject) return;
    const batch = writeBatch(firestore);
    updatedNotes.forEach(note => {
      const noteRef = doc(firestore, 'groups', activeGroup.id, 'projects', activeProject.id, 'stickyNotes', note.id);
      batch.update(noteRef, { x: note.x, y: note.y });
    });
    await batch.commit();
  }

  const handleNewProject = () => {
    if (!activeGroup) {
      toast({ variant: 'destructive', title: "No Active Group", description: "You must select a group before adding a project." });
      return;
    }
    const projectName = prompt("Enter the name for your new project:");
    if (projectName && projectName.trim() !== "") {
      const newProjectData = {
        name: projectName.trim(),
        groupId: activeGroup.id,
      };
      if (projectsRef) {
        addDocumentNonBlocking(projectsRef, newProjectData).then((docRef) => {
          if(docRef) {
            setActiveProject({ ...newProjectData, id: docRef.id });
          }
          toast({
            title: "Project Created",
            description: `"${projectName}" has been successfully created in group "${activeGroup.name}".`,
          });
        });
      }
    }
  };

  // --- Rendering Logic ---

  const renderContent = () => {
    // 0. Wait for user to be fully loaded.
    if (isUserLoading) {
       return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground">Authenticating...</p>
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
       );
    }

    // 1. Wait for groups to finish loading
    if (groupsLoading) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground">Loading groups...</p>
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      );
    }

    // 2. Handle case where user is not in any groups
    if (!userGroups || userGroups.length === 0) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
            <div className="flex flex-col items-center gap-4 text-center">
                <h2 className="font-headline text-2xl font-bold">No Groups Found</h2>
                <p className="text-muted-foreground">You are not a member of any groups yet.</p>
                <p className="text-sm text-muted-foreground max-w-md">Contact an administrator to be added to a group to start collaborating on projects.</p>
            </div>
        </div>
      );
    }
    
    // 3. Wait for projects to load for the active group
    if (projectsLoading || !activeGroup) {
       return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground">Loading projects...</p>
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
       );
    }

    // 4. Render the main view
    return (
      <ProjectView 
        project={activeProject} 
        tasks={tasks || []}
        stickyNotes={stickyNotes || []}
        users={users}
        updateTask={updateTask}
        addTask={addTask}
        updateStickyNote={updateStickyNote}
        addStickyNote={addStickyNote}
        updateAllStickyNotes={updateAllStickyNotes}
      />
    );
  }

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
        {renderContent()}
      </SidebarInset>
    </SidebarProvider>
  );
}
