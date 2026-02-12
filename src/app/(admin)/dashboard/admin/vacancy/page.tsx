/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, CheckCircle2, XCircle, Clock, Building, TrendingUp, Zap, Search, AlertCircle, Loader2
} from 'lucide-react';
import PageHeader from '@/layout/PageHeader';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import frLocale from '@fullcalendar/core/locales/fr';
import StatCard from '@/components/cards/StatCard';
import { 
  useAdminPendingLeaveRequestsQuery,
  useHRApproveLeaveRequestMutation,
  useRejectLeaveRequestMutation,
} from '@/hooks/feature/requests/useLeaveRequestDataQuery';
import { ILeaveRequestItem } from '@/types/requestType';
import { showToast } from '@/components/ui/showToast';
import { differenceInDays } from 'date-fns';
import { PendingLeaveCard, TransformedLeaveRequest } from '@/components/features/vacancy/Cards/PendingLeaveCard';
import { PendingLeaveCardSkeleton } from '@/components/features/vacancy/skeleton/PendingLeaveCardSkeleton';
import GenericModal from '@/components/modal/GenericModal';
import { useRouter } from "@bprogress/next/app"; 


const typeConfig = {
  'ANNUAL': { label: 'Congé annuel', color: '#3b82f6', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-200' },
  'SICK': { label: 'Congé maladie', color: '#ef4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-200' },
  'UNPAID': { label: 'Congé sans solde', color: '#8b5cf6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-200' },
};

// Helper function to transform API data to component format
const transformLeaveRequest = (item: ILeaveRequestItem): TransformedLeaveRequest => {
  const days = differenceInDays(new Date(item.end_date), new Date(item.start_date)) + 1;
  return {
    ...item,
    id: item.leave_code,
    teacherName: 'Utilisateur', // TODO: Fetch user details if needed
    department: 'Département',
    email: '',
    type: typeConfig[item.type_code]?.label || item.type_code,
    startDate: item.start_date,
    endDate: item.end_date,
    days,
    status: item.status_code.toLowerCase(),
    requestDate: item.created_at,
    remainingDays: 0, // TODO: Calculate if needed
  };
};


// Main Component
export default function LeaveManagementPage() {
  const router = useRouter();
  const { data, isLoading, error } = useAdminPendingLeaveRequestsQuery();
  const approveMutation = useHRApproveLeaveRequestMutation();
  const rejectMutation = useRejectLeaveRequestMutation();
  
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: 'approve' | 'reject';
    leave: TransformedLeaveRequest;
  } | null>(null);

  // Transform API data to component format
  const leaves = useMemo(() => {
    if (!data?.body?.items?.items) return [];
    return data.body.items.items.map(transformLeaveRequest);
  }, [data]);

  const stats = useMemo(() => ({
    pending: leaves.filter((l: TransformedLeaveRequest) => l.status_code === 'SUBMITTED').length,
    approved: leaves.filter((l: TransformedLeaveRequest) => l.status_code === 'APPROVED').length,
    rejected: leaves.filter((l: TransformedLeaveRequest) => l.status_code === 'REJECTED').length,
    total: leaves.length,
  }), [leaves]);

  const pendingLeaves = leaves.filter((l: TransformedLeaveRequest) => l.status_code === 'SUBMITTED');
  console.log('-->Pending Leaves:', pendingLeaves);

  const calendarEvents = useMemo(() => {
    return leaves.map((leave: TransformedLeaveRequest) => ({
      id: leave.leave_code,
      title: `${leave.teacherName.split(' ').pop()} - ${leave.type}`,
      start: leave.startDate,
      end: new Date(new Date(leave.endDate).setDate(new Date(leave.endDate).getDate() + 1)).toISOString().split('T')[0],
      backgroundColor: typeConfig[leave.type_code as keyof typeof typeConfig]?.color || '#3b82f6',
      borderColor: typeConfig[leave.type_code as keyof typeof typeConfig]?.color || '#3b82f6',
      extendedProps: leave
    }));
  }, [leaves]);

  const handleEventClick = (info: any) => {
    const leave = info.event.extendedProps as TransformedLeaveRequest;
    router.push(`/dashboard/admin/vacancy/${leave.leave_code}`);
  };

  const handleApproveClick = (leave: TransformedLeaveRequest) => {
    setPendingAction({ type: 'approve', leave });
    setShowApproveConfirm(true);
  };

  const handleRejectClick = (leave: TransformedLeaveRequest) => {
    setPendingAction({ type: 'reject', leave });
    setShowRejectConfirm(true);
  };

  const handleApproveConfirm = async (comment?: string) => {
    if (!pendingAction || pendingAction.type !== 'approve') return;

    try {
      await approveMutation.mutateAsync({
        leaveCode: pendingAction.leave.leave_code,
        comment: comment || 'Demande approuvée',
      });
      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'La demande de congé a été approuvée.',
        position: 'top-center',
      });
      setShowApproveConfirm(false);
      setPendingAction(null);
    } catch (error: any) {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: error.message || 'Impossible d\'approuver la demande.',
        position: 'top-center',
      });
    }
  };

  const handleRejectConfirm = async (comment?: string) => {
    if (!pendingAction || pendingAction.type !== 'reject') return;

    try {
      await rejectMutation.mutateAsync({
        leaveCode: pendingAction.leave.leave_code,
        comment: comment || 'Demande rejetée',
      });
      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'La demande de congé a été rejetée.',
        position: 'top-center',
      });
      setShowRejectConfirm(false);
      setPendingAction(null);
    } catch (error: any) {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: error.message || 'Impossible de rejeter la demande.',
        position: 'top-center',
      });
    }
  };

  const handleViewDetails = (leave: TransformedLeaveRequest) => {
    router.push(`/dashboard/admin/vacancy/${leave.leave_code}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Gestion des Congés" 
        description="Pilotez les demandes et planifications"
      >
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-4 space-y-2">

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
        <Tabs defaultValue="calendar" className="gap-0">

            <TabsList className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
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
            {/* Calendar */}
            <Card className="border-2 shadow-lg">
              <CardContent className="pt-6">
                <div className="relative min-h-[500px]">
                  {isLoading && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center space-y-4 bg-white/80 backdrop-blur-sm rounded-md">
                      <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                      <p className="text-lg font-semibold text-gray-700">Chargement des données...</p>
                    </div>
                  )}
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
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending">
            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(6)].map((_, index) => (
                  <PendingLeaveCardSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <p className="text-sm text-red-600">Erreur lors du chargement des demandes</p>
                </div>
              </div>
            ) : pendingLeaves.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">Aucune demande en attente</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {pendingLeaves.map((leave: TransformedLeaveRequest) => (
                  <PendingLeaveCard
                    key={leave.leave_code}
                    leave={leave}
                    onView={() => handleViewDetails(leave)}
                    onApprove={() => handleApproveClick(leave)}
                    onReject={() => handleRejectClick(leave)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal de confirmation pour l'approbation */}
      <GenericModal
        open={showApproveConfirm}
        onOpenChange={(open) => {
          setShowApproveConfirm(open);
          if (!open) {
            setPendingAction(null);
          }
        }}
        title="Confirmer l'approbation"
        description={
          pendingAction
            ? `Êtes-vous sûr de vouloir approuver la demande de congé de ${pendingAction.leave.teacherName} ?`
            : ""
        }
        enableComment={true}
        commentLabel="Commentaire"
        commentPlaceholder="Ajoutez un commentaire (optionnel)..."
        commentRequired={false}
        onCancel={() => {
          setShowApproveConfirm(false);
          setPendingAction(null);
        }}
        onConfirm={handleApproveConfirm}
        confirmText={
          approveMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Traitement...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Approuver
            </>
          )
        }
        cancelText="Annuler"
        size="max-w-lg"
        confirmButtonClassName="bg-green-600 hover:bg-green-700"
      >
        {pendingAction && (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Type:</strong> {pendingAction.leave.type}</p>
            <p><strong>Période:</strong> {new Date(pendingAction.leave.startDate).toLocaleDateString('fr-FR')} - {new Date(pendingAction.leave.endDate).toLocaleDateString('fr-FR')}</p>
            <p><strong>Durée:</strong> {pendingAction.leave.days} jours</p>
          </div>
        )}
      </GenericModal>

      {/* Modal de confirmation pour le rejet */}
      <GenericModal
        open={showRejectConfirm}
        onOpenChange={(open) => {
          setShowRejectConfirm(open);
          if (!open) {
            setPendingAction(null);
          }
        }}
        title="Confirmer le rejet"
        description={
          pendingAction
            ? `Êtes-vous sûr de vouloir rejeter la demande de congé de ${pendingAction.leave.teacherName} ?`
            : ""
        }
        enableComment={true}
        commentLabel="Motif du refus"
        commentPlaceholder="Ajoutez un motif de refus (optionnel)..."
        commentRequired={false}
        onCancel={() => {
          setShowRejectConfirm(false);
          setPendingAction(null);
        }}
        onConfirm={handleRejectConfirm}
        confirmText={
          rejectMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Traitement...
            </>
          ) : (
            <>
              <XCircle className="w-4 h-4 mr-2" />
              Rejeter
            </>
          )
        }
        cancelText="Annuler"
        size="max-w-lg"
        confirmButtonClassName="bg-red-600 hover:bg-red-700"
      >
        {pendingAction && (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Type:</strong> {pendingAction.leave.type}</p>
            <p><strong>Période:</strong> {new Date(pendingAction.leave.startDate).toLocaleDateString('fr-FR')} - {new Date(pendingAction.leave.endDate).toLocaleDateString('fr-FR')}</p>
            <p><strong>Durée:</strong> {pendingAction.leave.days} jours</p>
          </div>
        )}
      </GenericModal>
    </div>
  );
}