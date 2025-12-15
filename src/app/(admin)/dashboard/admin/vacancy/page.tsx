/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calendar, CheckCircle2, XCircle, Clock, Building, Download, 
  Plus, TrendingUp, Send, Zap, Filter, Search, Eye, 
  FileText, Mail, ArrowUpRight, MoreVertical, User, AlertCircle
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import { Separator } from '@/components/ui/separator';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import frLocale from '@fullcalendar/core/locales/fr';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import StatCard from '@/components/cards/StatCard';
import { DatePicker } from '@/components/DatePicker';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';

// Mock Data
const mockLeaves = [
  {
    id: '1',
    teacherId: '1',
    teacherName: 'Dr. Marie Dupont',
    department: 'Département Infirmier',
    email: 'marie.dupont@school.cm',
    type: 'Congé annuel',
    startDate: '2025-12-20',
    endDate: '2025-12-31',
    days: 12,
    reason: 'Vacances de fin d\'année en famille',
    status: 'pending',
    requestDate: '2025-11-15T10:30:00',
    remainingDays: 18,
  },
  {
    id: '2',
    teacherId: '2',
    teacherName: 'Prof. Jean Kouam',
    department: 'Département Médical',
    email: 'jean.kouam@school.cm',
    type: 'Congé maladie',
    startDate: '2025-11-25',
    endDate: '2025-11-27',
    days: 3,
    reason: 'Certificat médical - Grippe saisonnière',
    status: 'approved',
    requestDate: '2025-11-20T08:15:00',
    approvedBy: 'Dr. Mbarga Pascal',
    approvedDate: '2025-11-20T14:30:00',
    remainingDays: 7,
  },
  {
    id: '3',
    teacherId: '3',
    teacherName: 'Dr. Sarah Mbarga',
    department: 'Département Infirmier',
    email: 'sarah.mbarga@school.cm',
    type: 'Formation',
    startDate: '2025-12-10',
    endDate: '2025-12-14',
    days: 5,
    reason: 'Congrès international sur les soins critiques à Paris',
    status: 'pending',
    requestDate: '2025-11-18T16:20:00',
    remainingDays: 25,
  },
  {
    id: '4',
    teacherId: '4',
    teacherName: 'Dr. Paul Nkolo',
    department: 'Département Médical',
    email: 'paul.nkolo@school.cm',
    type: 'Congé annuel',
    startDate: '2025-11-22',
    endDate: '2025-11-23',
    days: 2,
    reason: 'Raisons familiales urgentes',
    status: 'rejected',
    requestDate: '2025-11-19T09:00:00',
    rejectedBy: 'Dr. Ondoa Pierre',
    rejectedDate: '2025-11-19T15:45:00',
    rejectionReason: 'Période critique avec examens en cours. Merci de reporter après la session.',
  },
];

