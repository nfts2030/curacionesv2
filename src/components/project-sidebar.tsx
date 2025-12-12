'use client';
import { SidebarHeader, SidebarContent, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Folder, LogOut } from 'lucide-react';
import type { Project, User } from '@/lib/types';
import Image from 'next/image';

type ProjectSidebarProps = {
  projects: Project[];
  activeProject: Project;
  setActiveProject: (project: Project) => void;
  onLogout: () => void;
  users: User[];
};

export default function ProjectSidebar({ projects, activeProject, setActiveProject, onLogout, users }: ProjectSidebarProps) {
  const currentUser = users[0]; // Simulated current user

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Image src="https://pinchechucho.com/pinchev2/hospital_5841799.png" width={24} height={24} alt="Visionary Canvas Logo" />
          </div>
          <h1 className="font-headline text-xl font-semibold text-slate-100">Visionary Canvas</h1>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          <div className="px-2 pb-2 text-xs font-medium text-slate-400">PROJECTS</div>
          {projects.map((project) => (
            <SidebarMenuItem key={project.id}>
              <SidebarMenuButton 
                onClick={() => setActiveProject(project)}
                isActive={activeProject.id === project.id}
                className={`font-body ${activeProject.id === project.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20' : 'text-slate-300 hover:bg-slate-700/50'}`}
              >
                <Folder className="h-4 w-4" />
                <span>{project.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
           <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
              <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="font-semibold text-slate-200">{currentUser.name}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={onLogout} className="text-slate-400 hover:text-white hover:bg-slate-700/50">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
