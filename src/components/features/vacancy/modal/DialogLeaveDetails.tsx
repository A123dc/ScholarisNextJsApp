"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/custom-ui/Avatar';
import StatCard from '@/components/cards/StatCard';
import {
  FileText,
  Mail,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { TransformedLeaveRequest } from '../Cards/PendingLeaveCard';

const statusConfig = {
  'SUBMITTED': { label: 'En attente', color: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  'APPROVED': { label: 'Approuvé', color: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  'REJECTED': { label: 'Refusé', color: 'bg-red-500', badge: 'bg-red-100 text-red-800 border-red-200' },
  'CANCELLED': { label: 'Annulé', color: 'bg-gray-500', badge: 'bg-gray-100 text-gray-800 border-gray-200' },
};

interface DialogLeaveDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leave: TransformedLeaveRequest | null;
  onApprove: () => void;
  onReject: () => void;
}

export default function DialogLeaveDetails({
  open,
  onOpenChange,
  leave,
  onApprove,
  onReject,
}: DialogLeaveDetailsProps) {
  if (!leave) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <div className="flex flex-col">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                Demande de congé
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
          {/* Teacher Info */}
          <div className="flex items-start gap-4 p-4 bg-gradient-to-br from-slate-50 to-blue-50 border border-blue-200 rounded-xl">
            <Avatar fallback={leave.teacherName} size="lg" variant="info" />
            <div className="flex-1">
              <h3 className="font-bold text-lg">{leave.teacherName}</h3>
              <p className="text-sm text-muted-foreground mb-2">{leave.department}</p>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {leave.email}
                </span>
              </div>
            </div>

            <Badge
              className={`${statusConfig[leave.status_code as keyof typeof statusConfig]?.badge || statusConfig.SUBMITTED.badge} border`}
            >
              {statusConfig[leave.status_code as keyof typeof statusConfig]?.label || 'En attente'}
            </Badge>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              title="Type de congé"
              value={leave.type}
              variant={
                leave.type_code === "SICK" ? "danger" :
                leave.type_code === "ANNUAL" ? "info" :
                "neutral"
              }
              compact
            />

            <StatCard
              title="Durée"
              value={`${leave.days} jours`}
              variant="info"
              compact
            />

            <StatCard
              title="Période"
              value=""
              variant="neutral"
              className="col-span-2"
              compact
            >
              <p className="font-semibold">
                {new Date(leave.startDate).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                })}
                {' → '}
                {new Date(leave.endDate).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </StatCard>
          </div>

          {/* Reason */}
          <StatCard
            title="Motif de la demande"
            value=""
            variant="neutral"
            compact
          >
            <p className="text-sm leading-relaxed text-slate-700">{leave.reason}</p>
          </StatCard>

          {/* Status Approved */}
          {leave.status === 'approved' && leave.approvedDate && (
            <StatCard
              title={`Approuvé par ${leave.approvedBy || 'Administrateur'}`}
              value={new Date(leave.approvedDate).toLocaleDateString('fr-FR')}
              variant="success"
              compact
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                <p className="text-green-700">Demande approuvée</p>
              </div>
            </StatCard>
          )}

          {/* Status Rejected */}
          {leave.status === 'rejected' && leave.rejectionReason && (
            <StatCard
              title={`Refusé par ${leave.rejectedBy || 'Administrateur'}`}
              value=""
              variant="danger"
              compact
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <p className="text-red-700">{leave.rejectionReason}</p>
              </div>
            </StatCard>
          )}

          {/* Metadata */}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t">
            <span>Demandé le {new Date(leave.requestDate).toLocaleDateString('fr-FR')}</span>
            <span>Solde restant: {leave.remainingDays} jours</span>
          </div>
        </div>

        {leave.status_code === 'SUBMITTED' && (
          <>
            <Separator />
            <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
              <div className="flex items-center space-x-3 justify-end">
                <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
                <Button variant="outline" onClick={onReject} className="text-red-600 hover:text-red-700">
                  <XCircle className="w-4 h-4 mr-2" />Refuser
                </Button>
                <Button onClick={onApprove} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle2 className="w-4 h-4 mr-2" />Approuver
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

