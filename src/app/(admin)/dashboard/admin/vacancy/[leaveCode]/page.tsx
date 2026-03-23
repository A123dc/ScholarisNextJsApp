"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Calendar,
  AlertCircle,
  CheckCircle,
  CheckCircle as CheckCircleIcon,
  XCircle,
  MoreVertical,
} from "lucide-react";
import { useLeaveDetails } from "@/hooks/feature/requests/useLeaveDetails";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import Badge from "@/components/custom-ui/Badge";
import { ChatTool } from "@/components/animate-ui/ChatTool";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DialogConfirmLeaveAction } from "@/components/features/vacancy/modal/DialogConfirmLeaveAction";
import { TransformedLeaveRequest } from "@/components/features/vacancy/Cards/PendingLeaveCard";
import { LeaveDetailPageSkeleton } from "@/components/features/vacancy/skeleton/LeaveDetailPageSkeleton";
import { showToast } from "@/components/ui/showToast";
import { useHRApproveLeaveRequestMutation, useRejectLeaveRequestMutation } from "@/hooks/feature/requests/useLeaveRequestDataQuery";
import { differenceInDays } from "date-fns";
import { getLeaveStatusUI } from "@/components/features/vacancy/leaveStatusConfig";

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString.replace(' ', 'T'));
    return format(date, "dd MMM yyyy à HH:mm", {
      locale: fr,
    });
  } catch {
    return dateString;
  }
};

const typeConfig = {
  'ANNUAL': { label: 'Congé annuel', color: '#3b82f6', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-200' },
  'SICK': { label: 'Congé maladie', color: '#ef4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-200' },
  'UNPAID': { label: 'Congé sans solde', color: '#8b5cf6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-200' },
};

function transformLeaveToTransformed(
  leave: {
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
  },
  submiter: { first_name: string; last_name: string; email: string; phone_number?: string }
): TransformedLeaveRequest {
  const days = differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1;
  const teacherName = `${submiter.first_name} ${submiter.last_name}`.trim();
  const typeLabel = typeConfig[leave.type_code]?.label ?? leave.type_code;
  return {
    ...leave,
    id: leave.leave_code,
    teacherName,
    department: "Département",
    email: submiter.email,
    type: typeLabel,
    startDate: leave.start_date,
    endDate: leave.end_date,
    days,
    status: leave.status_code.toLowerCase(),
    requestDate: leave.created_at,
    remainingDays: 0,
    phoneNumber: submiter.phone_number ?? "",
  };
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="shrink-0">:</span>
      <span className="min-w-0 font-medium text-foreground">{value}</span>
    </div>
  );
}

