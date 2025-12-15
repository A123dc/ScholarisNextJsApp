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
import {
  MessageSquarePlus,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
  Eye,
  Calendar,
  User,
  FileText,
  Inbox,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Types
interface Request {
  id: string;
  title: string;
  category: string;
  description: string;
  status: "pending" | "in_progress" | "resolved" | "rejected";
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  response?: string;
  respondedBy?: string;
  respondedAt?: string;
}

// Mock data
const generateMockData = (): Request[] => [
  {
    id: "1",
    title: "Demande de relevé de notes",
    category: "Documents académiques",
    description:
      "Bonjour, j'aimerais obtenir un relevé de notes complet pour mon dossier de stage. J'ai besoin de tous mes relevés depuis ma première année.",
    status: "resolved",
    priority: "medium",
    createdAt: "2025-11-15T10:30:00",
    updatedAt: "2025-11-16T14:20:00",
    response:
      "Votre relevé de notes est prêt. Vous pouvez le récupérer au secrétariat du lundi au vendredi de 9h à 17h.",
    respondedBy: "Service Scolarité",
    respondedAt: "2025-11-16T14:20:00",
  },
  {
    id: "2",
    title: "Problème d'accès à la plateforme e-learning",
    category: "Support technique",
    description:
      "Je n'arrive pas à accéder aux cours en ligne. Le message d'erreur indique 'accès refusé'. Mon identifiant est correct mais le système ne me reconnait pas.",
    status: "in_progress",
    priority: "high",
    createdAt: "2025-12-01T09:15:00",
    updatedAt: "2025-12-01T11:30:00",
    response:
      "Nous avons identifié le problème. Votre compte sera réactivé dans les prochaines heures. Nous vous tiendrons informé.",
    respondedBy: "Service Informatique",
    respondedAt: "2025-12-01T11:30:00",
  },
  {
    id: "3",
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
    title: "Justificatif d'absence",
    category: "Absences",
    description:
      "J'ai été absent le 25 novembre dernier pour raison médicale. Je vous transmets mon certificat médical en pièce jointe.",
    status: "resolved",
    priority: "low",
    createdAt: "2025-11-26T08:20:00",
    updatedAt: "2025-11-27T10:00:00",
    response: "Votre justificatif a été enregistré. Absence validée.",
    respondedBy: "Service Scolarité",
    respondedAt: "2025-11-27T10:00:00",
  },
  {
    id: "5",
    title: "Demande de report d'examen",
    category: "Examens",
    description:
      "Suite à un accident, je ne pourrai pas me présenter à l'examen de pharmacologie du 10 décembre. Je souhaiterais reporter cet examen à la session de rattrapage.",
    status: "rejected",
    priority: "high",
    createdAt: "2025-11-28T14:00:00",
    updatedAt: "2025-11-29T09:30:00",
    response:
      "Votre demande a été examinée mais ne peut être acceptée sans certificat médical. Veuillez fournir un justificatif dans les plus brefs délais.",
    respondedBy: "Coordination Pédagogique",
    respondedAt: "2025-11-29T09:30:00",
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

export default function StudentRequests() {
  const [requests, setRequests] = useState<Request[]>(generateMockData());
  const [createDialog, setCreateDialog] = useState(false);
  const [detailDialog, setDetailDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);

  // Formulaire nouvelle requête
  const [newRequest, setNewRequest] = useState({
    title: "",
    category: "",
    priority: "medium" as "low" | "medium" | "high",
    description: "",
  });

  // Stats
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    inProgress: requests.filter((r) => r.status === "in_progress").length,
    resolved: requests.filter((r) => r.status === "resolved").length,
  };

  // Créer une nouvelle requête
  const handleCreateRequest = () => {
    if (!newRequest.title || !newRequest.category || !newRequest.description) {
      return;
    }

    const request: Request = {
      id: String(requests.length + 1),
      title: newRequest.title,
      category: newRequest.category,
      description: newRequest.description,
      status: "pending",
      priority: newRequest.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setRequests([request, ...requests]);
    setCreateDialog(false);
    setNewRequest({
      title: "",
      category: "",
      priority: "medium",
      description: "",
    });
  };

  // Voir les détails
  const handleViewDetails = (request: Request) => {
    setSelectedRequest(request);
    setDetailDialog(true);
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

  // Colonnes du tableau
  const columns: TableColumn<Request>[] = [
    {
      key: "title",
      label: "Titre",
      priority: "high",
      render: (value, row) => (
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">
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
          <Badge
            className={`${config.color} border font-medium flex items-center gap-1 w-fit`}
          >
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "status",
      label: "Statut",
      priority: "high",
      render: (value) => {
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
          <Badge
            className={`${config.color} border font-medium flex items-center gap-1.5 w-fit`}
          >
            <Icon className="w-3.5 h-3.5" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "createdAt",
      label: "Date de création",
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
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewDetails(row)}
            className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:hover:bg-blue-900/20"
          >
            <Eye className="w-4 h-4 mr-1" />
            Détails
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              Mes Requêtes
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Gérez vos demandes et suivez leur progression
            </p>
          </div>

          {/* Bouton nouvelle requête */}
          <Button
            onClick={() => setCreateDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg w-full sm:w-auto"
            size="lg"
          >
            <MessageSquarePlus className="w-5 h-5 mr-2" />
            Nouvelle requête
          </Button>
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

        {/* Info message pour requêtes en attente */}
        {stats.pending > 0 && (
          <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
            <AlertCircle className="h-5 w-5 text-blue-600" />
            <AlertDescription className="text-blue-800 dark:text-blue-200 font-medium">
              Vous avez {stats.pending} requête(s) en attente de traitement
            </AlertDescription>
          </Alert>
        )}

        {/* Tableau des requêtes */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
            <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
              <FileText className="w-5 h-5 text-blue-600" />
              Historique de mes requêtes
            </CardTitle>
            <CardDescription>
              Consultez et suivez l'état de vos demandes
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveTable
              columns={columns}
              data={requests}
              searchKey={["title", "category", "description"]}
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

        {/* Dialog Création de requête */}
        <Dialog open={createDialog} onOpenChange={setCreateDialog}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <MessageSquarePlus className="w-6 h-6 text-blue-600" />
                Créer une nouvelle requête
              </DialogTitle>
              <DialogDescription>
                Remplissez le formulaire ci-dessous pour soumettre votre
                demande
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold">
                  Titre de la requête *
                </Label>
                <Input
                  id="title"
                  placeholder="Ex: Demande de relevé de notes"
                  value={newRequest.title}
                  onChange={(e) =>
                    setNewRequest({ ...newRequest, title: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              {/* Catégorie et Priorité */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-semibold">
                    Catégorie *
                  </Label>
                  <Select
                    value={newRequest.category}
                    onValueChange={(value) =>
                      setNewRequest({ ...newRequest, category: value })
                    }
                  >
                    <SelectTrigger id="category" className="h-11">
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

                <div className="space-y-2">
                  <Label htmlFor="priority" className="text-sm font-semibold">
                    Priorité
                  </Label>
                  <Select
                    value={newRequest.priority}
                    onValueChange={(value: "low" | "medium" | "high") =>
                      setNewRequest({ ...newRequest, priority: value })
                    }
                  >
                    <SelectTrigger id="priority" className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Basse</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold">
                  Description détaillée *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Décrivez votre demande en détail..."
                  value={newRequest.description}
                  onChange={(e) =>
                    setNewRequest({
                      ...newRequest,
                      description: e.target.value,
                    })
                  }
                  rows={6}
                  className="resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Soyez le plus précis possible pour faciliter le traitement de
                  votre demande
                </p>
              </div>

              {/* Info */}
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                  Votre requête sera traitée dans les plus brefs délais. Vous
                  recevrez une notification dès qu'une réponse sera disponible.
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setCreateDialog(false)}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleCreateRequest}
                disabled={
                  !newRequest.title ||
                  !newRequest.category ||
                  !newRequest.description
                }
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 w-full sm:w-auto"
              >
                <Send className="w-4 h-4 mr-2" />
                Envoyer la requête
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog Détails de la requête */}
        <Dialog open={detailDialog} onOpenChange={setDetailDialog}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <FileText className="w-6 h-6 text-blue-600" />
                {selectedRequest?.title}
              </DialogTitle>
              <DialogDescription>
                Détails complets de votre requête
              </DialogDescription>
            </DialogHeader>

            {selectedRequest && (
              <div className="space-y-6 py-4">
                {/* Informations principales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                </div>

                {/* Statut */}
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
                              En cours de traitement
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
                    Votre demande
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

                {/* Message si en attente */}
                {selectedRequest.status === "pending" && (
                  <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
                    <Clock className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-800 dark:text-amber-200">
                      Votre requête est en attente de traitement. Vous serez
                      notifié dès qu'une réponse sera disponible.
                    </AlertDescription>
                  </Alert>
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
      </div>
    </div>
  );
}