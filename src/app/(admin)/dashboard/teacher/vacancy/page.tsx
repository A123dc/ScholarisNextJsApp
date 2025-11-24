/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { 
  Calendar, Clock, CheckCircle2, XCircle, AlertCircle,
  Plus, Trash2, FileText, Filter, Download, TrendingUp,
  Plane, Umbrella, Baby, GraduationCap, Heart, Home,
  Eye, Edit, Search, ChevronRight, CalendarDays, User
} from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';

// Types
type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
type LeaveType = 'annual' | 'sick' | 'maternity' | 'paternity' | 'unpaid' | 'training';

interface Leave {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  status: LeaveStatus;
  reason: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  comment?: string;
  documents?: Array<{ name: string; url: string }>;
}

interface LeaveBalance {
  annual: { total: number; used: number; remaining: number };
  sick: { total: number; used: number; remaining: number };
  training: { total: number; used: number; remaining: number };
}

// Mock Data
const mockLeaveBalance: LeaveBalance = {
  annual: { total: 30, used: 12, remaining: 18 },
  sick: { total: 15, used: 3, remaining: 12 },
  training: { total: 10, used: 5, remaining: 5 },
};

const mockLeaves: Leave[] = [
  {
    id: '1',
    type: 'annual',
    startDate: '2025-12-20',
    endDate: '2025-12-31',
    days: 12,
    status: 'approved',
    reason: 'Congés de fin d\'année pour repos familial',
    submittedAt: '2025-11-10T09:00:00',
    reviewedAt: '2025-11-12T14:30:00',
    reviewedBy: 'Dr. Jean Mbarga',
    comment: 'Demande approuvée. Bon repos!',
  },
  {
    id: '2',
    type: 'sick',
    startDate: '2025-10-15',
    endDate: '2025-10-17',
    days: 3,
    status: 'approved',
    reason: 'Grippe sévère avec certificat médical',
    submittedAt: '2025-10-15T08:30:00',
    reviewedAt: '2025-10-15T10:00:00',
    reviewedBy: 'Dr. Jean Mbarga',
    documents: [{ name: 'certificat_medical.pdf', url: '#' }],
  },
  {
    id: '3',
    type: 'training',
    startDate: '2025-09-05',
    endDate: '2025-09-09',
    days: 5,
    status: 'approved',
    reason: 'Formation continue en pédagogie médicale',
    submittedAt: '2025-08-20T11:00:00',
    reviewedAt: '2025-08-22T16:00:00',
    reviewedBy: 'Dr. Jean Mbarga',
  },
  {
    id: '4',
    type: 'annual',
    startDate: '2025-11-25',
    endDate: '2025-11-27',
    days: 3,
    status: 'pending',
    reason: 'Court séjour familial',
    submittedAt: '2025-11-20T10:00:00',
  },
  {
    id: '5',
    type: 'annual',
    startDate: '2025-07-10',
    endDate: '2025-07-15',
    days: 6,
    status: 'rejected',
    reason: 'Vacances d\'été',
    submittedAt: '2025-06-15T09:00:00',
    reviewedAt: '2025-06-17T11:00:00',
    reviewedBy: 'Dr. Jean Mbarga',
    comment: 'Période de forte activité. Veuillez choisir une autre date.',
  },
];

const statusConfig = {
  pending: { 
    label: 'En attente', 
    color: 'bg-amber-100 text-amber-800 border-amber-200', 
    icon: Clock 
  },
  approved: { 
    label: 'Approuvé', 
    color: 'bg-green-100 text-green-800 border-green-200', 
    icon: CheckCircle2 
  },
  rejected: { 
    label: 'Rejeté', 
    color: 'bg-red-100 text-red-800 border-red-200', 
    icon: XCircle 
  },
  cancelled: { 
    label: 'Annulé', 
    color: 'bg-gray-100 text-gray-800 border-gray-200', 
    icon: XCircle 
  },
};

