'use client';
import { SidebarHeader, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator, SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Folder, LogOut, PlusCircle, Users, Settings, Pencil, Trash2 } from 'lucide-react';
import type { Project, Group } from '@/lib/types';
import Image from 'next/image';
import type { User as FirebaseUser } from 'firebase/auth';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { cn } from '@/lib/utils';

type ProjectSidebarProps = {
  projects: Project[];
  activeProject: Project | null;
  setActiveProject: (project: Project) => void;
  onLogout: () => void;
  user: FirebaseUser;
  onNewProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  isAdmin: boolean;
  onNewGroup: () => void;
  onEditGroup: () => void;
  groups: Group[];
  activeGroup: Group | null;
  setActiveGroup: (group: Group) => void;
};

export default function ProjectSidebar({ 
  projects, 
  activeProject, 
  setActiveProject, 
  onLogout, 
  user, 
  onNewProject,
  onEditProject,
  onDeleteProject,
  isAdmin, 
  onNewGroup, 
  onEditGroup, 
  groups, 
  activeGroup, 
  setActiveGroup 
}: ProjectSidebarProps) {

  const handleGroupChange = (groupId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (group) {
      setActiveGroup(group);
    }
  };
  
  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Image src="https://pinchechucho.com/pinchev2/hospital_5841799.png" width={24} height={24} alt="CURACIONES V3 Logo" />
          </div>
          <h1 className="font-headline text-xl font-semibold text-white">CURACIONES V3</h1>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 text-base font-semibold">
            <Users className="h-6 w-6 text-emerald-400" />
            <span className="text-base font-semibold">GRUPOS</span>
          </SidebarGroupLabel>
          <div className="p-2 space-y-2">
            <div className="flex items-center gap-2">
              <Select value={activeGroup?.id || ''} onValueChange={handleGroupChange}>
                <SelectTrigger className="w-full bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Select a group" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700 text-white">
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>{group.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isAdmin && activeGroup && (
                <Button onClick={onEditGroup} variant="ghost" size="icon" className="text-sidebar-foreground/70 hover:text-sidebar-foreground flex-shrink-0">
                  <Settings className="h-4 w-4" />
                </Button>
              )}
            </div>
            {isAdmin && (
              <Button onClick={onNewGroup} variant="default" className="w-full bg-sidebar-accent/90 text-sidebar-accent-foreground hover:bg-sidebar-accent">
                <PlusCircle className="mr-2 h-4 w-4" />
                NUEVO GRUPO
              </Button>
            )}
          </div>
        </SidebarGroup>
        
        <SidebarSeparator />
        
        <SidebarGroup>
            <SidebarGroupLabel className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Folder className="h-6 w-6 text-amber-400" />
                    <span className="text-base font-semibold">PROYECTOS</span>
                </div>
            </SidebarGroupLabel>
            <div className="p-2 space-y-2">
                 <Button onClick={onNewProject} variant="default" className="w-full bg-sidebar-accent/90 text-sidebar-accent-foreground hover:bg-sidebar-accent" disabled={!activeGroup}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    NUEVO PROYECTO
                </Button>
                <SidebarMenu>
                  {projects.map((project) => (
                    <SidebarMenuItem key={project.id} className="group/item">
                      <SidebarMenuButton
                        onClick={() => setActiveProject(project)}
                        isActive={activeProject?.id === project.id}
                        className={`font-body ${activeProject?.id === project.id ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}
                      >
                        <Folder className="h-4 w-4" />
                        <span className="flex-1 truncate">{project.name}</span>
                      </SidebarMenuButton>
                       {isAdmin && (
                        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center opacity-0 group-hover/item:opacity-100 transition-opacity">
                          <Button onClick={() => onEditProject(project)} variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-white">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button onClick={() => onDeleteProject(project)} variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
            </div>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-4 border-t border-gray-800 flex items-center justify-between">
           <div className="flex items-center gap-2 overflow-hidden">
            <Avatar>
              <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName ?? ''} />
              <AvatarFallback>{user.displayName ? user.displayName.charAt(0) : user.email?.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="font-semibold text-white truncate">{user.displayName ?? user.email}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout} className="text-gray-400 hover:text-white hover:bg-gray-800 flex-shrink-0">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
