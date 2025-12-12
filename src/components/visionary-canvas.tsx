'use client';
import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ProjectSidebar from '@/components/project-sidebar';
import ProjectView from '@/components/project-view';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, query, where } from 'firebase/firestore';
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

  // Step 1: Fetch groups the user is a member of.
  // The query is memoized and will only execute when both firestore and user.uid are available.
  const groupsQuery = useMemoFirebase(() => {
    // CRITICAL GUARD: Do not create the query until both Firestore and the user's UID are available.
    // This prevents a query that would violate security rules.
    if (!firestore || !user?.uid) {
      return null;
    }
    // IMPORTANT: This query is what the security rule `allow list: if request.query.where.members.hasAny([request.auth.uid])` is based on.
    // It ensures that users can only fetch the groups they are members of.
    return query(collection(firestore, 'groups'), where('members', 'array-contains', user.uid));
  },[firestore, user]); // DEPEND ON user object to re-run when auth state changes.
  
  const { data: groups, isLoading: groupsLoading } = useCollection<Group>(groupsQuery);

  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  // Step 2: Set the active group once groups are loaded.
  useEffect(() => {
    if (groups && groups.length > 0 && !activeGroup) {
      setActiveGroup(groups[0]);
    } else if (groups && !groups.find(g => g.id === activeGroup?.id)) {
      // If the active group is no longer in the list of available groups, reset it.
      setActiveGroup(groups[0] || null);
    }
  }, [groups, activeGroup]);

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
    if (!groups || groups.length === 0) {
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
