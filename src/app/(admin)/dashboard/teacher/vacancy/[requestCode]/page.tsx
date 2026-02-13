"use client";

import { useParams } from "next/navigation";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Plane,
  Heart,
} from "lucide-react";
import { useLeaveRequestDetails } from "@/hooks/feature/requests/useLeaveRequestDetails";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { LeaveRequestChat } from "@/components/features/requests/LeaveRequestChat";
import { useUserStore } from "@/store/useAuthStore";

const formatDate = (dateString: string) => {
  try {
    // Gérer le format "YYYY-MM-DD HH:mm:ss" ou ISO
    const date = new Date(dateString.replace(' ', 'T'));
    return format(date, "dd MMM yyyy à HH:mm", {
      locale: fr,
    });
  } catch {
    return dateString;
  }
};


const statusConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  PENDING: { 
    label: 'En attente', 
    color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700', 
    icon: Clock 
  },
  APPROVED: { 
    label: 'Approuvé', 
    color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700', 
    icon: CheckCircle2 
  },
  REJECTED: { 
    label: 'Rejeté', 
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700', 
    icon: XCircle 
  },
  CANCELLED: { 
    label: 'Annulé', 
    color: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600', 
    icon: XCircle 
  },
};

const leaveTypeConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  ANNUAL: { 
    label: 'Congé annuel', 
    color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700', 
    icon: Plane 
  },
  SICK: { 
    label: 'Congé maladie', 
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700', 
    icon: Heart 
  },
  UNPAID: { 
    label: 'Sans solde', 
    color: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600', 
    icon: Calendar 
  },
};

export default function LeaveRequestDetailPage() {
  const params = useParams();
  const leaveCode = params.requestCode as string;
  const user = useUserStore((state) => state.user);

  const { leave, loading } = useLeaveRequestDetails(leaveCode);

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Chargement..."
          description="Récupération des détails de la demande de congé"
          backUrl="/dashboard/teacher/vacancy"
          loading={true}
          Icon={Calendar}
        />
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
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
          description="La demande de congé demandée n'existe pas ou a été supprimée"
          backUrl="/dashboard/teacher/vacancy"
          Icon={Calendar}
        />
        <div className="p-6">
          <Alert className="max-w-4xl mx-auto">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Impossible de charger les détails de cette demande de congé.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const statusInfo = statusConfig[leave.status_code] || statusConfig.PENDING;
  const typeInfo = leaveTypeConfig[leave.type_code] || leaveTypeConfig.ANNUAL;
  const StatusIcon = statusInfo.icon;
  const TypeIcon = typeInfo.icon;

  return (
    <div>
      <PageHeader
        title="Détails de la demande de congé"
        description={`Code: ${leave.leave_code}`}
        backUrl="/dashboard/teacher/vacancy"
        Icon={Calendar}
        status={
          <Badge className={`${statusInfo.color} border flex items-center gap-1.5`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {statusInfo.label}
          </Badge>
        }
      />

      <div className="p-6">
        <div className="space-y-6">
          {/* Informations de la demande */}
          <ContentLayout
            title="Informations"
            description="Informations sur la demande de congé"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Type de congé
                  </p>
                  <Badge className={`${typeInfo.color} border flex items-center gap-1.5 w-fit`}>
                    <TypeIcon className="w-3.5 h-3.5" />
                    {typeInfo.label}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Statut
                  </p>
                  <Badge className={`${statusInfo.color} border flex items-center gap-1.5 w-fit`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {statusInfo.label}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Date de début
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {formatDate(leave.start_date)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Date de fin
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {formatDate(leave.end_date)}
                  </p>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Motif
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {leave.reason}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Créée le
                  </p>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {formatDate(leave.created_at)}
                  </p>
                </CardContent>
              </Card>

              {leave.updated_at !== leave.created_at && (
                <Card>
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                      Dernière mise à jour
                    </p>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formatDate(leave.updated_at)}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Informations de révision si disponible */}
            {(leave.reviewed_at || leave.reviewed_by || leave.comment) && (
              <Card className="mt-4">
                <CardContent className="p-4">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
                    Informations de révision
                  </p>
                  <div className="space-y-2">
                    {leave.reviewed_by && (
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Révisé par
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {leave.reviewed_by}
                        </p>
                      </div>
                    )}
                    {leave.reviewed_at && (
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Révisé le
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {formatDate(leave.reviewed_at)}
                        </p>
                      </div>
                    )}
                    {leave.comment && (
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Commentaire
                        </p>
                        <p className="text-sm text-gray-900 dark:text-gray-100">
                          {leave.comment}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </ContentLayout>

          {/* Chat */}
          <ContentLayout
            title="Conversation"
            description="Messages et échanges concernant cette demande de congé"
          >
            {user?.user?.user_code && (
              <LeaveRequestChat
                leaveCode={leaveCode}
                userCode={user.user.user_code}
                leaveStatus={leave.status_code}
              />
            )}
          </ContentLayout>
        </div>
      </div>
    </div>
  );
}

