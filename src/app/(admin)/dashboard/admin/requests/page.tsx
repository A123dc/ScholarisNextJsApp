"use client";

import React, { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useRouter } from "@bprogress/next/app"; 
import { useSearchParams } from "next/navigation";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  UserCheck,
  Send,
  FileText,
  Calendar,
  User,
  MoreHorizontal,
  UserPlus,
  Plane,
  Archive,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showToast } from "@/components/ui/showToast";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import { adminStudentPendingRequests, manageRequest, takeInChargeOfRequest } from "@/actions/requestSubmissionActions";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogCreatePredefinedResponse } from "@/components/features/requests/DialogCreatePredefinedResponse";
import { DialogUpdatePredefinedResponse } from "@/components/features/requests/DialogUpdatePredefinedResponse";
import { IAdminGetPendingRequest } from "@/types/requestType";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import ContentLayout from "@/layout/ContentLayout";
import { request_status } from "@/constant";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Types
interface Agent {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
}

interface PredefinedResponse {
  id: string;
  title: string;
  category: string;
  content: string;
  createdAt: string;
}

// Mapping des types de requêtes
const requestTypeLabels: Record<string, string> = {
  ADMIN_DOC: "Document administratif",
  TRANSCRIPT: "Relevé de notes",
  ENROLLMENT_CERT: "Certificat d'inscription",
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

// Config des statuts (label, couleur, icône)
const REQUEST_STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  SUBMITTED: {
    label: "En attente",
    color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
    icon: Clock,
  },
  IN_PROGRESS: {
    label: "En cours",
    color: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
    icon: AlertCircle,
  },
  AWAITING_STUDENT: {
    label: "En attente de l'étudiant",
    color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
    icon: UserPlus,
  },
  RESOLVED: {
    label: "Résolue",
    color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Refusée",
    color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
    icon: XCircle,
  },
  ARCHIVED: {
    label: "Archivée",
    color: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
    icon: Archive,
  },
  CLOSED: {
    label: "Fermée",
    color: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
    icon: Archive,
  },
};

const generateMockAgents = (): Agent[] => [
  {
    id: "1",
    name: "Sophie Martin",
    role: "Responsable Scolarité",
    department: "Service Scolarité",
    email: "sophie.martin@admin.com",
  },
  {
    id: "2",
    name: "Pierre Dubois",
    role: "Support Technique",
    department: "Service Informatique",
    email: "pierre.dubois@admin.com",
  },
  {
    id: "3",
    name: "Claire Lefebvre",
    role: "Coordinatrice Pédagogique",
    department: "Coordination Pédagogique",
    email: "claire.lefebvre@admin.com",
  },
  {
    id: "4",
    name: "Admin RH",
    role: "Administrateur RH",
    department: "Ressources Humaines",
    email: "admin.rh@admin.com",
  },
];

const generateMockPredefinedResponses = (): PredefinedResponse[] => [
  {
    id: "1",
    title: "Relevé de notes disponible",
    category: "Documents académiques",
    content:
      "Votre relevé de notes est prêt. Vous pouvez le récupérer au secrétariat du lundi au vendredi de 9h à 17h. Veuillez vous munir d'une pièce d'identité.",
    createdAt: "2025-01-10T10:00:00",
  },
  {
    id: "2",
    title: "Absence justifiée acceptée",
    category: "Absences",
    content:
      "Votre justificatif d'absence a été enregistré et accepté. L'absence sera marquée comme justifiée dans votre dossier.",
    createdAt: "2025-01-10T10:00:00",
  },
  {
    id: "3",
    title: "Problème technique en cours de résolution",
    category: "Support technique",
    content:
      "Nous avons bien reçu votre signalement et notre équipe technique travaille activement à la résolution du problème. Nous vous tiendrons informé de l'avancement.",
    createdAt: "2025-01-10T10:00:00",
  },
  {
    id: "4",
    title: "Changement de groupe approuvé",
    category: "Planification",
    content:
      "Votre demande de changement de groupe a été approuvée. Le changement sera effectif à partir de la semaine prochaine. Vous recevrez un email de confirmation.",
    createdAt: "2025-01-10T10:00:00",
  },
];

