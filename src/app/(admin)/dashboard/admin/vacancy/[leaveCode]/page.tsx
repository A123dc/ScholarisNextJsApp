"use client";

import React, { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Calendar,
  AlertCircle,
  CheckCircle,
  MoreHorizontal,
  CheckCircle as CheckCircleIcon,
  XCircle,
  Mail,
  Phone,
  Clock,
  FileText,
} from "lucide-react";
import { useLeaveDetails } from "@/hooks/feature/requests/useLeaveDetails";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import Badge from "@/components/custom-ui/Badge";
import { ChatTool } from "@/components/animate-ui/ChatTool";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import GenericModal from "@/components/modal/GenericModal";
import { showToast } from "@/components/ui/showToast";
import { useHRApproveLeaveRequestMutation, useRejectLeaveRequestMutation } from "@/hooks/feature/requests/useLeaveRequestDataQuery";
import { differenceInDays } from "date-fns";
import { Avatar } from "@/components/custom-ui/Avatar";
import StatCard from "@/components/cards/StatCard";
import { Loader2 } from "lucide-react";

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

export default function LeaveDetailPage() {
  const params = useParams();
  const leaveCode = params.leaveCode as string;

  const { leave, submiter, loading, refresh, messages, messagesLoading, fetchMessages } = useLeaveDetails(leaveCode);
  const approveMutation = useHRApproveLeaveRequestMutation();
  const rejectMutation = useRejectLeaveRequestMutation();

  const [confirmApproveDialog, setConfirmApproveDialog] = useState(false);
  const [confirmRejectDialog, setConfirmRejectDialog] = useState(false);

  const handleApprove = useCallback(() => {
    setConfirmApproveDialog(true);
  }, []);

  const handleReject = useCallback(() => {
    setConfirmRejectDialog(true);
  }, []);

  const executeApprove = useCallback(async (comment?: string) => {
    if (!leave) return;

    try {
      await approveMutation.mutateAsync({
        leaveCode: leave.leave_code,
        comment: comment || 'Demande approuvée',
      });
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "La demande de congé a été approuvée.",
        position: "top-center",
      });
      setConfirmApproveDialog(false);
      await refresh();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error.message || "Impossible d'approuver la demande.",
        position: "top-center",
      });
    }
  }, [leave, approveMutation, refresh]);

  const executeReject = useCallback(async (comment?: string) => {
    if (!leave) return;

    try {
      await rejectMutation.mutateAsync({
        leaveCode: leave.leave_code,
        comment: comment || 'Demande rejetée',
      });
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "La demande de congé a été rejetée.",
        position: "top-center",
      });
      setConfirmRejectDialog(false);
      await refresh();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error.message || "Impossible de rejeter la demande.",
        position: "top-center",
      });
    }
  }, [leave, rejectMutation, refresh]);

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
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        </div>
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
              Impossible de charger les détails de cette demande.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const days = differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1;
  const typeStyle = typeConfig[leave.type_code] || typeConfig.ANNUAL;
  const fullName = submiter ? `${submiter.first_name} ${submiter.last_name}`.trim() : 'Utilisateur';

  return (
    <div>
      <PageHeader
        title={`Demande de congé - ${typeStyle.label}`}
        backUrl="/dashboard/admin/vacancy"
        Icon={Calendar}
        status={
          <Badge size="sm" value={leave.status_code} label={leave.status_code} icon={CheckCircle} />
        }
      >
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 px-3 gap-2">
                <MoreHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Actions
                </span>
              </Button>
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
          {/* Informations du demandeur */}
          <ContentLayout
            title="Demandeur"
            description="Informations sur la personne qui a fait la demande"
          >
            <div className="flex items-start gap-4 p-4 bg-gradient-to-br from-slate-50 to-blue-50 border border-blue-200 rounded-xl">
              <Avatar 
                fallback={fullName} 
                size="lg" 
                variant="info"
              />
              <div className="flex-1">
                <h3 className="font-bold text-lg">{fullName}</h3>
                <p className="text-sm text-muted-foreground mb-3">{submiter?.user_name || ''}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {submiter?.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{submiter.email}</span>
                    </div>
                  )}
                  {submiter?.phone_number && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">{submiter.phone_number}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ContentLayout>

          {/* Informations de la demande */}
          <ContentLayout
            title="Informations de la demande"
            description="Détails sur la demande de congé"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <StatCard
                title="Type de congé"
                value={typeStyle.label}
                variant={
                  leave.type_code === "SICK" ? "danger" :
                  leave.type_code === "ANNUAL" ? "info" :
                  "neutral"
                }
                compact
              />

              <StatCard
                title="Durée"
                value={`${days} jours`}
                variant="info"
                compact
              />

              <StatCard
                title="Date de début"
                value=""
                variant="neutral"
                compact
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <p className="font-semibold">
                    {format(new Date(leave.start_date), "EEEE dd MMMM yyyy", { locale: fr })}
                  </p>
                </div>
              </StatCard>

              <StatCard
                title="Date de fin"
                value=""
                variant="neutral"
                compact
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <p className="font-semibold">
                    {format(new Date(leave.end_date), "EEEE dd MMMM yyyy", { locale: fr })}
                  </p>
                </div>
              </StatCard>

              <StatCard
                title="Créée le"
                value=""
                variant="neutral"
                compact
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <p className="font-semibold">{formatDate(leave.created_at)}</p>
                </div>
              </StatCard>

              {leave.updated_at !== leave.created_at && (
                <StatCard
                  title="Modifiée le"
                  value=""
                  variant="neutral"
                  compact
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <p className="font-semibold">{formatDate(leave.updated_at)}</p>
                  </div>
                </StatCard>
              )}
            </div>

            {/* Motif */}
            <div className="mt-4">
              <StatCard
                title="Motif de la demande"
                value=""
                variant="neutral"
                compact
              >
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <p className="text-sm leading-relaxed text-slate-700">{leave.reason}</p>
                </div>
              </StatCard>
            </div>

            {/* Commentaires */}
            {leave.hr_comment && (
              <div className="mt-4">
                <StatCard
                  title="Commentaire HR"
                  value=""
                  variant="info"
                  compact
                >
                  <p className="text-sm leading-relaxed">{leave.hr_comment}</p>
                </StatCard>
              </div>
            )}

            {leave.dept_comment && (
              <div className="mt-4">
                <StatCard
                  title="Commentaire Département"
                  value=""
                  variant="info"
                  compact
                >
                  <p className="text-sm leading-relaxed">{leave.dept_comment}</p>
                </StatCard>
              </div>
            )}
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
              parentCode="LEAVE_REQUEST"
              messages={messages}
              messagesLoading={messagesLoading}
              onMessageSent={fetchMessages}
            />
          </ContentLayout>
        </div>
      </div>

      {/* Dialog: Confirmation d'approbation */}
      <GenericModal
        open={confirmApproveDialog}
        onOpenChange={(open) => {
          if (!approveMutation.isPending) {
            setConfirmApproveDialog(open);
          }
        }}
        title="Confirmer l'approbation"
        description={
          leave
            ? `Êtes-vous sûr de vouloir approuver la demande de congé de ${fullName} ?`
            : ""
        }
        enableComment={true}
        commentLabel="Commentaire"
        commentPlaceholder="Ajoutez un commentaire (optionnel)..."
        commentRequired={false}
        onCancel={() => {
          setConfirmApproveDialog(false);
        }}
        onConfirm={executeApprove}
        confirmText={
          approveMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Traitement...
            </>
          ) : (
            <>
              <CheckCircleIcon className="w-4 h-4 mr-2" />
              Approuver
            </>
          )
        }
        cancelText="Annuler"
        size="max-w-lg"
        confirmButtonClassName="bg-green-600 hover:bg-green-700"
      >
        {leave && (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Type:</strong> {typeStyle.label}</p>
            <p><strong>Période:</strong> {format(new Date(leave.start_date), "dd MMM yyyy", { locale: fr })} - {format(new Date(leave.end_date), "dd MMM yyyy", { locale: fr })}</p>
            <p><strong>Durée:</strong> {days} jours</p>
          </div>
        )}
      </GenericModal>

      {/* Dialog: Confirmation de rejet */}
      <GenericModal
        open={confirmRejectDialog}
        onOpenChange={(open) => {
          if (!rejectMutation.isPending) {
            setConfirmRejectDialog(open);
          }
        }}
        title="Confirmer le rejet"
        description={
          leave
            ? `Êtes-vous sûr de vouloir rejeter la demande de congé de ${fullName} ?`
            : ""
        }
        enableComment={true}
        commentLabel="Motif du refus"
        commentPlaceholder="Ajoutez un motif de refus (optionnel)..."
        commentRequired={false}
        onCancel={() => {
          setConfirmRejectDialog(false);
        }}
        onConfirm={executeReject}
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
        {leave && (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Type:</strong> {typeStyle.label}</p>
            <p><strong>Période:</strong> {format(new Date(leave.start_date), "dd MMM yyyy", { locale: fr })} - {format(new Date(leave.end_date), "dd MMM yyyy", { locale: fr })}</p>
            <p><strong>Durée:</strong> {days} jours</p>
          </div>
        )}
      </GenericModal>
    </div>
  );
}

