import type { User, Project, Task, StickyNote } from './types';

export const mockUsers: User[] = [
  { id: 'user-1', name: 'Alex Doe', avatarUrl: 'https://i.pravatar.cc/150?u=user-1' },
  { id: 'user-2', name: 'Sam Smith', avatarUrl: 'https://i.pravatar.cc/150?u=user-2' },
  { id: 'user-3', name: 'Casey Jones', avatarUrl: 'https://i.pravatar.cc/150?u=user-3' },
];

export const mockProjects: Project[] = [
  { id: 'proj-1', name: 'Website Redesign' },
  { id: 'proj-2', name: 'Mobile App Launch' },
  { id: 'proj-3', name: 'Q3 Marketing Campaign' },
];

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Design new homepage mockups',
    description: 'Create 3-4 variations of the new homepage design for review.',
    status: 'pending',
    assignedTo: 'user-1',
    imageUrl: 'https://picsum.photos/seed/101/1200/800',
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Develop UI components',
    description: 'Build the basic React components for the new design system.',
    status: 'in-progress',
    assignedTo: 'user-2',
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    title: 'Setup user authentication flow',
    description: 'Implement login and registration pages.',
    status: 'completed',
    assignedTo: 'user-2',
  },
  {
    id: 'task-4',
    projectId: 'proj-2',
    title: 'Finalize app store screenshots',
    description: 'Generate high-quality screenshots for Apple App Store and Google Play Store.',
    status: 'in-progress',
    assignedTo: 'user-3',
    imageUrl: 'https://picsum.photos/seed/102/1200/800',
  },
  {
    id: 'task-5',
    projectId: 'proj-2',
    title: 'Write release notes',
    description: 'Draft the release notes for v1.0 launch.',
    status: 'pending',
    assignedTo: 'user-1',
  },
];

export const mockStickyNotes: StickyNote[] = [
  {
    id: 'note-1',
    projectId: 'proj-1',
    content: 'Idea: Gamify the user onboarding process?',
    color: 'yellow',
    x: 50,
    y: 50,
    width: 200,
    height: 200,
  },
  {
    id: 'note-2',
    projectId: 'proj-1',
    content: 'Remember to check accessibility standards (WCAG 2.1).',
    color: 'pink',
    x: 300,
    y: 100,
    width: 200,
    height: 200,
  },
  {
    id: 'note-3',
    projectId: 'proj-1',
    content: 'API endpoint for user profiles needs to be finalized.',
    color: 'green',
    x: 100,
    y: 300,
    width: 200,
    height: 200,
  },
    {
    id: 'note-4',
    projectId: 'proj-2',
    content: 'Marketing push on social media one week before launch.',
    color: 'blue',
    x: 80,
    y: 120,
    width: 200,
    height: 200,
  },
];
