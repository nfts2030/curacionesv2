'use client';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AnnotationCanvas from './annotation-canvas';
import type { Task, User, TaskStatus } from '@/lib/types';
import { mockUsers } from '@/lib/data';

type TaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onSave: (task: Task) => void;
  users: User[];
  projectId: string;
};

export default function TaskModal({ isOpen, onClose, task, onSave, users, projectId }: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [annotations, setAnnotations] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setAssignedTo(task.assignedTo);
      setStatus(task.status);
      setImageUrl(task.imageUrl);
      setAnnotations(task.annotations);
    } else {
      setTitle('');
      setDescription('');
      setAssignedTo(mockUsers[0].id);
      setStatus('pending');
      setImageUrl(undefined);
      setAnnotations(undefined);
    }
  }, [task, isOpen]);

  const handleSave = () => {
    const taskData: Task = {
      id: task ? task.id : `task-${Date.now()}`,
      projectId,
      title,
      description,
      assignedTo,
      status,
      imageUrl,
      annotations,
    };
    onSave(taskData);
    onClose();
  };
  
  const handleImageUpdate = (dataUrl: string) => {
    if(!imageUrl) {
      setImageUrl(dataUrl);
    }
    setAnnotations(dataUrl);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col bg-slate-900 border-slate-800 text-slate-200">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{task ? 'Edit Task' : 'New Task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update the details for this task.' : 'Fill out the details for the new task.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-y-auto pr-2">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="bg-slate-800 border-slate-700"/>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="bg-slate-800 border-slate-700"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="assignedTo">Assignee</Label>
                <Select value={assignedTo} onValueChange={setAssignedTo}>
                  <SelectTrigger id="assignedTo" className="bg-slate-800 border-slate-700">
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                    {users.map(user => (
                      <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={(value) => setStatus(value as TaskStatus)}>
                  <SelectTrigger id="status" className="bg-slate-800 border-slate-700">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700 text-slate-200">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4">
             <Label>Annotation</Label>
            <AnnotationCanvas
              baseImageUrl={imageUrl}
              annotationDataUrl={annotations}
              onImageUpdate={handleImageUpdate}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="border-slate-700 hover:bg-slate-800">Cancel</Button>
          <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">Save Task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
