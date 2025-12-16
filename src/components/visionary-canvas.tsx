'use client';
import { useState, useEffect, useMemo } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import ProjectSidebar from '@/components/project-sidebar';
import ProjectView from '@/components/project-view';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, query, where, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';
import type { Project, Task, StickyNote, User, Group } from '@/lib/types';
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { User as FirebaseUser, updateProfile } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import GroupModal from './new-group-modal';
import { Button } from './ui/button';

type VisionaryCanvasProps = {
  onLogout: () => void;
  user: FirebaseUser;
};

// Correct Admin UID for nfts2030@gmail.com
const ADMIN_UID = '5EMzZsQxT5SFt9Eh2chPHH3fHsv1';

export default function VisionaryCanvas({ onLogout, user }: VisionaryCanvasProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { isUserLoading } = useUser();
  const isAdmin = user.uid === ADMIN_UID;

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const users: User[] = useMemo(() => {
    if (!user) return [];
    return [
      {
        id: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        avatarUrl: user.photoURL || undefined,
      },
    ];
  }, [user]);

  // Ensure user profile is set on initial load
  useEffect(() => {
    if (user) {
      const username = user.email?.split('@')[0];
      const photo = `https://i.pravatar.cc/150?u=${user.uid}`;
      if (user.displayName !== username || user.photoURL !== photo) {
        updateProfile(user, {
          displayName: username,
          photoURL: photo,
        }).catch(err => console.error("Failed to update profile on load:", err));
      }
    }
  }, [user]);


  const groupsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'groups'), where('members', 'array-contains', user.uid));
  }, [firestore, user?.uid]);

  const { data: userGroups, isLoading: groupsLoading } = useCollection<Group>(groupsQuery);


  const [activeGroup, setActiveGroup] = useState<Group | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    if (userGroups && userGroups.length > 0 && !activeGroup) {
      setActiveGroup(userGroups[0]);
    } else if (userGroups && !userGroups.find(g => g.id === activeGroup?.id)) {
      // If the active group is deleted or no longer visible, switch to the first available one.
      setActiveGroup(userGroups[0] || null);
    }
  }, [userGroups, activeGroup]);

  const projectsRef = useMemoFirebase(() =>
    (firestore && activeGroup) ? collection(firestore, 'groups', activeGroup.id, 'projects') : null,
    [firestore, activeGroup]
  );
  const { data: projects, isLoading: projectsLoading } = useCollection<Project>(projectsRef);

  useEffect(() => {
    if (projects && projects.length > 0) {
      if (!activeProject || !projects.find(p => p.id === activeProject.id)) {
        setActiveProject(projects[0]);
      }
    } else if (projects && projects.length === 0) {
      setActiveProject(null);
    }
  }, [projects, activeProject]);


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
  
  const handleEditProject = (project: Project) => {
    if (!isAdmin) return;
    const newName = prompt("Enter the new name for the project:", project.name);
    if (newName && newName.trim() !== "" && newName.trim() !== project.name) {
      if (firestore && activeGroup) {
        const projectRef = doc(firestore, 'groups', activeGroup.id, 'projects', project.id);
        updateDocumentNonBlocking(projectRef, { name: newName.trim() });
        toast({ title: "Project Updated", description: `Project name changed to "${newName.trim()}".` });
      }
    }
  };

  const handleDeleteProject = (project: Project) => {
    if (!isAdmin) return;
    if (confirm(`Are you sure you want to delete the project "${project.name}"? This action cannot be undone.`)) {
      if (firestore && activeGroup) {
        const projectRef = doc(firestore, 'groups', activeGroup.id, 'projects', project.id);
        deleteDocumentNonBlocking(projectRef);
        toast({ title: "Project Deleted", description: `"${project.name}" has been deleted.` });
        if (activeProject?.id === project.id) {
          setActiveProject(null);
        }
      }
    }
  };

  const handleOpenNewGroup = () => {
    setEditingGroup(null);
    setIsGroupModalOpen(true);
  };
  
  const handleOpenEditGroup = () => {
    if (activeGroup) {
      setEditingGroup(activeGroup);
      setIsGroupModalOpen(true);
    }
  };

  const handleSaveGroup = async (groupData: { name: string; members: string[] }) => {
    if (!firestore) return;
    
    if (editingGroup) {
      // Update existing group
      const groupRef = doc(firestore, 'groups', editingGroup.id);
      await updateDoc(groupRef, { name: groupData.name, members: groupData.members });
      toast({
        title: "Group Updated",
        description: `Group "${groupData.name}" has been updated.`,
      });
    } else {
      // Create new group
      const groupsCollection = collection(firestore, 'groups');
      const newGroup = {
        name: groupData.name,
        members: groupData.members,
        ownerId: user.uid,
      };
      const newDoc = await addDoc(groupsCollection, newGroup);
      // Set the newly created group as the active group
      setActiveGroup({...newGroup, id: newDoc.id});
      toast({
        title: "Group Created",
        description: `Group "${groupData.name}" has been created.`,
      });
    }
    setIsGroupModalOpen(false);
    setEditingGroup(null);
  };

  const renderContent = () => {
    if (isUserLoading || groupsLoading) {
       return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-4">
            <p className="text-muted-foreground">Loading collaborative space...</p>
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
       );
    }

    if (!isAdmin && (!userGroups || userGroups.length === 0)) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
            <div className="flex flex-col items-center gap-4 text-center">
                <h2 className="font-headline text-2xl font-bold">No Groups Found</h2>
                <p className="text-muted-foreground max-w-md">You are not a member of any groups yet. Contact an administrator to be added to a group to start collaborating on projects.</p>
            </div>
        </div>
      );
    }

    if (isAdmin && (!userGroups || userGroups.length === 0)) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-background/50">
          <div className="flex flex-col items-center gap-4 text-center">
            <h2 className="font-headline text-2xl font-bold">Welcome, Admin!</h2>
            <p className="text-muted-foreground">Create your first group to get started.</p>
            <Button onClick={handleOpenNewGroup}>Create New Group</Button>
          </div>
        </div>
      );
    }

    if (projectsLoading) {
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
          onEditProject={handleEditProject}
          onDeleteProject={handleDeleteProject}
          isAdmin={isAdmin}
          onNewGroup={handleOpenNewGroup}
          onEditGroup={handleOpenEditGroup}
          groups={userGroups || []}
          activeGroup={activeGroup}
          setActiveGroup={setActiveGroup}
        />
      </Sidebar>
      <SidebarInset>
        {renderContent()}
      </SidebarInset>
      {isGroupModalOpen && (
        <GroupModal
          isOpen={isGroupModalOpen}
          onClose={() => setIsGroupModalOpen(false)}
          onSave={handleSaveGroup}
          adminId={user.uid}
          group={editingGroup}
        />
      )}
    </SidebarProvider>
  );
}
