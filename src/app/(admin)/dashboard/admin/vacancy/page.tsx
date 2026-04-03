"use client";

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, CheckCircle2, XCircle, Clock, Zap, Loader2, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  useStaffLeaveDashboardQuery,
} from '@/hooks/feature/requests/useLeaveRequestDataQuery';
import { ILeaveRequestItem } from '@/types/requestType';
import { showToast } from '@/components/ui/showToast';
import { differenceInDays } from 'date-fns';
import { TransformedLeaveRequest } from '@/components/features/vacancy/Cards/PendingLeaveCard';
import { PendingLeaveRequestsView } from '@/components/features/vacancy/PendingLeaveRequestsView';
import { DialogConfirmLeaveAction } from '@/components/features/vacancy/modal/DialogConfirmLeaveAction';
import { useRouter } from "@bprogress/next/app"; 
import { useSearchParams } from "next/navigation";
import { useAcademicYearStore } from '@/store/useAcademicYearStore';


const typeConfig = {
  'ANNUAL': { label: 'Congé annuel', color: '#3b82f6', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-200' },
  'SICK': { label: 'Congé maladie', color: '#ef4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-200' },
  'UNPAID': { label: 'Congé sans solde', color: '#8b5cf6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-200' },
};

const EVENT_COLORS = ['#3b82f6', '#ef4444', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#84cc16', '#6366f1', '#14b8a6'];
const getRandomEventColor = () => EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)];

// Helper function to transform API data to component format
const transformLeaveRequest = (item: ILeaveRequestItem): TransformedLeaveRequest => {
  const days = differenceInDays(new Date(item.end_date), new Date(item.start_date)) + 1;
  return {
    ...item,
    id: item.leave_code,
    teacherName: item.submitter.first_name + ' ' + item.submitter.last_name, // TODO: Fetch user details if needed
    department: 'Département',
    email: item.submitter.email,
    type: typeConfig[item.type_code]?.label || item.type_code,
    startDate: item.start_date,
    endDate: item.end_date,
    days,
    status: item.status_code.toLowerCase(),
    requestDate: item.created_at,
    remainingDays: 0, // TODO: Calculate if needed
    phoneNumber: item.submitter.phone_number,
  };
};


