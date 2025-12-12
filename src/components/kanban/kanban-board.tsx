'use client';
import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import TaskCard from './task-card';
import TaskModal from './task-modal';
import type { Task, User, TaskStatus } from '@/lib/types';
import type { User as FirebaseUser } from 'firebase/auth';

type KanbanBoardProps = {
  tasks: Task[];
  users: User[];
  projectId: string;
  updateTask: (task: Partial<Task>) => void;
  addTask: (task: Partial<Task>) => void;
};

const columnStyles: Record<TaskStatus, string> = {
  pending: 'border-amber-400/50 text-amber-400',
  'in-progress': 'border-blue-400/50 text-blue-400',
  completed: 'border-primary/50 text-primary',
};

const columnTitles: Record<TaskStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

export default function KanbanBoard({ tasks, users, projectId, updateTask, addTask }: KanbanBoardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [draggedItem, setDraggedItem] = useState<{task: Task, initialStatus: TaskStatus} | null>(null);

  const handleDragStart = (task: Task) => {
    setDraggedItem({task, initialStatus: task.status});
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    e.preventDefault();
    if (draggedItem) {
      updateTask({ ...draggedItem.task, status });
      setDraggedItem(null);
    }
  };

  const columns = useMemo(() => {
    const pending = tasks.filter((task) => task.status === 'pending');
    const inProgress = tasks.filter((task) => task.status === 'in-progress');
    const completed = tasks.filter((task) => task.status === 'completed');
    return { pending, 'in-progress': inProgress, completed };
  }, [tasks]);

  const openNewTaskModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };
  
  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  }

  const handleSaveTask = (taskToSave: Partial<Task>) => {
    if (editingTask) {
      updateTask({ ...editingTask, ...taskToSave});
    } else {
      addTask(taskToSave);
    }
  };

  return (
    <div className="h-full">
      <div className="flex justify-end mb-4">
        <Button onClick={openNewTaskModal} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <PlusCircle className="mr-2 h-4 w-4" />
          Nueva Tarea
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
        {(Object.keys(columns) as TaskStatus[]).map((status) => (
          <div
            key={status}
            className="flex flex-col bg-card/50 rounded-lg border border-border"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, status)}
          >
            <div className={`flex items-center justify-between p-4 border-b-2 ${columnStyles[status]}`}>
              <h3 className="font-headline font-semibold text-lg">{columnTitles[status]}</h3>
              <span className="text-sm font-bold bg-current/20 text-current rounded-full px-2 py-0.5">
                {columns[status].length}
              </span>
            </div>
            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              {columns[status].map((task) => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  users={users} 
                  onClick={() => openEditTaskModal(task)}
                  onDragStart={() => handleDragStart(task)}
                  isDragging={draggedItem?.task.id === task.id}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {isModalOpen && (
        <TaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          task={editingTask}
          onSave={handleSaveTask}
          users={users}
          projectId={projectId}
        />
      )}
    </div>
  );
}