export default function LeaveDetailPage() {
  const params = useParams();
  const leaveCode = params.leaveCode as string;

  const { leave, submiter, loading, refresh, messages, messagesLoading, fetchMessages } = useLeaveDetails(leaveCode);
  const approveMutation = useHRApproveLeaveRequestMutation();
  const rejectMutation = useRejectLeaveRequestMutation();

  const [showApproveConfirm, setShowApproveConfirm] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: "approve" | "reject";
    leave: TransformedLeaveRequest;
  } | null>(null);

  const transformedLeave = useMemo(() => {
    if (!leave || !submiter) return null;
    return transformLeaveToTransformed(leave, submiter);
  }, [leave, submiter]);

  const handleApprove = useCallback(() => {
    if (!transformedLeave) return;
    setPendingAction({ type: "approve", leave: transformedLeave });
    setShowApproveConfirm(true);
  }, [transformedLeave]);

  const handleReject = useCallback(() => {
    if (!transformedLeave) return;
    setPendingAction({ type: "reject", leave: transformedLeave });
    setShowRejectConfirm(true);
  }, [transformedLeave]);

  const handleApproveConfirm = useCallback(async (comment?: string) => {
    if (!pendingAction || pendingAction.type !== "approve") return;

    try {
      await approveMutation.mutateAsync({
        leaveCode: pendingAction.leave.leave_code,
        comment: comment || "Demande approuvée",
      });
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "La demande de congé a été approuvée.",
        position: "top-center",
      });
      setShowApproveConfirm(false);
      setPendingAction(null);
      await refresh();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error?.message || "Impossible d'approuver la demande.",
        position: "top-center",
      });
    }
  }, [pendingAction, approveMutation, refresh]);

  const handleRejectConfirm = useCallback(async (comment?: string) => {
    if (!pendingAction || pendingAction.type !== "reject") return;

    try {
      await rejectMutation.mutateAsync({
        leaveCode: pendingAction.leave.leave_code,
        comment: comment || "Demande rejetée",
      });
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "La demande de congé a été rejetée.",
        position: "top-center",
      });
      setShowRejectConfirm(false);
      setPendingAction(null);
      await refresh();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error?.message || "Impossible de rejeter la demande.",
        position: "top-center",
      });
    }
  }, [pendingAction, rejectMutation, refresh]);

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Chargement..."
          description="Récupération des détails de la demande"
          backUrl="/dashboard/admin/vacancy"
          loading={true}
          Icon={Calendar}
        />
        <LeaveDetailPageSkeleton />
      </div>
    );
  }

  if (!leave) {
    return (
      <div>
        <PageHeader
          title="Demande introuvable"
          description="La demande demandée n'existe pas ou a été supprimée"
          backUrl="/dashboard/admin/vacancy"
          Icon={Calendar}
        />
        <div className="p-6">
          <Alert className="max-w-4xl mx-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Impossible d&apos;afficher les données de cette demande.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const days = differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1;
  const typeStyle = typeConfig[leave.type_code] || typeConfig.ANNUAL;
  const fullName = submiter ? `${submiter.first_name} ${submiter.last_name}`.trim() : 'Utilisateur';
  const leaveStatusUi = getLeaveStatusUI(leave.status_code);
  const StatusIcon =
    leave.status_code === "REJECTED"
      ? XCircle
      : leave.status_code === "SUBMITTED"
        ? AlertCircle
        : CheckCircle;

  return (
    <div>
      <PageHeader
        title={`Demande de congé - ${typeStyle.label}`}
        backUrl="/dashboard/admin/vacancy"
        Icon={Calendar}
        status={
          <Badge
            size="sm"
            value={leave.status_code}
            label={leaveStatusUi.label}
            variant={leaveStatusUi.customBadgeVariant}
            icon={StatusIcon}
          />
        }
      >
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <span>
                <MoreVertical className="h-4 w-4" />
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>

              {leave.status_code === "SUBMITTED" && (
                <>
                  <DropdownMenuItem onClick={handleApprove}>
                    <CheckCircleIcon className="mr-2 h-4 w-4 text-green-600" />
                    Approuver
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleReject} className="text-red-600">
                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                    Refuser
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PageHeader>

      <div className="p-6">
        <div className="space-y-6">
          <ContentLayout
            title="Détails de la demande"
            description="Demandeur et informations du congé"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              <div className="space-y-3">
                <InfoRow label="Demandeur" value={fullName} />
                <InfoRow label="Identifiant" value={submiter?.user_name ?? "—"} />
                <InfoRow label="Email" value={submiter?.email ?? "—"} />
                <InfoRow label="Téléphone" value={submiter?.phone_number ?? "—"} />
                <InfoRow label="Créée le" value={formatDate(leave.created_at)} />
                {leave.updated_at !== leave.created_at && (
                  <InfoRow label="Modifiée le" value={formatDate(leave.updated_at)} />
                )}
              </div>
              <div className="space-y-3">
                <InfoRow label="Motif" value={leave.reason} />
                {leave.hr_comment && (
                  <InfoRow label="Commentaire HR" value={leave.hr_comment} />
                )}
                {leave.dept_comment && (
                  <InfoRow label="Commentaire Département" value={leave.dept_comment} />
                )}
                <InfoRow label="Type de congé" value={typeStyle.label} />
                <InfoRow label="Durée" value={`${days} jours`} />
                <InfoRow
                  label="Date de début"
                  value={format(new Date(leave.start_date), "dd MMM yyyy", { locale: fr })}
                />
                <InfoRow
                  label="Date de fin"
                  value={format(new Date(leave.end_date), "dd MMM yyyy", { locale: fr })}
                />
              </div>
            </div>
          </ContentLayout>

          {/* Conversation */}
          <ContentLayout
            title="Conversation"
            description="Messages et échanges concernant cette demande"
          >
            <ChatTool
              requestCode={leaveCode}
              studentUserCode={submiter?.user_code || ''}
              requestStatus={leave.status_code}
              disable={leave.status_code !== "SUBMITTED"}
              parentCode="LEAVE_REQUEST"
              messages={messages}
              messagesLoading={messagesLoading}
              onMessageSent={fetchMessages}
            />
          </ContentLayout>
        </div>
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

