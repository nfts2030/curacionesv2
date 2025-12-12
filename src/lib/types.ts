export type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: string; // UserId
  imageUrl?: string;
  annotations?: string;
};

export type Project = {
  id: string;
  name: string;
};

export type StickyNoteColor = 'yellow' | 'green' | 'pink' | 'blue' | 'purple';

export type StickyNote = {
  id: string;
  projectId: string;
  content: string;
  color: StickyNoteColor;
  x: number;
  y: number;
  width: number;
  height: number;
};
