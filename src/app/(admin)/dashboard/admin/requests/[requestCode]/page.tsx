"use client";

import React, { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import PageHeader from "@/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageSquare,
  AlertCircle,
  CheckCircle,
  MoreHorizontal,
  UserCheck,
  UserPlus,
  Archive,
  CheckCircle as CheckCircleIcon,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { useRequestDetails } from "@/hooks/feature/requests/useRequestDetails";
import Badge from "@/components/custom-ui/Badge";
import { RequestChat } from "@/components/features/requests/RequestChat";
import { RequestDetailPageSkeleton } from "@/components/features/requests/RequestDetailPageSkeleton";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { manageRequest, takeInChargeOfRequest } from "@/actions/requestSubmissionActions";
import { showToast } from "@/components/ui/showToast";
import { formatDateToText } from "@/lib/utils";
import CompactContentLayout from "@/layout/CompactContentLayout";

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Soumis",
  IN_PROGRESS: "En cours",
  AWAITING_STUDENT: "En attente de l'étudiant",
  RESOLVED: "Résolue",
  REJECTED: "Refusée",
  ARCHIVED: "Archivée",
  CLOSED: "Fermée",
};




export default function RequestDetailPage() {
  const params = useParams();
  const requestCode = params.requestCode as string;

  const { request, emitter, loading, refresh, messages, messagesLoading, fetchMessages } = useRequestDetails(requestCode);

  const [confirmStatusDialog, setConfirmStatusDialog] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    requestCode: string;
    status: "IN_PROGRESS" | "ARCHIVED" | "AWAITING_STUDENT" | "RESOLVED" | "REJECTED";
    requestSubject?: string;
  } | null>(null);

  const [confirmTakeChargeDialog, setConfirmTakeChargeDialog] = useState(false);
  const [isTakingCharge, setIsTakingCharge] = useState(false);
  const [pendingTakeCharge, setPendingTakeCharge] = useState<{
    requestCode: string;
    requestSubject?: string;
  } | null>(null);

  const handleChangeStatus = useCallback(
    (
      code: string,
      status: "IN_PROGRESS" | "ARCHIVED" | "AWAITING_STUDENT" | "RESOLVED" | "REJECTED",
      subject?: string
    ) => {
      setPendingStatusChange({ requestCode: code, status, requestSubject: subject });
      setConfirmStatusDialog(true);
    },
    []
  );

  const executeStatusChange = useCallback(async () => {
    if (!pendingStatusChange) return;

    try {
      setIsChangingStatus(true);
      const result = await manageRequest(pendingStatusChange.requestCode, pendingStatusChange.status);
      if (result.code === "success") {
        await refresh();
        const label = STATUS_LABELS[pendingStatusChange.status] ?? pendingStatusChange.status;
        showToast({
          variant: "success-solid",
          message: "Statut mis à jour",
          description: `La requête "${pendingStatusChange.requestSubject || pendingStatusChange.requestCode}" est maintenant ${label}`,
          position: "top-center",
        });

        setConfirmStatusDialog(false);
        setPendingStatusChange(null);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de changer le statut de la requête",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error changing status:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur s'est produite",
        position: "top-center",
      });
    } finally {
      setIsChangingStatus(false);
    }
  }, [pendingStatusChange, refresh]);

  const handleTakeCharge = useCallback((code: string, subject?: string) => {
    setPendingTakeCharge({ requestCode: code, requestSubject: subject });
    setConfirmTakeChargeDialog(true);
  }, []);

  const executeTakeCharge = useCallback(async () => {
    if (!pendingTakeCharge) return;

    try {
      setIsTakingCharge(true);
      const result = await takeInChargeOfRequest(pendingTakeCharge.requestCode);

      if (result.code === "success") {
        await refresh();
        showToast({
          variant: "success-solid",
          message: "Requête prise en charge",
          description: `La requête "${pendingTakeCharge.requestSubject || pendingTakeCharge.requestCode}" a été assignée à vous et est maintenant en cours`,
          position: "top-center",
        });

        setConfirmTakeChargeDialog(false);
        setPendingTakeCharge(null);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de prendre en charge la requête",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error taking charge:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur s'est produite lors de la prise en charge",
        position: "top-center",
      });
    } finally {
      setIsTakingCharge(false);
    }
  }, [pendingTakeCharge, refresh]);

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Chargement..."
          description="Récupération des détails de la requête"
          backUrl="/dashboard/admin/requests"
          loading={true}
          Icon={MessageSquare}
        >
          
        </PageHeader>
        <RequestDetailPageSkeleton />
      </div>
    );
  }

  if (!request) {
    return (
      <div>
        <PageHeader
          title="Requête introuvable"
          description="La requête demandée n'existe pas ou a été supprimée"
          backUrl="/dashboard/student/requests"
          Icon={MessageSquare}
        />
        <div className="p-4 md:p-6">
          <Alert className="max-w-4xl mx-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Impossible de charger les détails de cette requête.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }


  return (
    <div>
      <PageHeader
        title={request.subject}
        backUrl="/dashboard/admin/requests"
        Icon={MessageSquare}
        status={
          <Badge size="sm" value={request.status_code} label={STATUS_LABELS[request.status_code] ?? request.status_code} icon={CheckCircle} />
        }
      >
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>

              {/* Prendre en charge : uniquement pour SUBMITTED */}
              {request.status_code === "SUBMITTED" && (
                <DropdownMenuItem
                  onClick={() => handleTakeCharge(request.request_code, request.subject)}
                >
                  <UserCheck className="mr-2 h-4 w-4 text-blue-600" />
                  Prendre en charge
                </DropdownMenuItem>
              )}

              {/* Mettre en cours : SUBMITTED ou AWAITING_STUDENT */}
              {(["SUBMITTED", "AWAITING_STUDENT"] as const).includes(request.status_code as "SUBMITTED" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(request.request_code, "IN_PROGRESS", request.subject)}
                >
                  <AlertCircle className="mr-2 h-4 w-4 text-blue-600" />
                  Mettre en cours
                </DropdownMenuItem>
              )}

              {/* En attente de l'étudiant : uniquement IN_PROGRESS */}
              {request.status_code === "IN_PROGRESS" && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(request.request_code, "AWAITING_STUDENT", request.subject)}
                >
                  <UserPlus className="mr-2 h-4 w-4 text-amber-600" />
                  En attente de l&apos;étudiant
                </DropdownMenuItem>
              )}

              {/* Marquer comme résolue : IN_PROGRESS ou AWAITING_STUDENT */}
              {(["IN_PROGRESS", "AWAITING_STUDENT"] as const).includes(request.status_code as "IN_PROGRESS" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(request.request_code, "RESOLVED", request.subject)}
                >
                  <CheckCircleIcon className="mr-2 h-4 w-4 text-green-600" />
                  Marquer comme résolue
                </DropdownMenuItem>
              )}

              {/* Refuser : SUBMITTED, IN_PROGRESS ou AWAITING_STUDENT */}
              {(["SUBMITTED", "IN_PROGRESS", "AWAITING_STUDENT"] as const).includes(request.status_code as "SUBMITTED" | "IN_PROGRESS" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(request.request_code, "REJECTED", request.subject)}
                  className="text-red-600"
                >
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  Refuser
                </DropdownMenuItem>
              )}

              {/* Archiver : uniquement pour états terminaux */}
              {(["RESOLVED", "REJECTED", "CLOSED"] as const).includes(request.status_code as "RESOLVED" | "REJECTED" | "CLOSED") && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleChangeStatus(request.request_code, "ARCHIVED", request.subject)}
                    className="text-gray-600"
                  >
                    <Archive className="mr-2 h-4 w-4 text-gray-600" />
                    Archiver
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PageHeader>

      <div className="p-4 md:p-6">
        <div className="space-y-6">
          {/* Informations de la requête */}
          <div className="grid grid-cols-2 gap-4">
            <CompactContentLayout
              title="Informations"
              description="Informations sur la requête"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sujet
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {request.subject}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Detail
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {request.details}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Code de la requête
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {request.ticket_number}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Créée le
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {formatDateToText(request.created_at)}
                  </p>
                </div>
              </div>
              {request.updated_at !== request.created_at && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Dernière mise à jour
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {formatDateToText(request.updated_at)}
                  </p>
                </div>
              )}
            </CompactContentLayout>
            <CompactContentLayout
              title="Informations"
              description="Informations sur l'étudiant"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Matricule
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {emitter?.user_code || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Curriculum
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {emitter?.curriculum_name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Nom
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {(emitter?.last_name + " " + emitter?.first_name) || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Email
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {emitter?.email || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Téléphone
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {emitter?.phone_number || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Genre
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                    {emitter?.gender || "N/A"}
                  </p>
                </div>
              </div>
            </CompactContentLayout>
          </div>
          <CompactContentLayout
            title="Conversation"
            description="Messages et échanges concernant cette requête"
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchMessages(true)}
                disabled={messagesLoading}
                className="flex items-center gap-2 px-3"
              >
                <RefreshCw className={`h-4 w-4 ${messagesLoading ? "animate-spin" : ""}`} />
                <span>Rafraîchir</span>
              </Button>
            }
          >
            <RequestChat
              requestCode={requestCode}
              studentUserCode={request.student_user_code}
              requestStatus={request.status_code}
              messages={messages}
              messagesLoading={messagesLoading}
              onMessageSent={() => fetchMessages(false)}
            />
          </CompactContentLayout>
        </div>
      </div>

      {/* Dialog: Confirmation de prise en charge */}
      <ConfirmActionDialog
        open={confirmTakeChargeDialog}
        onOpenChange={(open) => {
          if (!isTakingCharge) {
            setConfirmTakeChargeDialog(open);
            if (!open) {
              setPendingTakeCharge(null);
            }
          }
        }}
        onConfirm={executeTakeCharge}
        title="Prendre en charge la requête"
        description={
          pendingTakeCharge
            ? `La requête "${pendingTakeCharge.requestSubject || pendingTakeCharge.requestCode}" vous sera assignée, et son statut passera à "En cours". L'étudiant sera notifié.`
            : ""
        }
        confirmLabel="Confirmer"
        cancelLabel="Annuler"
        variant="info"
        loading={isTakingCharge}
        loadingText="Traitement en cours..."
      />

      {/* Dialog: Confirmation de changement de statut */}
      <ConfirmActionDialog
        open={confirmStatusDialog}
        onOpenChange={(open) => {
          if (!isChangingStatus) {
            setConfirmStatusDialog(open);
            if (!open) {
              setPendingStatusChange(null);
            }
          }
        }}
        onConfirm={executeStatusChange}
        title="Confirmer le changement de statut"
        description={
          pendingStatusChange
            ? `Êtes-vous sûr de vouloir changer le statut de la requête "${pendingStatusChange.requestSubject || pendingStatusChange.requestCode}" en "${STATUS_LABELS[pendingStatusChange.status] ?? pendingStatusChange.status}" ?`
            : ""
        }
        confirmLabel="Confirmer"
        cancelLabel="Annuler"
        variant="info"
        loading={isChangingStatus}
        loadingText="Traitement en cours..."
      />
    </div>
  );
}