const statusConfig = {
  pending: { label: 'En attente', color: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  approved: { label: 'Approuvé', color: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  rejected: { label: 'Refusé', color: 'bg-red-500', badge: 'bg-red-100 text-red-800 border-red-200' },
};

const typeConfig = {
  'Congé annuel': { color: '#3b82f6', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-200' },
  'Congé maladie': { color: '#ef4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-200' },
  'Formation': { color: '#8b5cf6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-200' },
  'Congé maternité': { color: '#ec4899', bgClass: 'bg-pink-50', textClass: 'text-pink-700', borderClass: 'border-pink-200' },
};

// Pending Leave Card Component
const PendingLeaveCard: React.FC<{ leave: any; onApprove: () => void; onReject: () => void; onView: () => void }> = 
  ({ leave, onApprove, onReject, onView }) => {
  
  const typeStyle = typeConfig[leave.type as keyof typeof typeConfig];
  
  return (
    <Card className="group border-2 hover:border-blue-400 hover:shadow-xl transition-all duration-300">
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
};

// Leave Detail Dialog
const LeaveDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; leave: any; onApprove: () => void; onReject: () => void }> = 
  ({ open, onOpenChange, leave, onApprove, onReject }) => {
  
  if (!leave) return null;

  const typeStyle = typeConfig[leave.type as keyof typeof typeConfig];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader  className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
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
      className={`${statusConfig[leave.status as keyof typeof statusConfig].badge} border`}
    >
      {statusConfig[leave.status as keyof typeof statusConfig].label}
    </Badge>
  </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          title="Type de congé"
          value={leave.type}
          variant={
            leave.type === "Maladie" ? "danger" :
            leave.type === "Congé payé" ? "info" :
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
      {leave.status === 'approved' && (
        <StatCard
          title={`Approuvé par ${leave.approvedBy}`}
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
          title={`Refusé par ${leave.rejectedBy}`}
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


        {leave.status === 'pending' && (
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
};

// Create Leave Dialog
const CreateLeaveDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => {
  const [step, setStep] = useState(1);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        <div className="flex items-center gap-3">
            <Plus className="w-5 h-5 text-blue-600" />
            <div className="flex flex-col">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                Créer un congé
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                {step === 1 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Enseignant *</Label>
                      <Select>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Sélectionner un enseignant" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Dr. Marie Dupont</SelectItem>
                          <SelectItem value="2">Prof. Jean Kouam</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Type de congé *</Label>
                      <Select>
                        <SelectTrigger className="w-full"><SelectValue placeholder="Sélectionner un type" /></SelectTrigger>
                        <SelectContent>
                          {Object.keys(typeConfig).map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                     {/* 2. Start Date Picker */}
                      <div className="space-y-2">
                          <DatePicker
                              label="Date de début *"
                              selected={startDate}
                              onChange={setStartDate}
                              maxDate={endDate}
                          />
                      </div>

                        {/* 3. End Date Picker */}
                        <div className="space-y-2">
                            <DatePicker
                                label="Date de fin *"
                                selected={endDate}
                                onChange={setEndDate}
                                minDate={startDate}
                            />
                        </div>
                    </div>

                    <StatCard
                      title="Durée et solde"
                      value= "Durée: 12 jours"
                      variant="info"
                      compact
                    >
                    <p className="text-xs text-blue-700 mt-1">
                    Solde après: 18 jours restants
                    </p>
                  </StatCard>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Motif *</Label>
                      <Textarea rows={4} placeholder="Expliquez la raison du congé..." />
                    </div>

                    <div className="space-y-2">
                      <Label>Remplaçant (optionnel)</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Aucun remplaçant" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Aucun</SelectItem>
                          <SelectItem value="1">Dr. Paul Nkolo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Card className="border-2 border-amber-200 bg-amber-50">
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                          <div className="text-sm text-amber-800">
                            <p className="font-semibold">Notification automatique</p>
                            <p className="text-xs mt-0.5">Un email sera envoyé à l'enseignant</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
        </div>
       <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3 justify-end">
          {step === 2 && 
          <Button variant="outline" onClick={() => setStep(1)}>Retour</Button>}
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          {step === 1 ? (
            <Button 
              onClick={() => setStep(2)}
              variant="info"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
              Suivant</Button>
          ) : (
            <Button className="bg-green-600 hover:bg-green-700">
              <Send className="w-4 h-4 mr-2" />Créer
            </Button>
          )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Reject Dialog
// const RejectDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; leave: any }> = ({ open, onOpenChange, leave }) => (
//   <Dialog open={open} onOpenChange={onOpenChange}>
//     <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//       <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//         <div className="flex items-center gap-3">
//           <XCircle className="w-5 h-5" />
//           <div className="flex flex-col">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             Refuser la demande
//           </DialogTitle>
//           </div>
//         </div>
//       </DialogHeader>

//       <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//        <StatCard
//           title={leave?.teacherName || "Enseignant(e)"}
//           value={`${leave?.days || 0} jours`}
//           variant={
//             leave?.type === "Maladie" ? "danger" :
//             leave?.type === "Congé payé" ? "info" :
//             "neutral"
//           }
//           compact
//         >
//           <p className="text-sm text-red-700">{leave?.type}</p>
//         </StatCard>

//         <div className="space-y-2 pt-5">
//           <Label>Motif du refus *</Label>
//           <Textarea rows={3} placeholder="Expliquez la raison du refus..." />
//         </div>
//       </div>

//        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//         <div className="flex items-center space-x-3 justify-end">
//           <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
//           <Button variant="destructive"><Send className="w-4 h-4 mr-2" />Refuser</Button>
//         </div>
//       </DialogFooter>
//     </DialogContent>
//   </Dialog>
// );

const RejectDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; leave: any }> = ({ open, onOpenChange, leave }) =>{

   const handleRejectConfirm = () =>{
    onOpenChange(false);
  }

  return(
  <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={handleRejectConfirm}
      title=" Refuser la demande de congé"
      description={`Êtes-vous sûr de vouloir refuser la demande de congé de ${leave?.teacherName || 'cet(te) enseignant(e)'} (${leave?.type}, ${leave?.days} jours) ?`}
      confirmLabel="Confirmer le refus"
      cancelLabel="Annuler"
      variant="danger"
    />
    );
  
  } 

// Main Component
export default function LeaveManagementPage() {
  const [leaves] = useState(mockLeaves);
  const [selectedLeave, setSelectedLeave] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const stats = useMemo(() => ({
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length,
    total: leaves.length,
  }), [leaves]);

  const pendingLeaves = leaves.filter(l => l.status === 'pending');

  const calendarEvents = leaves.map(leave => ({
    id: leave.id,
    title: `${leave.teacherName.split(' ').pop()} - ${leave.type}`,
    start: leave.startDate,
    end: new Date(new Date(leave.endDate).setDate(new Date(leave.endDate).getDate() + 1)).toISOString().split('T')[0],
    backgroundColor: typeConfig[leave.type as keyof typeof typeConfig]?.color,
    borderColor: typeConfig[leave.type as keyof typeof typeConfig]?.color,
    extendedProps: leave
  }));

  const handleEventClick = (info: any) => {
    setSelectedLeave(info.event.extendedProps);
    setShowDetail(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Gestion des Congés" 
        description="Pilotez les demandes et planifications"
      >
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />Export
          </Button>
          <Button size="sm" onClick={() => setShowCreate(true)} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600">
            <Plus className="w-4 h-4" />Nouveau congé
          </Button>
        </div>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 space-y-6">
        {/* Stats */}
        {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-2 border-amber-200 bg-gradient-to-br from-white to-amber-50 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">En attente</p>
                  <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pending}</p>
                </div>
                <div className="p-3 bg-amber-100 rounded-xl">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200 bg-gradient-to-br from-white to-green-50 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Approuvés</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">{stats.approved}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-red-200 bg-gradient-to-br from-white to-red-50 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Refusés</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">{stats.rejected}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-xl">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50 hover:shadow-lg transition-all">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Total</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-xl">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div> */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="En attente"
            value={stats.pending}
            icon={Clock}
            variant="warning" 
            compact
          />

          <StatCard
            title="Approuvés"
            value={stats.approved}
            icon={CheckCircle2}
            variant="success" 
            compact
          />

          <StatCard
            title="Refusés"
            value={stats.rejected}
            icon={XCircle}
            variant="danger" 
            compact
          />
          <StatCard
            title="Total"
            value={stats.total}
            icon={TrendingUp}
            variant="info" 
            compact
          />
        </div>
        <Tabs defaultValue="calendar" className="space-y-4">

            <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
              <TabsTrigger value="calendar"
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                <Calendar className="w-4 h-4 mr-2" />Calendrier
              </TabsTrigger>
              <TabsTrigger value="pending"
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                <Zap className="w-4 h-4 mr-2" />À traiter
                {stats.pending > 0 && <Badge className="ml-2 bg-amber-600">{stats.pending}</Badge>}
              </TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="space-y-4">
            {/* Filters */}
            <Card className="border-2">
              <CardContent className="pt-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Rechercher un enseignant..." className="pl-10" />
                  </div>
                  <Select defaultValue="all">
                    <SelectTrigger className="w-full sm:w-48">
                      <Building className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les départements</SelectItem>
                      <SelectItem value="infirmier">Département Infirmier</SelectItem>
                      <SelectItem value="medical">Département Médical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Calendar */}
            <Card className="border-2 shadow-lg">
              <CardContent className="pt-6">
                <style>
                  {`
                    .fc {
                      --fc-border-color: #e2e8f0;
                      --fc-button-bg-color: #3b82f6;
                      --fc-button-border-color: #3b82f6;
                      --fc-button-hover-bg-color: #2563eb;
                      --fc-button-hover-border-color: #2563eb;
                      --fc-button-active-bg-color: #1d4ed8;
                      --fc-button-active-border-color: #1d4ed8;
                    }
                    .fc .fc-button {
                      text-transform: capitalize;
                      font-weight: 500;
                      padding: 0.5rem 1rem;
                      border-radius: 0.5rem;
                    }
                    .fc .fc-toolbar-title {
                      font-size: 1.25rem;
                      font-weight: 700;
                      color: #1e293b;
                    }
                    .fc-theme-standard td,
                    .fc-theme-standard th {
                      border: 1px solid #e2e8f0;
                    }
                    .fc-daygrid-day-number {
                      color: #475569;
                      font-weight: 600;
                    }
                    .fc-col-header-cell {
                      background: #f8fafc;
                      font-weight: 600;
                      color: #64748b;
                      text-transform: uppercase;
                      font-size: 0.75rem;
                      letter-spacing: 0.05em;
                    }
                    .fc-event {
                      border-radius: 0.375rem;
                      padding: 0.125rem 0.25rem;
                      font-size: 0.75rem;
                      font-weight: 500;
                      border: none;
                      cursor: pointer;
                      transition: all 0.2s;
                    }
                    .fc-event:hover {
                      transform: translateY(-1px);
                      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                    }
                    .fc-daygrid-day.fc-day-today {
                      background: #eff6ff !important;
                    }
                  `}
                </style>
                <FullCalendar
                  plugins={[dayGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  locale={frLocale}
                  events={calendarEvents}
                  eventClick={handleEventClick}
                  height="auto"
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,dayGridWeek'
                  }}
                  buttonText={{
                    today: "Aujourd'hui",
                    month: 'Mois',
                    week: 'Semaine'
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {pendingLeaves.map(leave => (
                <PendingLeaveCard
                  key={leave.id}
                  leave={leave}
                  onView={() => { setSelectedLeave(leave); setShowDetail(true); }}
                  onApprove={() => console.log('Approve', leave.id)}
                  onReject={() => { setSelectedLeave(leave); setShowReject(true); }}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <LeaveDetailDialog
        open={showDetail}
        onOpenChange={setShowDetail}
        leave={selectedLeave}
        onApprove={() => { console.log('Approve'); setShowDetail(false); }}
        onReject={() => { setShowDetail(false); setShowReject(true); }}
      />
      <RejectDialog open={showReject} onOpenChange={setShowReject} leave={selectedLeave} />
      <CreateLeaveDialog open={showCreate} onOpenChange={setShowCreate} />
    </div>
  );
}