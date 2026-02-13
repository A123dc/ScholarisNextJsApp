"use client";

import { useParams } from "next/navigation";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageSquare,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useRequestDetails } from "@/hooks/feature/requests/useRequestDetails";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import Badge from "@/components/custom-ui/Badge";
import { RequestChat } from "@/components/features/requests/RequestChat";
import { RequestDetailPageSkeleton } from "@/components/features/requests/RequestDetailPageSkeleton";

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


export default function RequestDetailPage() {
  const params = useParams();
  const requestCode = params.requestCode as string;

  const { request, loading } = useRequestDetails(requestCode);

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Chargement..."
          description="Récupération des détails de la requête"
          backUrl="/dashboard/student/requests"
          loading={true}
          Icon={MessageSquare}
        />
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
        <div className="p-6">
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
        // description={`Requête ${request.ticket_number || request.request_code}`}
        backUrl="/dashboard/student/requests"
        Icon={MessageSquare}
        status={
          <Badge size='sm' value={request.status_code} label={request.status_code} icon={CheckCircle} />
        }
      />

      <div className="p-6">
        <div className="space-y-6">
          {/* Informations de la requête */}
          <ContentLayout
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
                  {formatDate(request.created_at)}
                </p>
              </div>
            </div>
            {request.updated_at !== request.created_at && (
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Dernière mise à jour
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                  {formatDate(request.updated_at)}
                </p>
              </div>
            )}
          </ContentLayout>
          <ContentLayout
            title="Conversation"
            description="Messages et échanges concernant cette requête"
          >
            <RequestChat
              requestCode={requestCode}
              studentUserCode={request.student_user_code}
              requestStatus={request.status_code}
            />
          </ContentLayout>
        </div>
      </div>
    </div>
  );
}

