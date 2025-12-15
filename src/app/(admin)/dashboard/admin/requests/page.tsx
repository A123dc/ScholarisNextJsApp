"use client";

import React, { useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  UserCheck,
  Users,
  Send,
  FileText,
  Calendar,
  User,
  MoreHorizontal,
  Settings,
  Plus,
  Edit,
  Trash2,
  ClipboardList,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Combobox } from "@/components/ui/Combobox";
import { showToast } from "@/components/ui/showToast";

// Types
interface Request {
  id: string;
  studentName: string;
  studentEmail: string;
  title: string;
  category: string;
  description: string;
  status: "pending" | "in_progress" | "resolved" | "rejected";
  priority: "low" | "medium" | "high";
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  response?: string;
  respondedBy?: string;
  respondedAt?: string;
}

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

// Mock data
const generateMockRequests = (): Request[] => [
  {
    id: "1",
    studentName: "Marie Kouam",
    studentEmail: "marie.kouam@student.com",
    title: "Demande de relevé de notes",
    category: "Documents académiques",
    description:
      "Bonjour, j'aimerais obtenir un relevé de notes complet pour mon dossier de stage. J'ai besoin de tous mes relevés depuis ma première année.",
    status: "pending",
    priority: "medium",
    createdAt: "2025-11-15T10:30:00",
    updatedAt: "2025-11-15T10:30:00",
  },
  {
    id: "2",
    studentName: "Jean Nkongho",
    studentEmail: "jean.nkongho@student.com",
    title: "Problème d'accès à la plateforme e-learning",
    category: "Support technique",
    description:
      "Je n'arrive pas à accéder aux cours en ligne. Le message d'erreur indique 'accès refusé'. Mon identifiant est correct mais le système ne me reconnait pas.",
    status: "in_progress",
    priority: "high",
    assignedTo: "Sophie Martin",
    createdAt: "2025-12-01T09:15:00",
    updatedAt: "2025-12-01T11:30:00",
  },
  {
    id: "3",
    studentName: "Aminata Sow",
    studentEmail: "aminata.sow@student.com",
    title: "Changement de groupe de TD",
    category: "Planification",
    description:
      "Pour des raisons professionnelles, j'ai besoin de changer de groupe de TD. Je souhaiterais passer du groupe A au groupe C si possible.",
    status: "pending",
    priority: "medium",
    createdAt: "2025-12-02T16:45:00",
    updatedAt: "2025-12-02T16:45:00",
  },
  {
    id: "4",
    studentName: "Paul Essomba",
    studentEmail: "paul.essomba@student.com",
    title: "Justificatif d'absence",
    category: "Absences",
    description:
      "J'ai été absent le 25 novembre dernier pour raison médicale. Je vous transmets mon certificat médical en pièce jointe.",
    status: "resolved",
    priority: "low",
    assignedTo: "Admin RH",
    createdAt: "2025-11-26T08:20:00",
    updatedAt: "2025-11-27T10:00:00",
    response: "Votre justificatif a été enregistré. Absence validée.",
    respondedBy: "Admin RH",
    respondedAt: "2025-11-27T10:00:00",
  },
  {
    id: "5",
    studentName: "Fatou Diallo",
    studentEmail: "fatou.diallo@student.com",
    title: "Demande de report d'examen",
    category: "Examens",
    description:
      "Suite à un accident, je ne pourrai pas me présenter à l'examen de pharmacologie du 10 décembre. Je souhaiterais reporter cet examen à la session de rattrapage.",
    status: "pending",
    priority: "high",
    createdAt: "2025-11-28T14:00:00",
    updatedAt: "2025-11-28T14:00:00",
  },
];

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

