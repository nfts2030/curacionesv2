export type User = {
  id: string;
  name: string;
  avatarUrl?: string;
  email: string;
};

export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export type Task = {
  id: string;
  projectId: string;
  ownerId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignedTo?: string; // Maintained for potential future use with a proper user management system
  assignedToId?: string; // UserId
  imageUrl?: string;
  annotations?: string;
};

export type Project = {
  id: string;
  ownerId: string;
  name: string;
};

export type StickyNoteColor = 'yellow' | 'green' | 'pink' | 'blue' | 'purple';

export type StickyNote = {
  id: string;
  projectId: string;
  ownerId: string;
  content: string;
  color: StickyNoteColor;
  x: number;
  y: number;
  width: number;
  height: number;
};
