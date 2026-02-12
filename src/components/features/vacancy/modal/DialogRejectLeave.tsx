"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { TransformedLeaveRequest } from '../Cards/PendingLeaveCard';

interface DialogRejectLeaveProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leave: TransformedLeaveRequest | null;
  onConfirm: (leave: TransformedLeaveRequest, comment: string) => void;
  isLoading?: boolean;
}

export default function DialogRejectLeave({
  open,
  onOpenChange,
  leave,
  onConfirm,
  isLoading = false,
}: DialogRejectLeaveProps) {
  const [comment, setComment] = useState('');

  const handleConfirm = () => {
    if (leave) {
      onConfirm(leave, comment);
    }
  };

  const handleClose = () => {
    setComment('');
    onOpenChange(false);
  };

  if (!leave) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="md:min-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Refuser la demande de congé
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-600 mb-2">
              <strong>Demandeur:</strong> {leave.teacherName}
            </p>
            <p className="text-sm text-slate-600 mb-2">
              <strong>Type:</strong> {leave.type}
            </p>
            <p className="text-sm text-slate-600">
              <strong>Période:</strong> {format(new Date(leave.startDate), 'dd MMM yyyy', { locale: fr })} - {format(new Date(leave.endDate), 'dd MMM yyyy', { locale: fr })}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reject-comment">Motif du refus *</Label>
            <Textarea
              id="reject-comment"
              rows={4}
              placeholder="Expliquez la raison du refus..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading || !comment.trim()}
          >
            {isLoading ? 'Traitement...' : 'Confirmer le refus'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