export default function AdminRequestsManagement() {
  const [requests, setRequests] = useState<Request[]>(generateMockRequests());
  const [agents] = useState<Agent[]>(generateMockAgents());
  const [predefinedResponses, setPredefinedResponses] = useState<PredefinedResponse[]>(generateMockPredefinedResponses());

  const currentAdminName = "Admin Principal"; // Simuler l'admin connecté

  // États pour les modales
  const [detailDialog, setDetailDialog] = useState(false);
  const [takeChargeDialog, setTakeChargeDialog] = useState(false);
  const [assignDialog, setAssignDialog] = useState(false);
  const [respondDialog, setRespondDialog] = useState(false);
  const [createResponseDialog, setCreateResponseDialog] = useState(false);
  const [editResponseDialog, setEditResponseDialog] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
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

  const [responseForm, setResponseForm] = useState({
    title: "",
    category: "",
    content: "",
  });

  // Stats
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    inProgress: requests.filter((r) => r.status === "in_progress").length,
    resolved: requests.filter((r) => r.status === "resolved").length,
  };

  // Formater la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Prendre en charge une requête
  const handleTakeCharge = () => {
    if (!selectedRequest) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id
          ? {
              ...r,
              status: "in_progress",
              assignedTo: currentAdminName,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );

    setTakeChargeDialog(false);
    showToast({
        variant: "success-solid",
        message: "Requête prise en charge",
        description: `Vous avez pris en charge la requête "${selectedRequest.title}"`,
        position: 'top-center',
    });
  };

  // Assigner à un agent
  const handleAssign = () => {
    if (!selectedRequest || !assignForm.agentId) return;

    const agent = agents.find((a) => a.id === assignForm.agentId);
    if (!agent) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id
          ? {
              ...r,
              status: "in_progress",
              assignedTo: agent.name,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );

    setAssignDialog(false);
    setAssignForm({ agentId: "", comment: "" });
    showToast({
        variant: "info-solid",
        message: "Requête assignée",
        description: `La requête a été assignée à ${agent.name}`,
        position: 'top-center',
    });
  };

  // Répondre à une requête
  const handleRespond = () => {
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

    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id
          ? {
              ...r,
              status: "resolved",
              response: responseText,
              respondedBy: currentAdminName,
              respondedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );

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
        position: 'top-center',
    });
  };

  // Créer une réponse prédéfinie
  const handleCreatePredefinedResponse = () => {
    if (!responseForm.title || !responseForm.category || !responseForm.content)
      return;

    const newResponse: PredefinedResponse = {
      id: String(predefinedResponses.length + 1),
      title: responseForm.title,
      category: responseForm.category,
      content: responseForm.content,
      createdAt: new Date().toISOString(),
    };

    setPredefinedResponses([newResponse, ...predefinedResponses]);
    setCreateResponseDialog(false);
    setResponseForm({ title: "", category: "", content: "" });
    showToast({
        variant: "success-solid",
        message: "Réponse créée",
        description: `La réponse prédéfinie a été créée avec succès`,
        position: 'top-center',
    });
  };

  // Modifier une réponse prédéfinie
  const handleUpdatePredefinedResponse = () => {
    if (
      !selectedResponse ||
      !responseForm.title ||
      !responseForm.category ||
      !responseForm.content
    )
      return;

    setPredefinedResponses((prev) =>
      prev.map((r) =>
        r.id === selectedResponse.id
          ? {
              ...r,
              title: responseForm.title,
              category: responseForm.category,
              content: responseForm.content,
            }
          : r
      )
    );

    setEditResponseDialog(false);
    setSelectedResponse(null);
    setResponseForm({ title: "", category: "", content: "" });
    showToast({
        variant: "success-solid",
        message: "Réponse modifiée",
        description: `La réponse prédéfinie a été modifiée avec succès`,
        position: 'top-center',
    });
  };

  // Supprimer une réponse prédéfinie
  const handleDeletePredefinedResponse = (id: string) => {
    setPredefinedResponses((prev) => prev.filter((r) => r.id !== id));
    showToast({
        variant: "success-solid",
        message: "Réponse supprimée",
        description: `La réponse prédéfinie a été supprimée`,
        position: 'top-center',
    });
  };

  // Colonnes du tableau des requêtes
  const requestColumns: TableColumn<Request>[] = [
    {
      key: "studentName",
      label: "Étudiant",
      priority: "high",
      render: (value, row) => (
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">
            {value}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {row.studentEmail}
          </div>
        </div>
      ),
    },
    {
      key: "title",
      label: "Titre",
      priority: "high",
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-gray-100">
            {value}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {row.category}
          </div>
        </div>
      ),
    },
    {
      key: "priority",
      label: "Priorité",
      priority: "medium",
      render: (value) => {
        const priorityConfig = {
          low: {
            label: "Basse",
            color:
              "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
          },
          medium: {
            label: "Moyenne",
            color:
              "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
          },
          high: {
            label: "Haute",
            color:
              "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700",
          },
        };
        const config = priorityConfig[value as keyof typeof priorityConfig];

        return (
          <Badge className={`${config.color} border font-medium w-fit`}>
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "status",
      label: "Statut",
      priority: "high",
      render: (value, row) => {
        const statusConfig = {
          pending: {
            label: "En attente",
            color:
              "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
            icon: Clock,
          },
          in_progress: {
            label: "En cours",
            color:
              "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
            icon: AlertCircle,
          },
          resolved: {
            label: "Résolue",
            color:
              "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
            icon: CheckCircle2,
          },
          rejected: {
            label: "Refusée",
            color:
              "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
            icon: XCircle,
          },
        };
        const config = statusConfig[value as keyof typeof statusConfig];
        const Icon = config.icon;

        return (
          <div className="space-y-1">
            <Badge
              className={`${config.color} border font-medium flex items-center gap-1.5 w-fit`}
            >
              <Icon className="w-3.5 h-3.5" />
              {config.label}
            </Badge>
            {row.assignedTo && (
              <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <User className="w-3 h-3" />
                {row.assignedTo}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "createdAt",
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
              <DropdownMenuItem
                onClick={() => {
                  setSelectedRequest(row);
                  setDetailDialog(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Voir détails
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {row.status === "pending" && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedRequest(row);
                      setTakeChargeDialog(true);
                    }}
                  >
                    <UserCheck className="mr-2 h-4 w-4 text-blue-600" />
                    Prendre en charge
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedRequest(row);
                      setAssignDialog(true);
                    }}
                  >
                    <UserPlus className="mr-2 h-4 w-4 text-indigo-600" />
                    Assigner à un agent
                  </DropdownMenuItem>
                </>
              )}
              {(row.status === "pending" || row.status === "in_progress") && (
                <DropdownMenuItem
                  onClick={() => {
                    setSelectedRequest(row);
                    setRespondDialog(true);
                  }}
                >
                  <Send className="mr-2 h-4 w-4 text-green-600" />
                  Répondre
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  // Colonnes du tableau des réponses prédéfinies
  const predefinedResponseColumns: TableColumn<PredefinedResponse>[] = [
    {
      key: "title",
      label: "Titre",
      priority: "high",
      render: (value) => (
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {value}
        </span>
      ),
    },
    {
      key: "category",
      label: "Catégorie",
      priority: "medium",
      render: (value) => (
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700">
          {value}
        </Badge>
      ),
    },
    {
      key: "content",
      label: "Contenu",
      priority: "medium",
      render: (value) => (
        <span className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {value}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Créée le",
      priority: "low",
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
              <DropdownMenuItem
                onClick={() => {
                  setSelectedResponse(row);
                  setResponseForm({
                    title: row.title,
                    category: row.category,
                    content: row.content,
                  });
                  setEditResponseDialog(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDeletePredefinedResponse(row.id)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              Gestion des Requêtes
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Tableau de bord administrateur
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4 md:p-5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Total
                  </p>
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.total}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4 md:p-5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
                    En attente
                  </p>
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.pending}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4 md:p-5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
                    En cours
                  </p>
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.inProgress}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4 md:p-5">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
                    Résolues
                  </p>
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.resolved}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="requests" className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Requêtes
            </TabsTrigger>
            <TabsTrigger value="responses" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Réponses prédéfinies
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Requêtes */}
          <TabsContent value="requests" className="mt-6">
            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Liste des requêtes étudiantes
                </CardTitle>
                <CardDescription>
                  Gérez et traitez les requêtes des étudiants
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={requestColumns}
                  data={requests}
                  searchKey={["studentName", "title", "category"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                  filters={[
                    {
                      key: "status",
                      values: [
                        { label: "En attente", value: "pending" },
                        { label: "En cours", value: "in_progress" },
                        { label: "Résolue", value: "resolved" },
                        { label: "Refusée", value: "rejected" },
                      ],
                    },
                    {
                      key: "priority",
                      values: [
                        { label: "Basse", value: "low" },
                        { label: "Moyenne", value: "medium" },
                        { label: "Haute", value: "high" },
                      ],
                    },
                  ]}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 2: Réponses prédéfinies */}
          <TabsContent value="responses" className="mt-6">
            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                      <Settings className="w-5 h-5 text-blue-600" />
                      Réponses prédéfinies
                    </CardTitle>
                    <CardDescription>
                      Créez et gérez vos réponses prédéfinies
                    </CardDescription>
                  </div>
                  <Button
                    onClick={() => setCreateResponseDialog(true)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle réponse
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={predefinedResponseColumns}
                  data={predefinedResponses}
                  searchKey={["title", "category", "content"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dialog: Détails de la requête */}
        <Dialog open={detailDialog} onOpenChange={setDetailDialog}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <FileText className="w-6 h-6 text-blue-600" />
                {selectedRequest?.title}
              </DialogTitle>
              <DialogDescription>
                Détails complets de la requête
              </DialogDescription>
            </DialogHeader>

            {selectedRequest && (
              <div className="space-y-6 py-4">
                {/* Informations étudiant */}
                <Card className="border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/10">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                        {selectedRequest.studentName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {selectedRequest.studentName}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedRequest.studentEmail}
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
                          Catégorie
                        </p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          {selectedRequest.category}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          Priorité
                        </p>
                        <div>
                          {selectedRequest.priority === "low" && (
                            <Badge className="bg-gray-100 text-gray-700 border-gray-200">
                              Basse
                            </Badge>
                          )}
                          {selectedRequest.priority === "medium" && (
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                              Moyenne
                            </Badge>
                          )}
                          {selectedRequest.priority === "high" && (
                            <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                              Haute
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
                          {selectedRequest.assignedTo || "Non assigné"}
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
                          {selectedRequest.status === "pending" && (
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1.5 w-fit">
                              <Clock className="w-3.5 h-3.5" />
                              En attente
                            </Badge>
                          )}
                          {selectedRequest.status === "in_progress" && (
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200 flex items-center gap-1.5 w-fit">
                              <AlertCircle className="w-3.5 h-3.5" />
                              En cours
                            </Badge>
                          )}
                          {selectedRequest.status === "resolved" && (
                            <Badge className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1.5 w-fit">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Résolue
                            </Badge>
                          )}
                          {selectedRequest.status === "rejected" && (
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
                          {formatDate(selectedRequest.createdAt)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    Demande de l'étudiant
                  </h3>
                  <Card className="border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {selectedRequest.description}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Réponse si disponible */}
                {selectedRequest.response && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <User className="w-4 h-4 text-green-600" />
                      Réponse du service
                    </h3>
                    <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
                      <CardContent className="p-4 space-y-3">
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                          {selectedRequest.response}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-green-200 dark:border-green-800">
                          <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                            <User className="w-3.5 h-3.5" />
                            <span className="font-medium">
                              {selectedRequest.respondedBy}
                            </span>
                          </div>
                          {selectedRequest.respondedAt && (
                            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(selectedRequest.respondedAt)}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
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

        {/* Dialog: Prendre en charge */}
        <Dialog open={takeChargeDialog} onOpenChange={setTakeChargeDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <UserCheck className="w-6 h-6 text-blue-600" />
                Prendre en charge la requête
              </DialogTitle>
              <DialogDescription>
                Confirmez que vous souhaitez prendre en charge cette requête
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                  La requête <strong>"{selectedRequest?.title}"</strong> sera
                  assignée à vous et son statut passera à "En cours". L'étudiant
                  sera notifié.
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setTakeChargeDialog(false)}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleTakeCharge}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <UserCheck className="w-4 h-4 mr-2" />
                Confirmer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
                  L'agent recevra une notification et la requête passera en
                  statut "En cours".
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
                Envoyez une réponse à l'étudiant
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
                  L'étudiant recevra votre réponse par email et la requête sera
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
        <Dialog
          open={createResponseDialog}
          onOpenChange={setCreateResponseDialog}
        >
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Plus className="w-6 h-6 text-blue-600" />
                Créer une réponse prédéfinie
              </DialogTitle>
              <DialogDescription>
                Ajoutez une nouvelle réponse prédéfinie à votre bibliothèque
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="responseTitle" className="text-sm font-semibold">
                  Titre de la réponse *
                </Label>
                <Input
                  id="responseTitle"
                  placeholder="Ex: Relevé de notes disponible"
                  value={responseForm.title}
                  onChange={(e) =>
                    setResponseForm({ ...responseForm, title: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              {/* Catégorie */}
              <div className="space-y-2">
                <Label htmlFor="responseCategory" className="text-sm font-semibold">
                  Catégorie *
                </Label>
                <Select
                  value={responseForm.category}
                  onValueChange={(value) =>
                    setResponseForm({ ...responseForm, category: value })
                  }
                >
                  <SelectTrigger id="responseCategory" className="h-11">
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Contenu */}
              <div className="space-y-2">
                <Label htmlFor="responseContent" className="text-sm font-semibold">
                  Contenu de la réponse *
                </Label>
                <Textarea
                  id="responseContent"
                  placeholder="Rédigez le contenu de votre réponse prédéfinie..."
                  value={responseForm.content}
                  onChange={(e) =>
                    setResponseForm({
                      ...responseForm,
                      content: e.target.value,
                    })
                  }
                  rows={6}
                  className="resize-none"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setCreateResponseDialog(false);
                  setResponseForm({ title: "", category: "", content: "" });
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleCreatePredefinedResponse}
                disabled={
                  !responseForm.title ||
                  !responseForm.category ||
                  !responseForm.content
                }
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Plus className="w-4 h-4 mr-2" />
                Créer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog: Modifier une réponse prédéfinie */}
        <Dialog open={editResponseDialog} onOpenChange={setEditResponseDialog}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Edit className="w-6 h-6 text-blue-600" />
                Modifier la réponse prédéfinie
              </DialogTitle>
              <DialogDescription>
                Modifiez le contenu de cette réponse prédéfinie
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="editTitle" className="text-sm font-semibold">
                  Titre de la réponse *
                </Label>
                <Input
                  id="editTitle"
                  placeholder="Ex: Relevé de notes disponible"
                  value={responseForm.title}
                  onChange={(e) =>
                    setResponseForm({ ...responseForm, title: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              {/* Catégorie */}
              <div className="space-y-2">
                <Label htmlFor="editCategory" className="text-sm font-semibold">
                  Catégorie *
                </Label>
                <Select
                  value={responseForm.category}
                  onValueChange={(value) =>
                    setResponseForm({ ...responseForm, category: value })
                  }
                >
                  <SelectTrigger id="editCategory" className="h-11">
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Contenu */}
              <div className="space-y-2">
                <Label htmlFor="editContent" className="text-sm font-semibold">
                  Contenu de la réponse *
                </Label>
                <Textarea
                  id="editContent"
                  placeholder="Rédigez le contenu de votre réponse prédéfinie..."
                  value={responseForm.content}
                  onChange={(e) =>
                    setResponseForm({
                      ...responseForm,
                      content: e.target.value,
                    })
                  }
                  rows={6}
                  className="resize-none"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setEditResponseDialog(false);
                  setSelectedResponse(null);
                  setResponseForm({ title: "", category: "", content: "" });
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleUpdatePredefinedResponse}
                disabled={
                  !responseForm.title ||
                  !responseForm.category ||
                  !responseForm.content
                }
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Edit className="w-4 h-4 mr-2" />
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}