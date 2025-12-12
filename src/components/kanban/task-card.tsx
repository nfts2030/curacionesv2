'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Paperclip } from 'lucide-react';
import type { Task, User } from '@/lib/types';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

type TaskCardProps = {
  task: Task;
  users: User[];
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  isDragging: boolean;
};

export default function TaskCard({ task, users, onClick, onDragStart, isDragging }: TaskCardProps) {
  const assignedUser = useMemo(() => users.find(u => u.id === task.assignedToId), [users, task.assignedToId]);

  return (
    <TooltipProvider>
      <Card 
        className={cn(
          "bg-secondary/50 border-border hover:border-primary/50 cursor-pointer transition-all duration-200",
          isDragging ? "opacity-50 ring-2 ring-primary" : "opacity-100"
        )}
        onClick={onClick}
        draggable
        onDragStart={onDragStart}
      >
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-base font-medium text-foreground">{task.title}</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {task.imageUrl && <Paperclip className="h-4 w-4 text-muted-foreground" />}
          </div>
          {assignedUser && (
            <Tooltip>
              <TooltipTrigger>
                <Avatar className="h-8 w-8">
                  <AvatarImage src={assignedUser.avatarUrl} alt={assignedUser.name} />
                  <AvatarFallback>{assignedUser.name ? assignedUser.name.charAt(0) : '?'}</AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent className="bg-popover border-border text-foreground">
                <p>Assigned to {assignedUser.name}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
