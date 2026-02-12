"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  Plus,
  Eye,
  Stethoscope,
  Users,
  CheckCircle,
  ArrowLeft,
  Download,
  Edit,
  Trash2,
  X,
  PieChart,
  BarChart3,
  TrendingUp,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "@bprogress/next/app"; 

// ============================================================================
// TYPES
// ============================================================================

type ActType = "observation" | "participation" | "supervised" | "autonomous";

interface Entry {
  id: string;
  date: string;
  type: ActType;
  description: string;
  competencies: string[];
  supervisor: string;
  patientCount?: number;
  createdAt: string;
}

interface Internship {
  id: string;
  name: string;
  site: string;
  startDate: string;
  endDate: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const INTERNSHIP: Internship = {
  id: "2",
  name: "Stage de Pédiatrie Générale",
  site: "Hôpital Général de Douala - Service de Pédiatrie",
  startDate: "2024-11-15",
  endDate: "2025-01-10",
};

const INITIAL_ENTRIES: Entry[] = [
  {
    id: "1",
    date: "2024-12-04",
    type: "autonomous",
    description:
      "Pose de voie veineuse périphérique chez un enfant de 3 ans présentant une déshydratation sévère. Succès au premier essai avec calibre 24G.",
    competencies: ["Soins infirmiers", "Pédiatrie", "Gestes techniques"],
    supervisor: "Dr. Paul Kamga",
    patientCount: 1,
    createdAt: "2024-12-04T14:30:00",
  },
  {
    id: "2",
    date: "2024-12-04",
    type: "supervised",
    description:
      "Examen clinique complet d'un nourrisson de 6 mois avec fièvre. Auscultation cardio-pulmonaire, palpation abdominale, examen ORL sous supervision.",
    competencies: ["Examen clinique", "Pédiatrie", "Diagnostic"],
    supervisor: "Dr. Paul Kamga",
    patientCount: 1,
    createdAt: "2024-12-04T10:15:00",
  },
  {
    id: "3",
    date: "2024-12-03",
    type: "participation",
    description:
      "Participation à une consultation de suivi vaccinal. Observation du calendrier vaccinal camerounais et des techniques d'injection intramusculaire.",
    competencies: ["Prévention", "Vaccination", "Pédiatrie"],
    supervisor: "Inf. Marie Ngo",
    patientCount: 8,
    createdAt: "2024-12-03T16:45:00",
  },
  {
    id: "4",
    date: "2024-12-03",
    type: "observation",
    description:
      "Observation d'une ponction lombaire sur un enfant de 2 ans suspect de méningite. Discussion sur les indications, contre-indications et technique.",
    competencies: ["Gestes techniques", "Urgences", "Pédiatrie"],
    supervisor: "Dr. Paul Kamga",
    patientCount: 1,
    createdAt: "2024-12-03T09:00:00",
  },
  {
    id: "5",
    date: "2024-12-02",
    type: "autonomous",
    description:
      "Réalisation d'une oxygénothérapie au masque facial chez un enfant en détresse respiratoire. Surveillance des paramètres vitaux et adaptation du débit.",
    competencies: ["Soins d'urgence", "Surveillance", "Pédiatrie"],
    supervisor: "Dr. Paul Kamga",
    patientCount: 1,
    createdAt: "2024-12-02T11:20:00",
  },
];

const COMPETENCIES_POOL = [
  "Soins infirmiers",
  "Pédiatrie",
  "Gestes techniques",
  "Examen clinique",
  "Diagnostic",
  "Prévention",
  "Vaccination",
  "Urgences",
  "Soins d'urgence",
  "Surveillance",
  "Communication",
  "Éducation thérapeutique",
  "Anatomie",
  "Pharmacologie",
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const getActTypeConfig = (type: ActType) => {
  switch (type) {
    case "observation":
      return {
        label: "Observation",
        icon: Eye,
        color: "text-gray-600 dark:text-gray-400",
        bg: "bg-gray-100 dark:bg-gray-800",
        badge: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300",
      };
    case "participation":
      return {
        label: "Participation",
        icon: Users,
        color: "text-blue-600 dark:text-blue-400",
        bg: "bg-blue-100 dark:bg-blue-900/30",
        badge:
          "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
      };
    case "supervised":
      return {
        label: "Réalisation supervisée",
        icon: Stethoscope,
        color: "text-indigo-600 dark:text-indigo-400",
        bg: "bg-indigo-100 dark:bg-indigo-900/30",
        badge:
          "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300",
      };
    case "autonomous":
      return {
        label: "Réalisation autonome",
        icon: CheckCircle,
        color: "text-green-600 dark:text-green-400",
        bg: "bg-green-100 dark:bg-green-900/30",
        badge:
          "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
      };
  }
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
};

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function InternshipLogbook() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [deletingEntryId, setDeletingEntryId] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<{
    type: ActType | "all";
    competency: string | "all";
    dateRange: string | "all";
  }>({
    type: "all",
    competency: "all",
    dateRange: "all",
  });

  // Form state
  const [formData, setFormData] = useState<{
    date: string;
    type: ActType;
    description: string;
    competencies: string[];
    supervisor: string;
    patientCount: string;
  }>({
    date: new Date().toISOString().split("T")[0],
    type: "observation",
    description: "",
    competencies: [],
    supervisor: "",
    patientCount: "",
  });

  const [competencyInput, setCompetencyInput] = useState("");

  const handleAddEntry = () => {
    if (!formData.description || !formData.supervisor) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    const newEntry: Entry = {
      id: Date.now().toString(),
      date: formData.date,
      type: formData.type,
      description: formData.description,
      competencies: formData.competencies,
      supervisor: formData.supervisor,
      patientCount: formData.patientCount ? parseInt(formData.patientCount) : undefined,
      createdAt: new Date().toISOString(),
    };

    setEntries([newEntry, ...entries]);
    setIsAddModalOpen(false);
    resetForm();
    showToast("Entrée ajoutée avec succès");
  };

  const handleEditEntry = () => {
    if (!editingEntry || !formData.description || !formData.supervisor) {
      alert("Veuillez remplir les champs obligatoires");
      return;
    }

    setEntries(
      entries.map((entry) =>
        entry.id === editingEntry.id
          ? {
              ...entry,
              date: formData.date,
              type: formData.type,
              description: formData.description,
              competencies: formData.competencies,
              supervisor: formData.supervisor,
              patientCount: formData.patientCount
                ? parseInt(formData.patientCount)
                : undefined,
            }
          : entry
      )
    );

    setIsEditModalOpen(false);
    setEditingEntry(null);
    resetForm();
    showToast("Entrée modifiée avec succès");
  };

  const handleDeleteEntry = () => {
    if (!deletingEntryId) return;

    setEntries(entries.filter((entry) => entry.id !== deletingEntryId));
    setIsDeleteModalOpen(false);
    setDeletingEntryId(null);
    showToast("Entrée supprimée avec succès");
  };

  const openEditModal = (entry: Entry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      type: entry.type,
      description: entry.description,
      competencies: entry.competencies,
      supervisor: entry.supervisor,
      patientCount: entry.patientCount?.toString() || "",
    });
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (id: string) => {
    setDeletingEntryId(id);
    setIsDeleteModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split("T")[0],
      type: "observation",
      description: "",
      competencies: [],
      supervisor: "",
      patientCount: "",
    });
    setCompetencyInput("");
  };

  const addCompetency = (comp: string) => {
    if (comp && !formData.competencies.includes(comp)) {
      setFormData({ ...formData, competencies: [...formData.competencies, comp] });
      setCompetencyInput("");
    }
  };

  const removeCompetency = (comp: string) => {
    setFormData({
      ...formData,
      competencies: formData.competencies.filter((c) => c !== comp),
    });
  };

  const showToast = (message: string) => {
    // Simple toast implementation - you can replace with a proper toast library
    alert(message);
  };

  // Filter entries
  const filteredEntries = entries.filter((entry) => {
    if (activeFilters.type !== "all" && entry.type !== activeFilters.type) return false;
    if (
      activeFilters.competency !== "all" &&
      !entry.competencies.includes(activeFilters.competency)
    )
      return false;
    // Date range filtering could be implemented here
    return true;
  });

  // Stats
  const totalEntries = entries.length;
  const typeStats = entries.reduce((acc, entry) => {
    acc[entry.type] = (acc[entry.type] || 0) + 1;
    return acc;
  }, {} as Record<ActType, number>);

  const competencyStats = entries.reduce((acc, entry) => {
    entry.competencies.forEach((comp) => {
      acc[comp] = (acc[comp] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const topCompetencies = Object.entries(competencyStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const filteredCompetencies = COMPETENCIES_POOL.filter(
    (comp) =>
      !formData.competencies.includes(comp) &&
      comp.toLowerCase().includes(competencyInput.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Button
                variant="ghost"
                size="sm"
                className="mb-2 -ml-2"
                onClick={() => router.back()}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour aux stages
              </Button>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">
                {INTERNSHIP.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{INTERNSHIP.site}</p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                {formatDate(INTERNSHIP.startDate)} - {formatDate(INTERNSHIP.endDate)}
              </p>
            </div>
            <Button onClick={() => alert("Export PDF en cours...")}>
              <Download className="w-4 h-4 mr-2" />
              Exporter PDF
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-indigo-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                Total des actes
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {totalEntries}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                Actes autonomes
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {typeStats.autonomous || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                Top compétence
              </p>
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-1 truncate">
                {topCompetencies[0]?.[0] || "N/A"}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            {/* Add Entry Section */}
            <Card className="shadow-xl">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-indigo-600" />
                  Ajouter une entrée
                </CardTitle>
                <CardDescription>
                  Documentez vos activités et compétences acquises
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <Button
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  size="lg"
                  onClick={() => setIsAddModalOpen(true)}
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Nouvelle entrée
                </Button>
              </CardContent>
            </Card>

            {/* Journal Section */}
            <Card className="shadow-xl">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                <CardTitle>Mon Journal</CardTitle>
                <CardDescription>Historique de vos activités</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                  <Select
                    value={activeFilters.type}
                    onValueChange={(value) =>
                      setActiveFilters({ ...activeFilters, type: value as ActType | "all" })
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Type d'acte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      <SelectItem value="observation">Observation</SelectItem>
                      <SelectItem value="participation">Participation</SelectItem>
                      <SelectItem value="supervised">Supervisée</SelectItem>
                      <SelectItem value="autonomous">Autonome</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={activeFilters.competency}
                    onValueChange={(value) =>
                      setActiveFilters({ ...activeFilters, competency: value })
                    }
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Compétence" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les compétences</SelectItem>
                      {COMPETENCIES_POOL.map((comp) => (
                        <SelectItem key={comp} value={comp}>
                          {comp}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(activeFilters.type !== "all" || activeFilters.competency !== "all") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setActiveFilters({ type: "all", competency: "all", dateRange: "all" })
                      }
                    >
                      <X className="w-4 h-4 mr-1" />
                      Réinitialiser
                    </Button>
                  )}
                </div>

                <Separator />

                {/* Entries Feed */}
                <div className="space-y-3">
                  {filteredEntries.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 dark:text-gray-400">
                        Aucune entrée trouvée. Ajoutez votre première activité !
                      </p>
                    </div>
                  ) : (
                    filteredEntries.map((entry) => (
                      <EntryCard
                        key={entry.id}
                        entry={entry}
                        onEdit={() => openEditModal(entry)}
                        onDelete={() => openDeleteModal(entry.id)}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Sidebar - Right Side */}
          <div className="space-y-6">
            {/* Type Distribution */}
            <Card className="shadow-xl">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <PieChart className="w-5 h-5 text-indigo-600" />
                  Répartition des actes
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {(["observation", "participation", "supervised", "autonomous"] as ActType[]).map(
                    (type) => {
                      const config = getActTypeConfig(type);
                      const Icon = config.icon;
                      const count = typeStats[type] || 0;
                      const percentage =
                        totalEntries > 0 ? Math.round((count / totalEntries) * 100) : 0;

                      return (
                        <div key={type} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <Icon className={cn("w-4 h-4", config.color)} />
                              <span className="font-medium text-gray-900 dark:text-gray-100">
                                {config.label}
                              </span>
                            </div>
                            <span className="text-gray-600 dark:text-gray-400">
                              {count} ({percentage}%)
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className={cn("h-full rounded-full", config.bg)}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Top Competencies */}
            <Card className="shadow-xl">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="w-5 h-5 text-purple-600" />
                  Top 5 Compétences
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {topCompetencies.map(([comp, count], index) => {
                    const maxCount = topCompetencies[0]?.[1] || 1;
                    const percentage = Math.round((count / maxCount) * 100);

                    return (
                      <div key={comp} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-900 dark:text-gray-100 truncate">
                            {index + 1}. {comp}
                          </span>
                          <span className="text-gray-600 dark:text-gray-400">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-600"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Add Entry Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ajouter une entrée</DialogTitle>
            <DialogDescription>
              Documentez votre activité et les compétences mobilisées
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={INTERNSHIP.startDate}
                  max={INTERNSHIP.endDate}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="type">Type d'acte *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value as ActType })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="observation">Observation</SelectItem>
                    <SelectItem value="participation">Participation</SelectItem>
                    <SelectItem value="supervised">Réalisation supervisée</SelectItem>
                    <SelectItem value="autonomous">Réalisation autonome</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description de l'activité *</Label>
              <Textarea
                id="description"
                placeholder="Décrivez en détail l'activité réalisée, le contexte, les difficultés rencontrées..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Compétences mobilisées</Label>
              <div className="flex flex-wrap gap-2 mt-2 mb-2">
                {formData.competencies.map((comp) => (
                  <Badge
                    key={comp}
                    className="bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300"
                  >
                    {comp}
                    <button
                      onClick={() => removeCompetency(comp)}
                      className="ml-1 hover:text-indigo-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="relative">
                <Input
                  placeholder="Rechercher et ajouter une compétence..."
                  value={competencyInput}
                  onChange={(e) => setCompetencyInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && competencyInput) {
                      e.preventDefault();
                      addCompetency(competencyInput);
                    }
                  }}
                />
                {competencyInput && filteredCompetencies.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filteredCompetencies.map((comp) => (
                      <button
                        key={comp}
                        onClick={() => addCompetency(comp)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                      >
                        {comp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="supervisor">Superviseur présent *</Label>
                <Input
                  id="supervisor"
                  placeholder="Ex: Dr. Paul Kamga"
                  value={formData.supervisor}
                  onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="patientCount">Nombre de patients</Label>
                <Input
                  id="patientCount"
                  type="number"
                  min="1"
                  placeholder="Ex: 1"
                  value={formData.patientCount}
                  onChange={(e) => setFormData({ ...formData, patientCount: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                resetForm();
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleAddEntry}>Ajouter l'entrée</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Entry Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier l'entrée</DialogTitle>
            <DialogDescription>Mettez à jour les informations de cette entrée</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-date">Date *</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  min={INTERNSHIP.startDate}
                  max={INTERNSHIP.endDate}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-type">Type d'acte *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value as ActType })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="observation">Observation</SelectItem>
                    <SelectItem value="participation">Participation</SelectItem>
                    <SelectItem value="supervised">Réalisation supervisée</SelectItem>
                    <SelectItem value="autonomous">Réalisation autonome</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="edit-description">Description de l'activité *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Compétences mobilisées</Label>
              <div className="flex flex-wrap gap-2 mt-2 mb-2">
                {formData.competencies.map((comp) => (
                  <Badge
                    key={comp}
                    className="bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300"
                  >
                    {comp}
                    <button
                      onClick={() => removeCompetency(comp)}
                      className="ml-1 hover:text-indigo-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="relative">
                <Input
                  placeholder="Rechercher et ajouter une compétence..."
                  value={competencyInput}
                  onChange={(e) => setCompetencyInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && competencyInput) {
                      e.preventDefault();
                      addCompetency(competencyInput);
                    }
                  }}
                />
                {competencyInput && filteredCompetencies.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filteredCompetencies.map((comp) => (
                      <button
                        key={comp}
                        onClick={() => addCompetency(comp)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                      >
                        {comp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-supervisor">Superviseur présent *</Label>
                <Input
                  id="edit-supervisor"
                  value={formData.supervisor}
                  onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-patientCount">Nombre de patients</Label>
                <Input
                  id="edit-patientCount"
                  type="number"
                  min="1"
                  value={formData.patientCount}
                  onChange={(e) => setFormData({ ...formData, patientCount: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingEntry(null);
                resetForm();
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleEditEntry}>Enregistrer les modifications</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer cette entrée ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteEntry}>
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================================
// COMPOSANT: ENTRY CARD
// ============================================================================

interface EntryCardProps {
  entry: Entry;
  onEdit: () => void;
  onDelete: () => void;
}

function EntryCard({ entry, onEdit, onDelete }: EntryCardProps) {
  const config = getActTypeConfig(entry.type);
  const Icon = config.icon;

  return (
    <Card className="shadow-md hover:shadow-lg transition-all">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", config.bg)}>
            <Icon className={cn("w-5 h-5", config.color)} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="outline" className="text-xs">
                    {formatShortDate(entry.date)}
                  </Badge>
                  <Badge className={config.badge}>{config.label}</Badge>
                </div>
                <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed">
                  {entry.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2 mb-2">
              {entry.competencies.map((comp) => (
                <Badge
                  key={comp}
                  variant="outline"
                  className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300"
                >
                  {comp}
                </Badge>
              ))}
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Superviseur: {entry.supervisor}
                {entry.patientCount && ` • ${entry.patientCount} patient(s)`}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={onEdit}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={onDelete}>
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}