const leaveTypeConfig = {
  annual: { 
    label: 'Congé annuel', 
    color: 'bg-blue-100 text-blue-800', 
    icon: Plane 
  },
  sick: { 
    label: 'Congé maladie', 
    color: 'bg-red-100 text-red-800', 
    icon: Heart 
  },
  maternity: { 
    label: 'Congé maternité', 
    color: 'bg-pink-100 text-pink-800', 
    icon: Baby 
  },
  paternity: { 
    label: 'Congé paternité', 
    color: 'bg-indigo-100 text-indigo-800', 
    icon: Home 
  },
  unpaid: { 
    label: 'Congé sans solde', 
    color: 'bg-gray-100 text-gray-800', 
    icon: Umbrella 
  },
  training: { 
    label: 'Formation', 
    color: 'bg-purple-100 text-purple-800', 
    icon: GraduationCap 
  },
};

// Balance Card Component
const BalanceCard: React.FC<{ 
  title: string; 
  icon: any; 
  total: number; 
  used: number; 
  remaining: number;
  color: string;
}> = ({ title, icon: Icon, total, used, remaining, color }) => {
  const percentage = (used / total) * 100;

  return (
    <Card className="border-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
      <div className={`absolute inset-0 ${color} opacity-5`} />
      <CardContent className="pt-6 relative">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">{title}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-bold">{remaining}</p>
              <span className="text-sm text-muted-foreground">/ {total} jours</span>
            </div>
          </div>
          <div className={`p-3 ${color} rounded-xl shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Utilisés: {used}j</span>
            <span>{Math.round(percentage)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full ${color} transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Leave Request Dialog
const LeaveRequestDialog: React.FC<{ 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
}> = ({ open, onOpenChange, onSubmit }) => {
  
  const [formData, setFormData] = useState({
    type: 'annual' as LeaveType,
    startDate: '',
    endDate: '',
    reason: '',
  });

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const days = calculateDays();

  const handleSubmit = () => {
    onSubmit({ ...formData, days });
    onOpenChange(false);
    setFormData({ type: 'annual', startDate: '', endDate: '', reason: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            Nouvelle demande de congé
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Type Selection */}
          <div className="space-y-3">
            <Label>Type de congé *</Label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(leaveTypeConfig).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <Button
                    key={key}
                    type="button"
                    variant={formData.type === key ? 'default' : 'outline'}
                    className={`h-auto py-4 flex-col gap-2 ${formData.type === key ? 'bg-blue-600' : 'hover:border-blue-400'}`}
                    onClick={() => setFormData({ ...formData, type: key as LeaveType })}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-semibold">{config.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Date de début *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">Date de fin *</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full"
                min={formData.startDate}
              />
            </div>
          </div>

          {days > 0 && (
            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-900">Durée totale</span>
                <span className="text-2xl font-bold text-blue-600">{days} jour{days > 1 ? 's' : ''}</span>
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Motif de la demande *</Label>
            <Textarea
              id="reason"
              rows={4}
              placeholder="Expliquez brièvement la raison de votre demande..."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="resize-none"
            />
          </div>

          {/* Document Upload */}
          <div className="space-y-2">
            <Label>Documents justificatifs (optionnel)</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer">
              <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Cliquez pour ajouter des fichiers</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG (Max 5MB)</p>
            </div>
          </div>
        </div>

        <Separator />
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button 
            disabled={!formData.startDate || !formData.endDate || !formData.reason}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 gap-2"
            onClick={handleSubmit}
          >
            <Plus className="w-4 h-4" />
            Soumettre la demande
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Leave Detail Dialog
const LeaveDetailDialog: React.FC<{ 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  leave: Leave | null;
  onCancel: (id: string) => void;
}> = ({ open, onOpenChange, leave, onCancel }) => {
  
  if (!leave) return null;

  const statusInfo = statusConfig[leave.status];
  const StatusIcon = statusInfo.icon;
  const typeInfo = leaveTypeConfig[leave.type];
  const TypeIcon = typeInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            Détails de la demande
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Header */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border-2 border-blue-200">
            <div className="flex items-center gap-3">
              <div className={`p-3 ${typeInfo.color} rounded-xl`}>
                <TypeIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold">{typeInfo.label}</p>
                <p className="text-sm text-muted-foreground">{leave.days} jour{leave.days > 1 ? 's' : ''}</p>
              </div>
            </div>
            <Badge className={`${statusInfo.color} border px-3 py-1.5 text-sm`}>
              <StatusIcon className="w-4 h-4 mr-1.5" />
              {statusInfo.label}
            </Badge>
          </div>

          {/* Date Range */}
          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Date de début</Label>
                  <p className="text-lg font-bold">
                    {new Date(leave.startDate).toLocaleDateString('fr-FR', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Date de fin</Label>
                  <p className="text-lg font-bold">
                    {new Date(leave.endDate).toLocaleDateString('fr-FR', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reason */}
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Motif</Label>
            <p className="text-base leading-relaxed">{leave.reason}</p>
          </div>

          {/* Documents */}
          {leave.documents && leave.documents.length > 0 && (
            <div className="space-y-3">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">Documents joints</Label>
              {leave.documents.map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border-2 border-slate-200">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">{doc.name}</span>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Télécharger
                  </Button>
                </div>
              ))}
            </div>
          )}

          <Separator />

          {/* Review Info */}
          {leave.reviewedAt && (
            <div className={`p-4 rounded-xl border-2 ${
              leave.status === 'approved' ? 'bg-green-50 border-green-200' :
              leave.status === 'rejected' ? 'bg-red-50 border-red-200' :
              'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-start gap-3 mb-3">
                <Avatar fallback={leave.reviewedBy || 'RH'} size="sm" variant="info" />
                <div className="flex-1">
                  <p className="font-semibold text-sm">{leave.reviewedBy}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(leave.reviewedAt).toLocaleDateString('fr-FR', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              {leave.comment && (
                <p className="text-sm leading-relaxed">{leave.comment}</p>
              )}
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Historique</Label>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Demande soumise</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(leave.submittedAt).toLocaleString('fr-FR', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
              {leave.reviewedAt && (
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    leave.status === 'approved' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <StatusIcon className={`w-4 h-4 ${
                      leave.status === 'approved' ? 'text-green-600' : 'text-red-600'
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {leave.status === 'approved' ? 'Demande approuvée' : 'Demande rejetée'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(leave.reviewedAt).toLocaleString('fr-FR', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <Separator />
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
          {leave.status === 'pending' && (
            <Button 
              variant="destructive" 
              className="gap-2"
              onClick={() => {
                onCancel(leave.id);
                onOpenChange(false);
              }}
            >
              <Trash2 className="w-4 h-4" />
              Annuler la demande
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export default function LeaveManagementPage() {
  const [leaves, setLeaves] = useState<Leave[]>(mockLeaves);
  const [balance] = useState<LeaveBalance>(mockLeaveBalance);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);

  const stats = useMemo(() => ({
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
    total: leaves.length,
  }), [leaves]);

  const handleNewRequest = (data: any) => {
    const newLeave: Leave = {
      id: String(leaves.length + 1),
      ...data,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };
    setLeaves([newLeave, ...leaves]);
  };

  const handleCancelRequest = (id: string) => {
    setLeaves(leaves.map(l => l.id === id ? { ...l, status: 'cancelled' as LeaveStatus } : l));
  };

  const tableColumns: TableColumn<Leave>[] = [
    {
      key: 'type',
      label: 'Type',
      priority: 'high',
      render: (val) => {
        const config = leaveTypeConfig[val as LeaveType];
        const Icon = config.icon;
        return (
          <Badge className={`${config.color} border gap-1.5`}>
            <Icon className="w-3.5 h-3.5" />
            {config.label}
          </Badge>
        );
      }
    },
    {
      key: 'startDate',
      label: 'Date de début',
      priority: 'high',
      render: (val) => (
        <div>
          <p className="font-medium text-sm">
            {new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(val).toLocaleDateString('fr-FR', { weekday: 'long' })}
          </p>
        </div>
      )
    },
    {
      key: 'endDate',
      label: 'Date de fin',
      priority: 'medium',
      render: (val) => (
        <div>
          <p className="font-medium text-sm">
            {new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
          <p className="text-xs text-muted-foreground">
            {new Date(val).toLocaleDateString('fr-FR', { weekday: 'long' })}
          </p>
        </div>
      )
    },
    {
      key: 'days',
      label: 'Durée',
      priority: 'high',
      render: (val) => (
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">{val}</p>
          <p className="text-xs text-muted-foreground">jour{val > 1 ? 's' : ''}</p>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      priority: 'high',
      render: (val) => {
        const config = statusConfig[val as LeaveStatus];
        const Icon = config.icon;
        return (
          <Badge className={`${config.color} border`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
        );
      }
    },
    {
      key: 'submittedAt',
      label: 'Soumis le',
      priority: 'low',
      render: (val) => (
        <span className="text-sm">
          {new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
      )
    },
    {
      key: 'id',
      label: 'Actions',
      priority: 'high',
      render: (val, row) => (
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setSelectedLeave(row);
              setShowDetailDialog(true);
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {row.status === 'pending' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleCancelRequest(row.id)}
              className="text-red-600 hover:text-red-700 hover:border-red-300"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Gestion des Congés" 
        description="Consultez votre solde et gérez vos demandes de congé"
      >
        <Button 
          size="sm" 
          className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600"
          onClick={() => setShowRequestDialog(true)}
        >
          <Plus className="w-4 h-4" />
          Nouvelle demande
        </Button>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 space-y-6">
        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <BalanceCard
            title="Congés annuels"
            icon={Plane}
            total={balance.annual.total}
            used={balance.annual.used}
            remaining={balance.annual.remaining}
            color="bg-blue-600"
          />
          <BalanceCard
            title="Congés maladie"
            icon={Heart}
            total={balance.sick.total}
            used={balance.sick.used}
            remaining={balance.sick.remaining}
            color="bg-red-600"
          />
          <BalanceCard
            title="Formation"
            icon={GraduationCap}
            total={balance.training.total}
            used={balance.training.used}
            remaining={balance.training.remaining}
            color="bg-purple-600"
          />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="border-2 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">En attente</p>
                  <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
                </div>
                <div className="p-3 bg-amber-100 rounded-xl">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Approuvées</p>
                  <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rejetées</p>
                  <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-xl">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl">
                  <CalendarDays className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Table */}
        <Card className="border-2 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Historique des demandes
                </CardTitle>
                <CardDescription className="mt-1">
                  {stats.total} demande{stats.total > 1 ? 's' : ''} au total
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Download className="w-4 h-4" />
                Exporter
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveTable
              columns={tableColumns}
              data={leaves}
              searchKey={['reason', 'type']}
              paginate={10}
              filters={[
                {
                  key: 'status',
                  values: [
                    { label: 'En attente', value: 'pending' },
                    { label: 'Approuvé', value: 'approved' },
                    { label: 'Rejeté', value: 'rejected' },
                    { label: 'Annulé', value: 'cancelled' },
                  ]
                },
                {
                  key: 'type',
                  values: [
                    { label: 'Congé annuel', value: 'annual' },
                    { label: 'Congé maladie', value: 'sick' },
                    { label: 'Formation', value: 'training' },
                    { label: 'Congé maternité', value: 'maternity' },
                    { label: 'Congé paternité', value: 'paternity' },
                    { label: 'Sans solde', value: 'unpaid' },
                  ]
                }
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <LeaveRequestDialog
        open={showRequestDialog}
        onOpenChange={setShowRequestDialog}
        onSubmit={handleNewRequest}
      />

      <LeaveDetailDialog
        open={showDetailDialog}
        onOpenChange={setShowDetailDialog}
        leave={selectedLeave}
        onCancel={handleCancelRequest}
      />
    </div>
  );
}