"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  User,
  MessageSquare,
} from "lucide-react";
import { IStudentRequest } from "@/hooks/feature/requests/useStudentRequestsData";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface DialogRequestDetailsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: IStudentRequest | null;
}

const requestTypeLabels: Record<string, string> = {
  DOCUMENT_REQUEST: "Demande de document",
  TECHNICAL_SUPPORT: "Support technique",
  SCHEDULING: "Planification",
  ABSENCE: "Absence",
  EXAM: "Examen",
  INTERNSHIP: "Stage",
  ENROLLMENT: "Inscription",
  SCHOLARSHIP: "Bourse",
  OTHER: "Autre",
};

const statusConfig: Record<
  string,
  { label: string; color: string; icon: typeof Clock }
> = {
  PENDING: {
    label: "En attente",
    color:
      "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
    icon: Clock,
  },
  IN_PROGRESS: {
    label: "En cours",
    color:
      "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
    icon: AlertCircle,
  },
  RESOLVED: {
    label: "Résolue",
    color:
      "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Refusée",
    color:
      "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
    icon: XCircle,
  },
};

const formatDate = (dateString: string) => {
  try {
    return format(new Date(dateString), "dd MMM yyyy à HH:mm", {
      locale: fr,
    });
  } catch {
    return dateString;
  }
};

export function DialogRequestDetails({
  open,
  onOpenChange,
  request,
}: DialogRequestDetailsProps) {
  if (!request) return null;

  const status = statusConfig[request.status_code] || statusConfig.PENDING;
  const StatusIcon = status.icon;
  const typeLabel =
    requestTypeLabels[request.type_code] || request.type_code;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-2xl lg:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            {request.subject}
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Détails complets de votre requête
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Catégorie
                  </p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {typeLabel}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Statut actuel
                  </p>
                  <Badge
                    className={`${status.color} border font-medium flex items-center gap-1.5 w-fit`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    {status.label}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-gray-200 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Code de la requête
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {request.request_code}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Créée le
                  </p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {formatDate(request.created_at)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              Votre demande
            </h3>
            <Card className="border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <CardContent className="p-4">
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {request.messages && request.messages.length > 0}
                </p>
              </CardContent>
            </Card>
          </div>

          {request.messages && request.messages.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <User className="w-4 h-4 text-green-600" />
                Réponses du service
              </h3>
              {request.messages.map((message) => (
                <Card
                  key={message.message_code}
                  className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10"
                >
                  <CardContent className="p-4 space-y-3">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {message.content}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(message.created_at)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {request.status_code === "PENDING" && (
            <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
              <Clock className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-800 dark:text-amber-200">
                Votre requête est en attente de traitement. Vous serez notifié
                dès qu&apos;une réponse sera disponible.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="border-t bg-slate-50 px-6 py-4 shrink-0 flex gap-3">
          <Button
            onClick={() => onOpenChange(false)}
            className="flex-1"
          >
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