function AdminRequestsManagement() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [requests, setRequests] = useState<IAdminGetPendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [agents] = useState<Agent[]>(generateMockAgents());
  const [predefinedResponses, setPredefinedResponses] = useState<PredefinedResponse[]>(generateMockPredefinedResponses());

  // États pour les modales
  const [detailDialog, setDetailDialog] = useState(false);
  const [assignDialog, setAssignDialog] = useState(false);
  const [respondDialog, setRespondDialog] = useState(false);
  const [createResponseDialog, setCreateResponseDialog] = useState(false);
  const [editResponseDialog, setEditResponseDialog] = useState(false);
  const [confirmStatusDialog, setConfirmStatusDialog] = useState(false);
  const [isChangingStatus, setIsChangingStatus] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    requestCode: string;
    status: request_status;
    requestSubject?: string;
  } | null>(null);
  const [confirmTakeChargeDialog, setConfirmTakeChargeDialog] = useState(false);
  const [isTakingCharge, setIsTakingCharge] = useState(false);
  const [pendingTakeCharge, setPendingTakeCharge] = useState<{
    requestCode: string;
    requestSubject?: string;
  } | null>(null);

  const [selectedRequest] = useState<IAdminGetPendingRequest | null>(null);
  const [selectedResponse, setSelectedResponse] =
    useState<PredefinedResponse | null>(null);

  // États pour les formulaires
  const [assignForm, setAssignForm] = useState({
    agentId: "",
    comment: "",
  });

  const [respondForm, setRespondForm] = useState({
    responseType: "custom" as "custom" | "predefined",
    customResponse: "",
    predefinedResponseId: "",
  });

  // Charger les requêtes
  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminStudentPendingRequests({
        status: "",
        offset: 0,
        query: "",
        limit: 100,
        start_date: "",
        end_date: "",
      });
      console.log('-->loadRequests.result', result)
      if (result.code === "success" && result.data?.body) {
        setRequests(result.data.body.items);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de charger les requêtes",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error loading requests:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur s'est produite lors du chargement des requêtes",
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  // Stats
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status_code === "SUBMITTED").length,
    inProgress: requests.filter((r) => r.status_code === "IN_PROGRESS").length,
    resolved: requests.filter((r) => r.status_code === "RESOLVED").length,
  };

  // Formater la date
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd MMM yyyy à HH:mm", {
        locale: fr,
      });
    } catch {
      return dateString;
    }
  };

  // Ouvrir la modale de confirmation pour changer le statut
  const handleChangeStatus = useCallback((
    requestCode: string,
    status: "IN_PROGRESS" | "ARCHIVED" | "AWAITING_STUDENT" | "RESOLVED" | "REJECTED",
    requestSubject?: string
  ) => {
    setPendingStatusChange({ requestCode, status, requestSubject });
    setConfirmStatusDialog(true);
  }, []);

  // Exécuter réellement le changement de statut
  const executeStatusChange = useCallback(async () => {
    if (!pendingStatusChange) return;

    try {
      setIsChangingStatus(true);
      const result = await manageRequest(pendingStatusChange.requestCode, pendingStatusChange.status);
      console.log('-->executeStatusChange.result', result)
      if (result.code === "success") {
        await loadRequests();
        const label = REQUEST_STATUS_CONFIG[pendingStatusChange.status]?.label || pendingStatusChange.status;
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
  }, [pendingStatusChange, loadRequests]);

  // Ouvrir la modale de confirmation pour prendre en charge
  const handleTakeCharge = useCallback((
    requestCode: string,
    requestSubject?: string
  ) => {
    setPendingTakeCharge({ requestCode, requestSubject });
    setConfirmTakeChargeDialog(true);
  }, []);

  // Exécuter réellement la prise en charge
  const executeTakeCharge = useCallback(async () => {
    if (!pendingTakeCharge) return;

    try {
      setIsTakingCharge(true);
      const result = await takeInChargeOfRequest(pendingTakeCharge.requestCode);
      console.log('-->executeTakeCharge.result', result);
      
      if (result.code === "success") {
        await loadRequests();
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
  }, [pendingTakeCharge, loadRequests]);

  // Assigner à un agent
  const handleAssign = async () => {
    if (!selectedRequest || !assignForm.agentId) return;

    const agent = agents.find((a) => a.id === assignForm.agentId);
    if (!agent) return;
    setAssignDialog(false);
    setAssignForm({ agentId: "", comment: "" });
    showToast({
      variant: "info-solid",
      message: "Requête assignée",
      description: `La requête a été assignée à ${agent.name}`,
      position: "top-center",
    });
    await loadRequests();
  };

  // Répondre à une requête
  const handleRespond = async () => {
    if (!selectedRequest) return;

    let responseText = "";
    if (respondForm.responseType === "custom") {
      responseText = respondForm.customResponse;
    } else {
      const predefinedResponse = predefinedResponses.find(
        (r) => r.id === respondForm.predefinedResponseId
      );
      responseText = predefinedResponse?.content || "";
    }

    if (!responseText) return;

    // TODO: Implémenter l'envoi de réponse via l'API
    // Pour l'instant, on simule juste la mise à jour locale
    setRespondDialog(false);
    setRespondForm({
      responseType: "custom",
      customResponse: "",
      predefinedResponseId: "",
    });
    showToast({
      variant: "success-solid",
      message: "Réponse envoyée",
      description: `La réponse a été envoyée à l'étudiant`,
      position: "top-center",
    });
    await loadRequests();
  };

  // Naviguer vers les détails d'une requête
  const handleViewDetails = useMemo(
    () => (request: IAdminGetPendingRequest) => {
      router.push(`/dashboard/admin/requests/${request.request_code}`);
    },
    [router]
  );

  // Créer une réponse prédéfinie
  const handleCreatePredefinedResponse = async (data: { title: string; category: string; content: string }) => {
    const newResponse: PredefinedResponse = {
      id: String(predefinedResponses.length + 1),
      title: data.title,
      category: data.category,
      content: data.content,
      createdAt: new Date().toISOString(),
    };

    setPredefinedResponses([newResponse, ...predefinedResponses]);
    showToast({
        variant: "success-solid",
        message: "Réponse créée",
        description: `La réponse prédéfinie a été créée avec succès`,
        position: 'top-center',
    });
  };

  // Modifier une réponse prédéfinie
  const handleUpdatePredefinedResponse = async (id: string, data: { title: string; category: string; content: string }) => {
    setPredefinedResponses((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              title: data.title,
              category: data.category,
              content: data.content,
            }
          : r
      )
    );

    setSelectedResponse(null);
    showToast({
        variant: "success-solid",
        message: "Réponse modifiée",
        description: `La réponse prédéfinie a été modifiée avec succès`,
        position: 'top-center',
    });
  };


  // Colonnes du tableau des requêtes
  const requestColumns = useMemo<TableColumn<IAdminGetPendingRequest>[]>(
    () => [
    {
      key: "ticket_number",
      label: "Ticket",
      priority: "high",
      render: (value) => (
        <div>
          <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
            {value}
          </div>
        </div>
      ),
    },
    {
      key: "subject",
      label: "Sujet",
      priority: "high",
      render: (value, row) => (
        <div>
          <div className="text-gray-900 dark:text-gray-100">
            {value}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {requestTypeLabels[row.type_code] || row.type_code}
          </div>
        </div>
      ),
    },
    {
      key: "status_code",
      label: "Statut",
      priority: "high",
      render: (value, row) => {
        const config = REQUEST_STATUS_CONFIG[value as string] || {
          label: String(value || "Inconnu"),
          color:
            "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
          icon: AlertCircle,
        };
        const Icon = config.icon;

        return (
          <div className="space-y-1">
            <Badge
              className={`${config.color} border font-medium flex items-center gap-1.5 w-fit`}
            >
              <Icon className="w-3.5 h-3.5" />
              {config.label}
            </Badge>
            {row.assigned_agent_user_code && (
              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <User className="w-3 h-3" />
                Assigné
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "created_at",
      label: "Date",
      priority: "medium",
      render: (value) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDate(value)}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleViewDetails(row)}>
                <Eye className="mr-2 h-4 w-4" />
                Voir détails
              </DropdownMenuItem>
              <DropdownMenuSeparator />

              {/* Prendre en charge : uniquement pour SUBMITTED */}
              {row.status_code === "SUBMITTED" && (
                <DropdownMenuItem
                  onClick={() => handleTakeCharge(row.request_code, row.subject)}
                >
                  <UserCheck className="mr-2 h-4 w-4 text-blue-600" />
                  Prendre en charge
                </DropdownMenuItem>
              )}

              {/* Mettre en cours : SUBMITTED ou AWAITING_STUDENT */}
              {(["SUBMITTED", "AWAITING_STUDENT"] as const).includes(row.status_code as "SUBMITTED" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(row.request_code, "IN_PROGRESS", row.subject)}
                >
                  <AlertCircle className="mr-2 h-4 w-4 text-blue-600" />
                  Mettre en cours
                </DropdownMenuItem>
              )}

              {/* En attente de l'étudiant : uniquement IN_PROGRESS */}
              {row.status_code === "IN_PROGRESS" && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(row.request_code, "AWAITING_STUDENT", row.subject)}
                >
                  <UserPlus className="mr-2 h-4 w-4 text-amber-600" />
                  En attente de l&apos;étudiant
                </DropdownMenuItem>
              )}

              {/* Marquer comme résolue : IN_PROGRESS ou AWAITING_STUDENT */}
              {(["IN_PROGRESS", "AWAITING_STUDENT"] as const).includes(row.status_code as "IN_PROGRESS" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(row.request_code, "RESOLVED", row.subject)}
                >
                  <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                  Marquer comme résolue
                </DropdownMenuItem>
              )}

              {/* Refuser : tant qu'à l'état actif (SUBMITTED, IN_PROGRESS, AWAITING_STUDENT) */}
              {(["SUBMITTED", "IN_PROGRESS", "AWAITING_STUDENT"] as const).includes(row.status_code as "SUBMITTED" | "IN_PROGRESS" | "AWAITING_STUDENT") && (
                <DropdownMenuItem
                  onClick={() => handleChangeStatus(row.request_code, "REJECTED", row.subject)}
                  className="text-red-600"
                >
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                  Refuser
                </DropdownMenuItem>
              )}

              {/* Archiver : uniquement pour états terminaux (RESOLVED, REJECTED, CLOSED) */}
              {(["RESOLVED", "REJECTED", "CLOSED"] as const).includes(row.status_code as "RESOLVED" | "REJECTED" | "CLOSED") && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleChangeStatus(row.request_code, "ARCHIVED", row.subject)}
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
      ),
    },
  ],
    [handleViewDetails, handleChangeStatus, handleTakeCharge]
  );


  const categories = [
    "Documents académiques",
    "Support technique",
    "Planification",
    "Absences",
    "Examens",
    "Stage",
    "Inscription",
    "Bourse",
    "Autre",
  ];

  type RequestsTab = "processing" | "configuration";
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<RequestsTab>("processing");

  useEffect(() => {
    setActiveTab(tabParam === "configuration" ? "configuration" : "processing");
  }, [tabParam]);

  return (
    <div>
      {/* Header */}
      <PageHeader
        title="Gestion des Requêtes"
        description="Tableau de bord administrateur"
        Icon={Calendar}
      >
      </PageHeader>

      <div className="p-4 space-y-4 lg:space-y-6 lg:p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard
            title="Résolues"
            icon={Plane}
            value={stats.resolved}
            variant="success"
            compact
          />
          <StatCard
            title="En cours"
            icon={AlertCircle}
            value={stats.inProgress}
            variant="info"
            compact
          />
          <StatCard
            title="En attente"
            icon={Clock}
            value={stats.pending}
            variant="warning"
            compact
          />
          <StatCard
            title="Total"
            icon={MessageSquare}
            value={stats.total}
            variant="purple"
            compact
          />
        </div>
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value === "configuration" ? "configuration" : "processing")}
          className="gap-0"
        >
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 shadow-sm h-auto w-full overflow-x-auto">
            <TabsTrigger
              value="processing"
              className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              <UserCheck className="w-4 h-4 mr-2" />
              Traitement
            </TabsTrigger>
            <TabsTrigger
              value="configuration"
              className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              <FileText className="w-4 h-4 mr-2" />
              Configuration
            </TabsTrigger>
          </TabsList>

          <TabsContent value="processing" className="mt-4">
            <ContentLayout
              title="Liste des requêtes étudiantes"
              description="Gérez et traitez les requêtes des étudiants"
              actions={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadRequests}
                  disabled={loading}
                  className="flex items-center gap-2 px-3"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                  <span>Rafraîchir</span>
                </Button>
              }
            >
              <ResponsiveTable
                columns={requestColumns}
                data={requests}
                searchKey={["ticket_number", "subject", "type_code"]}
                paginate={10}
                isLoading={loading}
                locale="fr"
                keyField="request_code"
                filters={[
                  {
                    key: "status_code",
                    label: "Statut",
                    values: [
                      { label: "En attente", value: "SUBMITTED" },
                      { label: "En cours", value: "IN_PROGRESS" },
                      { label: "Résolue", value: "RESOLVED" },
                      { label: "Refusée", value: "REJECTED" },
                    ],
                  },
                ]}
              />
            </ContentLayout>
          </TabsContent>

          <TabsContent value="configuration" className="mt-4">
            <ContentLayout
              title="Réponses prédéfinies"
              description="Créez et gérez des modèles de réponse pour gagner du temps"
              actions={
                <Button
                  variant="info"
                  size="sm"
                  onClick={() => setCreateResponseDialog(true)}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Nouvelle réponse
                </Button>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {predefinedResponses.map((r) => (
                  <Card key={r.id} className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                            {r.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {r.category}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedResponse(r);
                            setEditResponseDialog(true);
                          }}
                        >
                          Modifier
                        </Button>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-4 whitespace-pre-wrap">
                        {r.content}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ContentLayout>
          </TabsContent>
        </Tabs>
      </div>

      {/* Dialog: Détails de la requête */}
      <Dialog open={detailDialog} onOpenChange={setDetailDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-6 h-6 text-blue-600" />
              {selectedRequest?.subject}
            </DialogTitle>
            <DialogDescription>
              Détails complets de la requête
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6 py-4">
              {/* Informations ticket */}
              <Card className="border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/10">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                      {selectedRequest.ticket_number.substring(0, 2)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {selectedRequest.ticket_number}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Code: {selectedRequest.request_code.substring(0, 8)}...
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Informations principales */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Type
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {requestTypeLabels[selectedRequest.type_code] || selectedRequest.type_code}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Statut
                      </p>
                      <div>
                        {selectedRequest.status_code === "SUBMITTED" && (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                            En attente
                          </Badge>
                        )}
                        {selectedRequest.status_code === "IN_PROGRESS" && (
                          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                            En cours
                          </Badge>
                        )}
                        {selectedRequest.status_code === "RESOLVED" && (
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            Résolue
                          </Badge>
                        )}
                        {selectedRequest.status_code === "REJECTED" && (
                          <Badge className="bg-red-100 text-red-700 border-red-200">
                            Refusée
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Assigné à
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {selectedRequest.assigned_agent_user_code || "Non assigné"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Statut et dates */}
              <Card className="border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Statut actuel
                      </p>
                      <div>
                        {selectedRequest.status_code === "SUBMITTED" && (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1.5 w-fit">
                            <Clock className="w-3.5 h-3.5" />
                            En attente
                          </Badge>
                        )}
                        {selectedRequest.status_code === "IN_PROGRESS" && (
                          <Badge className="bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1.5 w-fit">
                            <AlertCircle className="w-3.5 h-3.5" />
                            En cours
                          </Badge>
                        )}
                        {selectedRequest.status_code === "RESOLVED" && (
                          <Badge className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1.5 w-fit">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Résolue
                          </Badge>
                        )}
                        {selectedRequest.status_code === "REJECTED" && (
                          <Badge className="bg-red-100 text-red-700 border-red-200 flex items-center gap-1.5 w-fit">
                            <XCircle className="w-3.5 h-3.5" />
                            Refusée
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Créée le
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {formatDate(selectedRequest.created_at)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  Demande de l&apos;étudiant
                </h3>
                <Card className="border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {selectedRequest.details}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              onClick={() => setDetailDialog(false)}
              className="w-full sm:w-auto"
            >
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
            ? `La requête "${pendingTakeCharge.requestSubject || pendingTakeCharge.requestCode}" sera assignée à vous et son statut passera à "En cours". L'étudiant sera notifié.`
            : ""
        }
        confirmLabel="Confirmer"
        cancelLabel="Annuler"
        variant="info"
        loading={isTakingCharge}
        loadingText="Traitement en cours..."
      />

      {/* Dialog: Assigner à un agent */}
      <Dialog open={assignDialog} onOpenChange={setAssignDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <UserPlus className="w-6 h-6 text-indigo-600" />
              Assigner la requête
            </DialogTitle>
            <DialogDescription>
              Sélectionnez un agent pour traiter cette requête
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Sélecteur d'agent */}
            <div className="space-y-2">
              <Label htmlFor="agent" className="text-sm font-semibold">
                Agent assigné *
              </Label>
              <Select
                value={assignForm.agentId}
                onValueChange={(value) =>
                  setAssignForm({ ...assignForm, agentId: value })
                }
              >
                <SelectTrigger id="agent" className="h-11">
                  <SelectValue placeholder="Sélectionnez un agent" />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{agent.name}</span>
                        <span className="text-xs text-gray-500">
                          {agent.role} - {agent.department}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Commentaire optionnel */}
            <div className="space-y-2">
              <Label htmlFor="comment" className="text-sm font-semibold">
                Commentaire (optionnel)
              </Label>
              <Textarea
                id="comment"
                placeholder="Ajoutez une note pour l'agent assigné..."
                value={assignForm.comment}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, comment: e.target.value })
                }
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Info */}
            <Alert className="border-indigo-200 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-800">
              <AlertCircle className="h-4 w-4 text-indigo-600" />
              <AlertDescription className="text-sm text-indigo-800 dark:text-indigo-200">
                L&apos;agent recevra une notification et la requête passera en
                statut &quot;En cours&quot;.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setAssignDialog(false);
                setAssignForm({ agentId: "", comment: "" });
              }}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!assignForm.agentId}
              className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Assigner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Répondre à la requête */}
      <Dialog open={respondDialog} onOpenChange={setRespondDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Send className="w-6 h-6 text-green-600" />
              Répondre à la requête
            </DialogTitle>
            <DialogDescription>
              Envoyez une réponse à l&apos;étudiant
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Type de réponse */}
            <RadioGroup
              value={respondForm.responseType}
              onValueChange={(value: "custom" | "predefined") =>
                setRespondForm({ ...respondForm, responseType: value })
              }
            >
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-semibold">Réponse personnalisée</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Rédigez une réponse unique pour cette requête
                    </p>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                <RadioGroupItem value="predefined" id="predefined" />
                <Label htmlFor="predefined" className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-semibold">Réponse prédéfinie</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Utilisez un modèle de réponse existant
                    </p>
                  </div>
                </Label>
              </div>
            </RadioGroup>

            {/* Contenu selon le type */}
            {respondForm.responseType === "custom" ? (
              <div className="space-y-2">
                <Label htmlFor="customResponse" className="text-sm font-semibold">
                  Votre réponse *
                </Label>
                <Textarea
                  id="customResponse"
                  placeholder="Rédigez votre réponse à l'étudiant..."
                  value={respondForm.customResponse}
                  onChange={(e) =>
                    setRespondForm({
                      ...respondForm,
                      customResponse: e.target.value,
                    })
                  }
                  rows={8}
                  className="resize-none"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="predefinedResponse" className="text-sm font-semibold">
                  Sélectionnez une réponse *
                </Label>
                <Select
                  value={respondForm.predefinedResponseId}
                  onValueChange={(value) =>
                    setRespondForm({
                      ...respondForm,
                      predefinedResponseId: value,
                    })
                  }
                >
                  <SelectTrigger id="predefinedResponse" className="h-11">
                    <SelectValue placeholder="Choisissez une réponse prédéfinie" />
                  </SelectTrigger>
                  <SelectContent>
                    {predefinedResponses.map((response) => (
                      <SelectItem key={response.id} value={response.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{response.title}</span>
                          <span className="text-xs text-gray-500">
                            {response.category}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Aperçu de la réponse prédéfinie */}
                {respondForm.predefinedResponseId && (
                  <Card className="border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 mt-3">
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                        Aperçu :
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                        {
                          predefinedResponses.find(
                            (r) => r.id === respondForm.predefinedResponseId
                          )?.content
                        }
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Info */}
            <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-sm text-green-800 dark:text-green-200">
                L&apos;étudiant recevra votre réponse par email et la requête sera
                marquée comme résolue.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setRespondDialog(false);
                setRespondForm({
                  responseType: "custom",
                  customResponse: "",
                  predefinedResponseId: "",
                });
              }}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>
            <Button
              onClick={handleRespond}
              disabled={
                (respondForm.responseType === "custom" &&
                  !respondForm.customResponse) ||
                (respondForm.responseType === "predefined" &&
                  !respondForm.predefinedResponseId)
              }
              className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
            >
              <Send className="w-4 h-4 mr-2" />
              Envoyer la réponse
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Créer une réponse prédéfinie */}
      <DialogCreatePredefinedResponse
        open={createResponseDialog}
        onOpenChange={setCreateResponseDialog}
        categories={categories}
        onCreate={handleCreatePredefinedResponse}
      />

      {/* Dialog: Modifier une réponse prédéfinie */}
      <DialogUpdatePredefinedResponse
        open={editResponseDialog}
        onOpenChange={(open) => {
          setEditResponseDialog(open);
          if (!open) {
            setSelectedResponse(null);
          }
        }}
        selectedResponse={selectedResponse}
        categories={categories}
        onUpdate={handleUpdatePredefinedResponse}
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
            ? `Êtes-vous sûr de vouloir changer le statut de la requête "${pendingStatusChange.requestSubject || pendingStatusChange.requestCode}" en "${REQUEST_STATUS_CONFIG[pendingStatusChange.status]?.label || pendingStatusChange.status}" ?`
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

export default function AdminRequestsManagementWrapper() {
  return (
    <Suspense>
      <AdminRequestsManagement />
    </Suspense>
  );
}