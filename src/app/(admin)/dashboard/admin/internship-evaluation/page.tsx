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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  ClipboardCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Mail,
  Eye,
  Download,
  FileSpreadsheet,
  MoreHorizontal,
  Send,
  Star,
  TrendingUp,
  User,
  Calendar,
  Building2,
  Filter,
  Search,
  FileText,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";
import { fr } from "date-fns/locale";

// ============================================================================
// TYPES
// ============================================================================

interface Evaluation {
  id: string;
  studentId: string;
  studentName: string;
  studentLevel: string;
  internshipType: string;
  siteName: string;
  siteId: string;
  supervisorName: string;
  supervisorEmail: string;
  startDate: string;
  endDate: string;
  status: "pending" | "submitted" | "validated" | "rejected";
  submittedDate?: string;
  validatedDate?: string;
  rating?: number;
  comment?: string;
  daysOverdue: number;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const EVALUATIONS: Evaluation[] = [
  {
    id: "1",
    studentId: "1",
    studentName: "Marie Kouam",
    studentLevel: "Année 3",
    internshipType: "Cardiologie",
    siteName: "CHU de Yaoundé - Cardiologie",
    siteId: "1",
    supervisorName: "Dr. Paul Essomba",
    supervisorEmail: "p.essomba@chu.cm",
    startDate: "2025-01-15",
    endDate: "2025-03-15",
    status: "pending",
    daysOverdue: 12,
  },
  {
    id: "2",
    studentId: "2",
    studentName: "Jean Nkongho",
    studentLevel: "Année 3",
    internshipType: "Pédiatrie",
    siteName: "Hôpital Central - Pédiatrie",
    siteId: "2",
    supervisorName: "Dr. Aminata Sow",
    supervisorEmail: "a.sow@hcy.cm",
    startDate: "2025-02-01",
    endDate: "2025-04-01",
    status: "submitted",
    submittedDate: "2025-04-05",
    rating: 4.5,
    comment: "Excellent travail, très professionnel",
    daysOverdue: 4,
  },
  {
    id: "3",
    studentId: "3",
    studentName: "Aminata Sow",
    studentLevel: "Année 2",
    internshipType: "Chirurgie",
    siteName: "Hôpital Général Douala - Chirurgie",
    siteId: "3",
    supervisorName: "Prof. Laurent Biya",
    supervisorEmail: "l.biya@hgd.cm",
    startDate: "2025-01-10",
    endDate: "2025-03-10",
    status: "pending",
    daysOverdue: 15,
  },
  {
    id: "4",
    studentId: "4",
    studentName: "Paul Essomba",
    studentLevel: "Année 3",
    internshipType: "Radiologie",
    siteName: "Clinique des Spécialités - Radiologie",
    siteId: "4",
    supervisorName: "Dr. Fatou Diallo",
    supervisorEmail: "f.diallo@clinique.cm",
    startDate: "2025-02-15",
    endDate: "2025-04-15",
    status: "pending",
    daysOverdue: 2,
  },
  {
    id: "5",
    studentId: "5",
    studentName: "Fatou Diallo",
    studentLevel: "Année 2",
    internshipType: "Médecine Interne",
    siteName: "CHU de Yaoundé - Médecine",
    siteId: "1",
    supervisorName: "Dr. Marie Kouam",
    supervisorEmail: "m.kouam@chu.cm",
    startDate: "2024-12-01",
    endDate: "2025-02-01",
    status: "validated",
    submittedDate: "2025-02-03",
    validatedDate: "2025-02-05",
    rating: 4.8,
    comment: "Performance exceptionnelle, rigueur et engagement remarquables",
    daysOverdue: 0,
  },
  {
    id: "6",
    studentId: "6",
    studentName: "Laurent Biya",
    studentLevel: "Année 3",
    internshipType: "Urgences",
    siteName: "Hôpital Central - Urgences",
    siteId: "2",
    supervisorName: "Dr. Jean Nkongho",
    supervisorEmail: "j.nkongho@hcy.cm",
    startDate: "2024-11-15",
    endDate: "2025-01-15",
    status: "validated",
    submittedDate: "2025-01-17",
    validatedDate: "2025-01-20",
    rating: 4.2,
    comment: "Bon étudiant, quelques points à améliorer sur la gestion du stress",
    daysOverdue: 0,
  },
];

const SPECIALTIES = [
  "Cardiologie",
  "Pédiatrie",
  "Chirurgie",
  "Radiologie",
  "Médecine Interne",
  "Urgences",
];

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function EvaluationManagement() {

  // États
  const [evaluations, setEvaluations] = useState<Evaluation[]>(EVALUATIONS);
  const [selectedEvaluation, setSelectedEvaluation] =
    useState<Evaluation | null>(null);
  const [reminderDialog, setReminderDialog] = useState(false);
  const [validationDialog, setValidationDialog] = useState(false);
  const [searchPending, setSearchPending] = useState("");
  const [searchValidated, setSearchValidated] = useState("");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");
  const [filterStatus, setFilterStatus] = useState("Tous");

  // Stats
  const pendingEvaluations = evaluations.filter(
    (e) => e.status === "pending" || e.status === "submitted"
  );
  const validatedEvaluations = evaluations.filter(
    (e) => e.status === "validated"
  );
  const overdueEvaluations = pendingEvaluations.filter((e) => e.daysOverdue > 7);
  const avgRating =
    validatedEvaluations.reduce((acc, e) => acc + (e.rating || 0), 0) /
    validatedEvaluations.length;

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleSendReminder = () => {
    if (!selectedEvaluation) return;

    // Simuler l'envoi d'email
    // toast({
    //   title: "Relance envoyée",
    //   description: `Email envoyé à ${selectedEvaluation.supervisorName}`,
    // });

    setReminderDialog(false);
    setSelectedEvaluation(null);
  };

  const handleValidateEvaluation = () => {
    if (!selectedEvaluation) return;

    setEvaluations((prev) =>
      prev.map((e) =>
        e.id === selectedEvaluation.id
          ? {
              ...e,
              status: "validated",
              validatedDate: new Date().toISOString(),
            }
          : e
      )
    );

    // toast({
    //   title: "Évaluation validée",
    //   description: `L'évaluation de ${selectedEvaluation.studentName} a été validée`,
    // });

    setValidationDialog(false);
    setSelectedEvaluation(null);
  };

  const handleViewEvaluation = (evaluation: Evaluation) => {
    // Navigation vers la page détaillée
    console.log(`Navigation vers /stages/evaluations/${evaluation.id}`);
    // toast({
    //   title: "Navigation",
    //   description: "Redirection vers la page d'évaluation",
    // });
  };

  const handleExport = () => {
    // toast({
    //   title: "Export en cours",
    //   description: "Le fichier Excel est en cours de génération",
    // });
  };

  // ============================================================================
  // FILTRES
  // ============================================================================

  const filteredPendingEvaluations = pendingEvaluations.filter((evaluation) => {
    if (
      searchPending &&
      !evaluation.studentName.toLowerCase().includes(searchPending.toLowerCase())
    )
      return false;
    if (
      filterSpecialty !== "Tous" &&
      evaluation.internshipType !== filterSpecialty
    )
      return false;
    if (filterStatus === "Overdue" && evaluation.daysOverdue <= 7) return false;
    if (filterStatus === "Recent" && evaluation.daysOverdue > 7) return false;
    return true;
  });

  const filteredValidatedEvaluations = validatedEvaluations.filter(
    (evaluation) => {
      if (
        searchValidated &&
        !evaluation.studentName
          .toLowerCase()
          .includes(searchValidated.toLowerCase())
      )
        return false;
      if (
        filterSpecialty !== "Tous" &&
        evaluation.internshipType !== filterSpecialty
      )
        return false;
      return true;
    }
  );

  // ============================================================================
  // COLONNES TABLEAU - EN ATTENTE
  // ============================================================================

  const pendingColumns: TableColumn<Evaluation>[] = [
    {
      key: "studentName",
      label: "Étudiant",
      priority: "high",
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {row.studentName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-gray-100">
              {row.studentName}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {row.studentLevel}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "internshipType",
      label: "Stage",
      priority: "high",
      render: (_, row) => (
        <div>
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 mb-1">
            {row.internshipType}
          </Badge>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {row.siteName}
          </div>
        </div>
      ),
    },
    {
      key: "dates",
      label: "Dates",
      priority: "medium",
      render: (_, row) => (
        <div className="text-sm">
          <div className="font-medium text-gray-900 dark:text-gray-100">
            {format(new Date(row.startDate), "dd MMM", { locale: fr })} -{" "}
            {format(new Date(row.endDate), "dd MMM yyyy", { locale: fr })}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Terminé le {format(new Date(row.endDate), "dd/MM/yyyy")}
          </div>
        </div>
      ),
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
              "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300",
            icon: Clock,
          },
          submitted: {
            label: "Soumise",
            color:
              "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
            icon: FileText,
          },
        };
        const config = statusConfig[value as keyof typeof statusConfig];
        if (!config) return null;
        const Icon = config.icon;

        return (
          <Badge
            className={`${config.color} border font-medium flex items-center gap-1 w-fit`}
          >
            <Icon className="w-3.5 h-3.5" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "daysOverdue",
      label: "Jours écoulés",
      priority: "high",
      render: (value) => {
        const isOverdue = value > 7;
        return (
          <div
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-semibold",
              isOverdue
                ? "bg-red-50 text-red-700 border-2 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800"
                : "bg-gray-50 text-gray-700 border border-gray-200 dark:bg-gray-800 dark:text-gray-300"
            )}
          >
            {isOverdue && <AlertTriangle className="w-4 h-4" />}
            {value} jour{value > 1 ? "s" : ""}
          </div>
        );
      },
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
              {row.status === "submitted" && (
                <>
                  <DropdownMenuItem onClick={() => handleViewEvaluation(row)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Voir l'évaluation
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedEvaluation(row);
                      setValidationDialog(true);
                    }}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                    Valider
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                onClick={() => {
                  setSelectedEvaluation(row);
                  setReminderDialog(true);
                }}
              >
                <Mail className="mr-2 h-4 w-4" />
                Relancer le superviseur
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  // ============================================================================
  // COLONNES TABLEAU - VALIDÉES
  // ============================================================================

  const validatedColumns: TableColumn<Evaluation>[] = [
    {
      key: "studentName",
      label: "Étudiant",
      priority: "high",
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {row.studentName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <div className="font-semibold text-gray-900 dark:text-gray-100">
              {row.studentName}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {row.studentLevel}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "internshipType",
      label: "Stage",
      priority: "high",
      render: (_, row) => (
        <div>
          <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300">
            {row.internshipType}
          </Badge>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            {row.siteName}
          </div>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Note",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-4 h-4",
                  i < Math.floor(value || 0)
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-300 dark:text-gray-600"
                )}
              />
            ))}
          </div>
          <span className="font-bold text-gray-900 dark:text-gray-100">
            {value}
          </span>
        </div>
      ),
    },
    {
      key: "validatedDate",
      label: "Date validation",
      priority: "medium",
      render: (value) =>
        value ? (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {format(new Date(value), "dd MMM yyyy", { locale: fr })}
          </div>
        ) : null,
    },
    {
      key: "comment",
      label: "Commentaire",
      priority: "low",
      render: (value) => (
        <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 max-w-md">
          {value || "Aucun commentaire"}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleViewEvaluation(row)}
        >
          <Eye className="w-4 h-4 mr-2" />
          Voir
        </Button>
      ),
    },
  ];

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-pink-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
                  <ClipboardCheck className="w-6 h-6 text-white" />
                </div>
                Gestion des Évaluations
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Suivi et validation des évaluations de stage
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  En Attente
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {pendingEvaluations.length}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  En Retard (&gt;7j)
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {overdueEvaluations.length}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Validées
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {validatedEvaluations.length}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-amber-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Star className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Note Moyenne
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {avgRating.toFixed(1)}/5
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto">
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              En Attente
              {pendingEvaluations.length > 0 && (
                <Badge className="bg-purple-100 text-purple-700 border-purple-200 ml-2">
                  {pendingEvaluations.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="validated" className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Validées
              <Badge className="bg-green-100 text-green-700 border-green-200 ml-2">
                {validatedEvaluations.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: En Attente */}
          <TabsContent value="pending" className="mt-6 space-y-4">
            {/* Alerte évaluations en retard */}
            {overdueEvaluations.length > 0 && (
              <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <AlertDescription className="text-red-800 dark:text-red-200">
                  <span className="font-semibold">
                    {overdueEvaluations.length} évaluation(s) en retard
                  </span>{" "}
                  - Ces stages sont terminés depuis plus de 7 jours sans
                  évaluation
                </AlertDescription>
              </Alert>
            )}

            {/* Filtres */}
            <Card className="shadow-md border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher un étudiant..."
                      value={searchPending}
                      onChange={(e) => setSearchPending(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Toutes spécialités</SelectItem>
                      {SPECIALTIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Tous statuts</SelectItem>
                      <SelectItem value="Overdue">En retard (&gt;7j)</SelectItem>
                      <SelectItem value="Recent">Récentes (&le;7j)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tableau */}
            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-purple-50/30 dark:from-gray-900 dark:to-purple-900/10">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-600" />
                  Évaluations en Attente
                </CardTitle>
                <CardDescription>
                  {filteredPendingEvaluations.length} évaluation(s) à traiter
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={pendingColumns}
                  data={filteredPendingEvaluations}
                  searchKey={["studentName", "siteName"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Validées */}
          <TabsContent value="validated" className="mt-6 space-y-4">
            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex-1" />
              <Button
                onClick={handleExport}
                className="bg-green-600 hover:bg-green-700"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Exporter Excel
              </Button>
            </div>

            {/* Filtres */}
            <Card className="shadow-md border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Rechercher un étudiant..."
                      value={searchValidated}
                      onChange={(e) => setSearchValidated(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Toutes spécialités</SelectItem>
                      {SPECIALTIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Tableau */}
            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-green-50/30 dark:from-gray-900 dark:to-green-900/10">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Évaluations Validées
                </CardTitle>
                <CardDescription>
                  Archive des {filteredValidatedEvaluations.length} évaluation(s)
                  validée(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={validatedColumns}
                  data={filteredValidatedEvaluations}
                  searchKey={["studentName", "siteName"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* MODALES */}

        {/* Modal: Relancer superviseur */}
        <Dialog open={reminderDialog} onOpenChange={setReminderDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Mail className="w-6 h-6 text-blue-600" />
                Relancer le Maître de Stage
              </DialogTitle>
              <DialogDescription>
                Envoi d'un email de relance avec le lien d'évaluation
              </DialogDescription>
            </DialogHeader>

            {selectedEvaluation && (
              <div className="space-y-4 py-4">
                <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                    Un email sera automatiquement envoyé à{" "}
                    <span className="font-semibold">
                      {selectedEvaluation.supervisorName}
                    </span>{" "}
                    avec un lien direct vers le formulaire d'évaluation.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      Étudiant :
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {selectedEvaluation.studentName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      Stage :
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {selectedEvaluation.internshipType}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      Période :
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {format(new Date(selectedEvaluation.startDate), "dd MMM", {
                        locale: fr,
                      })}{" "}
                      -{" "}
                      {format(new Date(selectedEvaluation.endDate), "dd MMM yyyy", {
                        locale: fr,
                      })}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      Destinataire :
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {selectedEvaluation.supervisorEmail}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setReminderDialog(false);
                  setSelectedEvaluation(null);
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleSendReminder}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <Send className="w-4 h-4 mr-2" />
                Envoyer la relance
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal: Valider évaluation */}
        <Dialog open={validationDialog} onOpenChange={setValidationDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                Valider l'Évaluation
              </DialogTitle>
              <DialogDescription>
                Confirmer la validation de cette évaluation
              </DialogDescription>
            </DialogHeader>

            {selectedEvaluation && (
              <div className="space-y-4 py-4">
                <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-sm text-green-800 dark:text-green-200">
                    Cette action validera définitivement l'évaluation et notifiera
                    l'étudiant.
                  </AlertDescription>
                </Alert>

                <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      Étudiant :
                    </span>
                    <span className="text-gray-900 dark:text-gray-100">
                      {selectedEvaluation.studentName}
                    </span>
                  </div>

                  {selectedEvaluation.rating && (
                    <div className="flex items-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        Note :
                      </span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "w-4 h-4",
                              i < Math.floor(selectedEvaluation.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300"
                            )}
                          />
                        ))}
                        <span className="ml-2 font-bold text-gray-900 dark:text-gray-100">
                          {selectedEvaluation.rating.toFixed(1)}/5
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedEvaluation.comment && (
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        Commentaire :
                      </p>
                      <p className="text-sm text-gray-900 dark:text-gray-100">
                        {selectedEvaluation.comment}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setValidationDialog(false);
                  setSelectedEvaluation(null);
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleValidateEvaluation}
                className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Valider l'évaluation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}