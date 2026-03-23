"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/custom-ui/Avatar';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  Mail,
  MoreVertical,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getLeaveStatusUI } from '../leaveStatusConfig';

export type TransformedLeaveRequest = {
  leave_code: string;
  user_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: string;
  dept_comment: string | null;
  hr_user_code: string | null;
  hr_comment: string | null;
  dept_user_code: string | null;
  created_at: string;
  updated_at: string;
  handle_start_time: string | null;
  handle_end_time: string | null;
  id: string;
  teacherName: string;
  department: string;
  email: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  phoneNumber: string;
  status: string;
  requestDate: string;
  remainingDays: number;
  approvedBy?: string;
  approvedDate?: string;
  rejectedBy?: string;
  rejectionReason?: string;
};


interface PendingLeaveCardProps {
  leave: TransformedLeaveRequest;
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}

export function PendingLeaveCard({ leave, onApprove, onReject, onView }: PendingLeaveCardProps) {
  const leaveStatusUi = getLeaveStatusUI(leave.status_code);
  const canApproveReject = leaveStatusUi.canApproveReject;

  return (
    <Card>
      <CardContent>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar fallback={leave.teacherName} size="md" variant="info" className="shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate group-hover:text-blue-600 transition-colors">
                {leave.teacherName}
              </h3>
              <p className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground truncate">{leave.phoneNumber}</span>
                <div >
                  <Badge variant="outline" className={leaveStatusUi.badgeClassName}>
                    {leaveStatusUi.label}
                  </Badge>
                </div>
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onView}>
                <Eye className="w-4 h-4 mr-2" />Voir les détails
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Mail className="w-4 h-4 mr-2" />Contacter
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {canApproveReject && (
                <>
                  <DropdownMenuItem onClick={onApprove} className="text-green-600">
                    <CheckCircle2 className="w-4 h-4 mr-2" />Approuver
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onReject} className="text-red-600">
                    <XCircle className="w-4 h-4 mr-2" />Rejeter
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Type & Duration */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className={`rounded-lg p-3 bg-slate-50`}>
            <p className="text-xs text-muted-foreground font-medium mb-1">Type de congé</p>
            <p className={`font-semibold text-sm`}>{leave.type}</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground font-medium mb-1">Durée</p>
            <p className="font-bold text-sm text-slate-900">{leave.days} jours</p>
          </div>
        </div>

        {/* Period */}
        <div className="bg-blue-50 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <p className="text-xs text-blue-900 font-medium">Période demandée</p>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {new Date(leave.startDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} 
            {' → '}
            {new Date(leave.endDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        </div>

        {/* Reason */}
        <div className="mb-4">
          <p className="text-xs text-muted-foreground font-medium mb-2">Motif</p>
          <p className="text-sm text-slate-700 line-clamp-2 leading-relaxed">{leave.reason}</p>
        </div>

        {/* Footer metadata */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-muted-foreground">
          <span>Demandé le {new Date(leave.requestDate).toLocaleDateString('fr-FR')}</span>
          <span>{leave.remainingDays}j restants</span>
        </div>
      </CardContent>
    </Card>
  );
}

