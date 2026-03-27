"use client";

import { useParams } from "next/navigation";
import { useRef, useState, useCallback } from "react";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import InfoCard from "@/layout/InfoCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  Plane,
  Heart,
  RefreshCw,
} from "lucide-react";
import { useLeaveRequestDetails } from "@/hooks/feature/requests/useLeaveRequestDetails";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { LeaveRequestChat, LeaveRequestChatHandle } from "@/components/features/requests/LeaveRequestChat";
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

const InfoItem = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 text-muted-foreground">
      <Icon className="h-4 w-4" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <div className="font-medium text-sm text-gray-900 dark:text-gray-100">{value || "N/A"}</div>
    </div>
  </div>
);

const LeaveInfoSectionSkeleton = () => (
  <div className="animate-pulse">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="flex items-start gap-3">
          <div className="h-4 w-4 rounded bg-gray-200 dark:bg-gray-700 mt-0.5" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-4 w-40 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default function LeaveRequestDetailPage() {
  const params = useParams();
  const leaveCode = params.requestCode as string;
  const user = useUserStore((state) => state.user);
  const chatRef = useRef<LeaveRequestChatHandle>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshChat = useCallback(async () => {
    setIsRefreshing(true);
    await chatRef.current?.refresh();
    setIsRefreshing(false);
  }, []);

  const { leave, loading } = useLeaveRequestDetails(leaveCode);

  if (!leave && !loading) {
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

  const statusInfo = leave ? (statusConfig[leave.status_code] || statusConfig.PENDING) : statusConfig.PENDING;
  const typeInfo = leave ? (leaveTypeConfig[leave.type_code] || leaveTypeConfig.ANNUAL) : leaveTypeConfig.ANNUAL;
  const StatusIcon = statusInfo.icon;
  const TypeIcon = typeInfo.icon;

  return (
    <div>
      <PageHeader
        title={loading ? "Chargement..." : "Détails de la demande de congé"}
        description={loading ? "Récupération des détails de la demande de congé" : `Code: ${leave?.leave_code ?? "-"}`}
        backUrl="/dashboard/teacher/vacancy"
        Icon={Calendar}
        loading={loading}
        status={!loading && leave ? (
          <Badge className={`${statusInfo.color} border flex items-center gap-1.5`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {statusInfo.label}
          </Badge>
        ) : undefined}
      />

      <div className="p-6">
        <div className="space-y-6">
          {/* Informations de la demande */}
          <ContentLayout
            title="Informations"
            description="Informations sur la demande de congé"
            contentClassName="space-y-4"
          >
            {loading || !leave ? (
              <LeaveInfoSectionSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
                <InfoItem
                  icon={TypeIcon}
                  label="Type de congé"
                  value={
                    <Badge className={`${typeInfo.color} border flex items-center gap-1.5 w-fit`}>
                      <TypeIcon className="w-3.5 h-3.5" />
                      {typeInfo.label}
                    </Badge>
                  }
                />
                <InfoItem
                  icon={StatusIcon}
                  label="Statut"
                  value={
                    <Badge className={`${statusInfo.color} border flex items-center gap-1.5 w-fit`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusInfo.label}
                    </Badge>
                  }
                />
                <InfoItem icon={Calendar} label="Date de début" value={formatDate(leave.start_date)} />
                <InfoItem icon={Calendar} label="Date de fin" value={formatDate(leave.end_date)} />
                <InfoItem icon={Calendar} label="Créée le" value={formatDate(leave.created_at)} />
                <InfoItem
                  icon={Calendar}
                  label="Dernière mise à jour"
                  value={leave.updated_at !== leave.created_at ? formatDate(leave.updated_at) : "-"}
                />
              </div>
            )}

            <div className="border-t border-border pt-4">
              <InfoCard
                title="Motif"
                value={leave?.reason || "N/A"}
                icon={AlertCircle}
                variant="neutral"
                compact
                quote
                isLoading={loading}
              />
            </div>

            {/* Informations de révision si disponible */}
            {!loading && leave && (leave.reviewed_at || leave.reviewed_by || leave.comment) && (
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
            actions={
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshChat}
                disabled={isRefreshing}
                className="h-8 px-3 text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefreshing ? "animate-spin" : ""}`} />
                Rafraîchir
              </Button>
            }
            contentClassName="p-0"
          >
            {user?.user?.user_code && (
              <LeaveRequestChat
                ref={chatRef}
                leaveCode={leaveCode}
                userCode={user.user.user_code}
                leaveStatus={leave?.status_code}
              />
            )}
          </ContentLayout>
        </div>
      </div>
    </div>
  );
}