// Main Component
function LeaveManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedAcademicYear } = useAcademicYearStore()
  const {
    data,
    isLoading,
    error,
    refetch: refetchLeaveList,
    isFetching: isRefetchingLeaves,
  } = useAdminPendingLeaveRequestsQuery();
  const {
    data: leaveDashboard,
    refetch: refetchLeaveDashboard,
    isFetching: isRefetchingDashboard,
  } = useStaffLeaveDashboardQuery(selectedAcademicYear);

  const isRefreshingCalendar = isRefetchingLeaves || isRefetchingDashboard;

  const handleRefreshCalendar = () => {
    void Promise.all([refetchLeaveList(), refetchLeaveDashboard()]);
  };
  const approveMutation = useHRApproveLeaveRequestMutation();
  const rejectMutation = useRejectLeaveRequestMutation();

  type VacancyTab = "pending" | "calendar";
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<VacancyTab>("pending");

  useEffect(() => {
    setActiveTab(tabParam === "calendar" ? "calendar" : "pending");
  }, [tabParam]);
  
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

  const stats = useMemo(() => {
    const byStatus = leaveDashboard?.body?.by_status;
    console.log('-->Leave Dashboard:', leaveDashboard);
    const total = leaveDashboard?.body?.total ?? 0;

    return {
      pending: byStatus?.SUBMITTED ?? 0,
      approved: (byStatus?.DEPT_APPROVED ?? 0) + (byStatus?.HR_APPROVED ?? 0),
      rejected: byStatus?.REJECTED ?? 0,
      total,
    };
  }, [leaveDashboard]);

  const pendingLeaves = leaves.filter((l: TransformedLeaveRequest) => l.status_code === 'SUBMITTED');
  console.log('-->Pending Leaves:', pendingLeaves);

  const [selectedTeacher, setSelectedTeacher] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  const teacherOptions = useMemo<string[]>(() => {
    const names = leaves.map((leave: TransformedLeaveRequest) => leave.teacherName);
    return Array.from(new Set<string>(names)).sort();
  }, [leaves]);

  const typeOptions = useMemo<string[]>(() => {
    const types = leaves.map((leave: TransformedLeaveRequest) => leave.type);
    return Array.from(new Set<string>(types)).sort();
  }, [leaves]);

  const calendarEvents = useMemo(() => {
    return leaves.map((leave: TransformedLeaveRequest) => {
      const color = getRandomEventColor();
      return {
        id: leave.leave_code,
        title: `${leave.teacherName.split(' ').pop()} - ${leave.type}`,
        start: leave.startDate,
        end: new Date(new Date(leave.endDate).setDate(new Date(leave.endDate).getDate() + 1)).toISOString().split('T')[0],
        backgroundColor: color,
        borderColor: color,
        extendedProps: leave,
      };
    });
  }, [leaves]);

  const filteredEvents = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return calendarEvents.filter((event: any) => {
      const leave = event.extendedProps as TransformedLeaveRequest;
      const matchTeacher =
        selectedTeacher === 'all' || leave.teacherName === selectedTeacher;
      const matchType =
        selectedType === 'all' || leave.type === selectedType;
      return matchTeacher && matchType;
    });
  }, [calendarEvents, selectedTeacher, selectedType]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      let description = 'Impossible d\'approuver la demande.';
      if(error.code === '403') {
        description = 'Vous n\'avez pas les permissions pour approuver cette demande.';
      }
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description,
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      let description = 'Impossible d\'approuver la demande.';
      if(error.code === '403') {
        description = 'Vous n\'avez pas les permissions pour rejeter cette demande.';
      }
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description,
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

      <div className="p-4 md:p-6 space-y-2">

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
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
          
        </div>
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value === "calendar" ? "calendar" : "pending")}
          className="gap-0"
        >

          <TabsList className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
              <TabsTrigger value="pending"
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                <Zap className="w-4 h-4 mr-2" />À traiter
                {stats.pending > 0 && <Badge className="ml-2 bg-amber-600">{stats.pending}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="calendar"
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                <Calendar className="w-4 h-4 mr-2" />Calendrier
              </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <PendingLeaveRequestsView
              leaves={leaves}
              isLoading={isLoading}
              error={error}
              onViewDetails={handleViewDetails}
              onApprove={handleApproveClick}
              onReject={handleRejectClick}
            />
          </TabsContent>

          <TabsContent value="calendar" className="space-y-4">
            {/* Calendar */}
            <Card className="border py-0">
              <CardContent className="p-0 md:px-0">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-3 pt-3 pb-1">
                  <div className="flex flex-wrap gap-2">
                    <div className="w-full sm:w-52">
                      <Select
                        value={selectedTeacher}
                        onValueChange={(value) => setSelectedTeacher(value)}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Filtrer par enseignant" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les enseignants</SelectItem>
                          {teacherOptions.map((name) => (
                            <SelectItem key={name} value={name}>
                              {name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-full sm:w-52">
                      <Select
                        value={selectedType}
                        onValueChange={(value) => setSelectedType(value)}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue placeholder="Filtrer par type de congé" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous les types</SelectItem>
                          {typeOptions.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 self-start">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRefreshCalendar}
                      disabled={isRefreshingCalendar}
                      aria-label="Actualiser le calendrier et les statistiques"
                    >
                      <RefreshCw
                        className={`h-4 w-4 mr-2 ${isRefreshingCalendar ? 'animate-spin' : ''}`}
                      />
                      Actualiser
                    </Button>
                    {(selectedTeacher !== 'all' || selectedType !== 'all') && (
                      <Button
                        variant="info"
                        size="sm"
                        onClick={() => {
                          setSelectedTeacher('all');
                          setSelectedType('all');
                        }}
                      >
                        Réinitialiser les filtres
                      </Button>
                    )}
                  </div>
                </div>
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
                        padding: 0;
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
                    events={filteredEvents}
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
        </Tabs>
      </div>

      <DialogConfirmLeaveAction
        open={showApproveConfirm}
        onClose={() => {
          setShowApproveConfirm(false);
          setPendingAction(null);
        }}
        actionType="approve"
        pendingAction={pendingAction}
        onConfirm={handleApproveConfirm}
        isSubmitting={approveMutation.isPending}
      />

      <DialogConfirmLeaveAction
        open={showRejectConfirm}
        onClose={() => {
          setShowRejectConfirm(false);
          setPendingAction(null);
        }}
        actionType="reject"
        pendingAction={pendingAction}
        onConfirm={handleRejectConfirm}
        isSubmitting={rejectMutation.isPending}
      />
    </div>
  );
}

export default function LeaveManagementPageWrapper() {
  return (
    <Suspense>
      <LeaveManagementPage />
    </Suspense>
  );
}