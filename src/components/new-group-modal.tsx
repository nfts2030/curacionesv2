'use client';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import type { Group } from '@/lib/types';

type GroupModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (group: { name: string; members: string[] }) => void;
  adminId: string;
  group?: Group | null;
};

export default function GroupModal({ isOpen, onClose, onSave, adminId, group }: GroupModalProps) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');
  const { toast } = useToast();

  const isEditing = !!group;

  useEffect(() => {
    if (isOpen) {
      if (isEditing && group) {
        setName(group.name);
        // Filter out the admin's own UID to not show it in the text area
        setMembers(group.members.filter(uid => uid !== adminId).join(', '));
      } else {
        setName('');
        setMembers('');
      }
    }
  }, [isOpen, group, isEditing, adminId]);


  const handleSave = () => {
    if (!name.trim()) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Group name cannot be empty.',
      });
      return;
    }

    // Split by comma, trim whitespace, and filter out empty strings.
    const memberUids = members.split(',').map(uid => uid.trim()).filter(uid => uid);

    // Ensure the admin is always a member.
    if (!memberUids.includes(adminId)) {
      memberUids.push(adminId);
    }
    
    onSave({ name, members: memberUids });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border text-foreground">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{isEditing ? 'Edit Group' : 'Create New Group'}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? `Update the details for "${group?.name}". The group owner is always included.`
              : 'Fill out the details to create a new collaborative group. The group creator (you) will automatically be added.'
            }
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="group-name">Group Name</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Marketing Team"
              className="bg-background border-input"
            />
          </div>
          <div>
            <Label htmlFor="group-members">Member UIDs</Label>
            <Textarea
              id="group-members"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              placeholder="Enter member UIDs, separated by commas"
              className="bg-background border-input"
            />
             <p className="text-xs text-muted-foreground mt-1">
              Separate multiple Firebase User IDs (UIDs) with a comma.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            {isEditing ? 'Save Changes' : 'Create Group'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
