"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  status: string;
  requestDate: string;
  remainingDays: number;
  approvedBy?: string;
  approvedDate?: string;
  rejectedBy?: string;
  rejectionReason?: string;
};

const typeConfig = {
  'ANNUAL': { label: 'Congé annuel', color: '#3b82f6', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-200' },
  'SICK': { label: 'Congé maladie', color: '#ef4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-200' },
  'UNPAID': { label: 'Congé sans solde', color: '#8b5cf6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-200' },
};

interface PendingLeaveCardProps {
  leave: TransformedLeaveRequest;
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}

export function PendingLeaveCard({ leave, onApprove, onReject, onView }: PendingLeaveCardProps) {
  const typeStyle = typeConfig[leave.type_code as keyof typeof typeConfig] || typeConfig.ANNUAL;

  return (
    <Card className="group border-2 hover:border-blue-400 hover:shadow-xl transition-all duration-300 py-0">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar fallback={leave.teacherName} size="md" variant="info" className="shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base truncate group-hover:text-blue-600 transition-colors">
                {leave.teacherName}
              </h3>
              <p className="text-xs text-muted-foreground truncate">{leave.department}</p>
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
              <DropdownMenuItem onClick={onApprove} className="text-green-600">
                <CheckCircle2 className="w-4 h-4 mr-2" />Approuver
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onReject} className="text-red-600">
                <XCircle className="w-4 h-4 mr-2" />Refuser
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Type & Duration */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className={`${typeStyle.bgClass} border ${typeStyle.borderClass} rounded-lg p-3`}>
            <p className="text-xs text-muted-foreground font-medium mb-1">Type de congé</p>
            <p className={`font-semibold text-sm ${typeStyle.textClass}`}>{leave.type}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-xs text-muted-foreground font-medium mb-1">Durée</p>
            <p className="font-bold text-sm text-slate-900">{leave.days} jours</p>
          </div>
        </div>

        {/* Period */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 mb-4">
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

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onView}
            className="flex-1 hover:bg-slate-50"
          >
            <Eye className="w-4 h-4 mr-2" />
            Détails
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={onReject}
            className="hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          >
            <XCircle className="w-4 h-4" />
          </Button>
          <Button 
            size="sm"
            onClick={onApprove}
            className="bg-green-600 hover:bg-green-700"
          >
            <CheckCircle2 className="w-4 h-4" />
          </Button>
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

