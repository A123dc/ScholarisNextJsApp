"use client";

import React, { useState, useEffect, useCallback } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Settings,
  Plus,
  Edit,
  Copy,
  Trash2,
  MoreHorizontal,
  FileText,
  Star,
  Hash,
  MessageSquare,
  CheckSquare,
  Type,
  Eye,
  Save,
  X,
  AlertCircle,
  BookOpen,
  Calendar,
  Target,
  Award,
  Zap,
  Users,
  ClipboardList,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showToast } from "@/components/ui/showToast";
import { cn } from "@/lib/utils";
import { InternshipFormsTabContent } from "@/components/features/internship-configuration/InternshipFormsTabContent";
import PageHeader from "@/layout/PageHeader";
import { StatCard } from "@/components/cards/StatCard";
import { DialogCreateInternshipForm } from "@/components/features/internship-configuration/modal/DialogCreateInternshipForm";
import { getInternshipFormList } from "@/actions/internshipAction";
import { IGetFeedbackForm, IAddQuestionsToForm } from "@/types/feedbackTypes";
import { createFeedbackForm } from "@/actions/feedbackAction";

// ============================================================================
// TYPES
// ============================================================================

interface InternshipType {
  id: string;
  name: string;
  levels: string[];
  duration: number;
  objectives: string;
  skills: string[];
  associatedCourse: string;
}

interface FormComponent {
  id: string;
  type: "star_rating" | "numeric_scale" | "open_question" | "multiple_choice" | "section";
  label: string;
  required: boolean;
  weight?: number;
  options?: string[];
  minValue?: number;
  maxValue?: number;
}

interface EvaluationForm {
  id: string;
  name: string;
  description?: string;
  internshipTypeId: string;
  internshipTypeName: string;
  isDefault?: boolean;
  components: FormComponent[];
  createdAt: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const INTERNSHIP_TYPES: InternshipType[] = [
  {
    id: "1",
    name: "Stage de Cardiologie",
    levels: ["Année 3", "Année 4"],
    duration: 8,
    objectives:
      "Acquérir les compétences fondamentales en cardiologie clinique et interventionnelle. Développer une expertise dans le diagnostic et la prise en charge des pathologies cardiovasculaires.",
    skills: [
      "Diagnostic cardiovasculaire",
      "Interprétation ECG",
      "Échographie cardiaque",
      "Cathétérisme",
      "Réanimation cardiaque",
    ],
    associatedCourse: "UE-CARD-301",
  },
  {
    id: "2",
    name: "Stage de Pédiatrie",
    levels: ["Année 2", "Année 3"],
    duration: 6,
    objectives:
      "Développer les compétences en soins pédiatriques généraux et spécialisés. Maîtriser les spécificités de la prise en charge de l'enfant.",
    skills: [
      "Examen clinique pédiatrique",
      "Vaccination",
      "Prise en charge néonatale",
      "Communication enfant/parent",
    ],
    associatedCourse: "UE-PED-201",
  },
  {
    id: "3",
    name: "Stage de Chirurgie Générale",
    levels: ["Année 3", "Année 4"],
    duration: 10,
    objectives:
      "Maîtriser les techniques chirurgicales de base et développer les compétences en assistance opératoire.",
    skills: [
      "Techniques de suture",
      "Asepsie chirurgicale",
      "Assistance opératoire",
      "Gestion post-opératoire",
    ],
    associatedCourse: "UE-CHIR-301",
  },
];

const LEVELS = ["Année 1", "Année 2", "Année 3", "Année 4"];
const COURSES = [
  { id: "UE-CARD-301", name: "Cardiologie Clinique" },
  { id: "UE-PED-201", name: "Pédiatrie Générale" },
  { id: "UE-CHIR-301", name: "Chirurgie Générale" },
  { id: "UE-MED-201", name: "Médecine Interne" },
  { id: "UE-GYNE-301", name: "Gynécologie-Obstétrique" },
  { id: "UE-URG-201", name: "Médecine d'Urgence" },
];

const COMPONENT_TYPES = [
  {
    type: "star_rating" as const,
    label: "Notation étoiles",
    icon: Star,
    description: "Échelle de 1 à 5 étoiles",
    color: "from-amber-500 to-orange-600",
  },
  {
    type: "numeric_scale" as const,
    label: "Échelle numérique",
    icon: Hash,
    description: "Notation sur 10 ou 20",
    color: "from-blue-500 to-indigo-600",
  },
  {
    type: "open_question" as const,
    label: "Question ouverte",
    icon: MessageSquare,
    description: "Champ de texte libre",
    color: "from-green-500 to-emerald-600",
  },
  {
    type: "multiple_choice" as const,
    label: "Choix multiple",
    icon: CheckSquare,
    description: "Cases à cocher",
    color: "from-purple-500 to-pink-600",
  },
  {
    type: "section" as const,
    label: "Section / Titre",
    icon: Type,
    description: "Séparateur de sections",
    color: "from-gray-500 to-gray-700",
  },
];

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function InternshipConfiguration() {
  // États Tab 1
  const [internshipTypes, setInternshipTypes] =
    useState<InternshipType[]>(INTERNSHIP_TYPES);
  const [typeDialog, setTypeDialog] = useState(false);
  const [editingType, setEditingType] = useState<InternshipType | null>(null);
  const [deleteTypeDialog, setDeleteTypeDialog] = useState(false);
  const [typeToDelete, setTypeToDelete] = useState<InternshipType | null>(null);

  // États Tab 2
  const [evaluationForms, setEvaluationForms] =
    useState<EvaluationForm[]>([]);
  const [formsLoading, setFormsLoading] = useState(true);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<EvaluationForm | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [previewForm, setPreviewForm] = useState<EvaluationForm | null>(null);
  const [deleteFormDialog, setDeleteFormDialog] = useState(false);
  const [formToDelete, setFormToDelete] = useState<EvaluationForm | null>(null);

  // États formulaire type
  const [typeForm, setTypeForm] = useState({
    name: "",
    levels: [] as string[],
    duration: 6,
    objectives: "",
    skills: [] as string[],
    associatedCourse: "",
  });
  const [skillInput, setSkillInput] = useState("");


  // Stats
  const stats = {
    totalTypes: internshipTypes.length,
    totalForms: evaluationForms.length,
    avgDuration: Math.round(
      internshipTypes.reduce((acc, t) => acc + t.duration, 0) /
        internshipTypes.length || 0
    ),
    totalLevels: new Set(internshipTypes.flatMap((t) => t.levels)).size,
  };

  // ============================================================================
  // LOAD FORMS FROM API
  // ============================================================================

  const loadEvaluationForms = useCallback(async () => {
    setFormsLoading(true);
    try {
      const result = await getInternshipFormList({
        search_term: "",
        offset: 0,
        limit: 100,
        target_level_codes: "INTERNSHIP,INTERNSHIPS",
        include_total: true,
      });

      if (result.code === "success" && result.data) {
        // Map API response to EvaluationForm format
        // Handle both possible response structures: body.forms or direct array
        const apiForms: IGetFeedbackForm[] = 
          result.data.body?.forms || 
          result.data.body || 
          result.data?.forms || 
          [];
        
        // Filter for internship forms and map to EvaluationForm
        const mappedForms: EvaluationForm[] = apiForms
          .filter((form) => 
            form.target_level_code === "INTERNSHIP" || 
            form.target_level_code === "INTERNSHIPS"
          )
          .map((form) => ({
            id: form.form_code,
            name: form.title,
            description: form.description || "",
            internshipTypeId: "", // No longer used
            internshipTypeName: "", // No longer used
            isDefault: form.is_default || false,
            components: [], // Questions will be loaded separately if needed
            createdAt: form.created_at,
          }));

        setEvaluationForms(mappedForms);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de charger les formulaires",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error loading evaluation forms:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur est survenue lors du chargement des formulaires",
        position: "top-center",
      });
    } finally {
      setFormsLoading(false);
    }
  }, []);

  // Load forms on mount
  useEffect(() => {
    loadEvaluationForms();
  }, [loadEvaluationForms]);

  // ============================================================================
  // HANDLERS TAB 1
  // ============================================================================

  const handleOpenTypeDialog = (type?: InternshipType) => {
    if (type) {
      setEditingType(type);
      setTypeForm({
        name: type.name,
        levels: type.levels,
        duration: type.duration,
        objectives: type.objectives,
        skills: type.skills,
        associatedCourse: type.associatedCourse,
      });
    } else {
      setEditingType(null);
      setTypeForm({
        name: "",
        levels: [],
        duration: 6,
        objectives: "",
        skills: [],
        associatedCourse: "",
      });
    }
    setTypeDialog(true);
  };

  const handleSaveType = () => {
    if (!typeForm.name || typeForm.levels.length === 0) {
      showToast({
        variant: "error",
        message: "Champs manquants",
        description: "Veuillez remplir tous les champs obligatoires",
        position: "top-center",
      });
      return;
    }

    if (editingType) {
      setInternshipTypes((prev) =>
        prev.map((t) =>
          t.id === editingType.id ? { ...t, ...typeForm } : t
        )
      );
      showToast({
        variant: "success-solid",
        message: "Type modifié",
        description: `${typeForm.name} a été mis à jour avec succès`,
        position: "top-center",
      });
    } else {
      const newType: InternshipType = {
        id: String(Date.now()),
        ...typeForm,
      };
      setInternshipTypes([...internshipTypes, newType]);
      showToast({
        variant: "success-solid",
        message: "Type créé",
        description: `${typeForm.name} a été créé avec succès`,
        position: "top-center",
      });
    }

    setTypeDialog(false);
    setEditingType(null);
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setTypeForm({
        ...typeForm,
        skills: [...typeForm.skills, skillInput.trim()],
      });
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setTypeForm({
      ...typeForm,
      skills: typeForm.skills.filter((s) => s !== skill),
    });
  };

  const handleDuplicateType = (type: InternshipType) => {
    const duplicate: InternshipType = {
      ...type,
      id: String(Date.now()),
      name: `${type.name} (Copie)`,
    };
    setInternshipTypes([...internshipTypes, duplicate]);
    showToast({
      variant: "success",
      message: "Type dupliqué",
      description: `${type.name} a été dupliqué avec succès`,
      position: "top-center",
    });
  };

  const handleDeleteType = () => {
    if (!typeToDelete) return;
    setInternshipTypes((prev) => prev.filter((t) => t.id !== typeToDelete.id));
    showToast({
      variant: "error",
      message: "Type supprimé",
      description: `${typeToDelete.name} a été supprimé`,
      position: "top-center",
    });
    setDeleteTypeDialog(false);
    setTypeToDelete(null);
  };

  // ============================================================================
  // HANDLERS TAB 2
  // ============================================================================

  const handleOpenFormBuilder = (form?: EvaluationForm) => {
    setEditingForm(form || null);
    setFormDialogOpen(true);
  };


  const handleSaveForm = async (
    name: string,
    description: string,
    isDefault: boolean,
    components: FormComponent[]
  ): Promise<boolean> => {
    if (editingForm) {
      // TODO: Implémenter la mise à jour du formulaire
      setEvaluationForms((prev) =>
        prev.map((f) =>
          f.id === editingForm.id
            ? {
                ...f,
                name,
                description,
                internshipTypeId: f.internshipTypeId, // Keep existing value
                internshipTypeName: f.internshipTypeName, // Keep existing value
                isDefault,
                components,
              }
            : f
        )
      );
      showToast({
        variant: "success-solid",
        message: "Formulaire modifié",
        description: `${name} a été mis à jour avec succès`,
        position: "top-center",
      });
      return true;
    } else {
      // Transform FormComponent[] to IAddQuestionsToForm[]
      const questions: IAddQuestionsToForm[] = components
        .filter((c) => c.type !== "section") // Skip section components
        .map((component, index) => {
          const baseQuestion = {
            question_text: component.label,
            display_order: index + 1,
          };

          // Map component types to feedback question types
          switch (component.type) {
            case "star_rating":
              return {
                ...baseQuestion,
                question_type: "SCALE_1_5" as const,
                options_json: JSON.stringify({ min: 1, max: 5 }),
              };
            case "numeric_scale":
              return {
                ...baseQuestion,
                question_type: "SCALE_1_5" as const,
                options_json: JSON.stringify({
                  min: component.minValue || 0,
                  max: component.maxValue || 20,
                }),
              };
            case "open_question":
              return {
                ...baseQuestion,
                question_type: "TEXT" as const,
              };
            case "multiple_choice":
              return {
                ...baseQuestion,
                question_type: "MULTIPLE_CHOICE" as const,
                options_json: JSON.stringify({
                  options: component.options || [],
                }),
              };
            default:
              return {
                ...baseQuestion,
                question_type: "TEXT" as const,
              };
          }
        });

      // Call createFeedbackForm action with INTERNSHIPS as target_level_code
      const result = await createFeedbackForm({
        title: name,
        description: description || `Formulaire d'évaluation`,
        target_level_code: "INTERNSHIPS",
        is_default: isDefault,
        questions,
      });

      if (result.code === "success") {
        // Reload forms from API to get the latest data
        await loadEvaluationForms();
        showToast({
          variant: "success-solid",
          message: "Formulaire créé",
          description: `${name} a été créé avec succès`,
          position: "top-center",
        });
        return true;
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Une erreur est survenue lors de la création du formulaire",
          position: "top-center",
        });
        return false;
      }
    }
  };

  const handlePreviewForm = (form: EvaluationForm) => {
    setPreviewForm(form);
    setPreviewDialog(true);
  };

  const handleDeleteForm = (form: EvaluationForm) => {
    setFormToDelete(form);
    setDeleteFormDialog(true);
  };

  const handleConfirmDeleteForm = async () => {
    if (!formToDelete) return;
    // TODO: Call API to delete form
    setEvaluationForms((prev) => prev.filter((f) => f.id !== formToDelete.id));
    showToast({
      variant: "error",
      message: "Formulaire supprimé",
      description: `${formToDelete.name} a été supprimé`,
      position: "top-center",
    });
    setDeleteFormDialog(false);
    setFormToDelete(null);
    // Reload forms to ensure consistency
    await loadEvaluationForms();
  };

  const handleDuplicateForm = (form: EvaluationForm) => {
    const duplicate: EvaluationForm = {
      ...form,
      id: String(Date.now()),
      name: `${form.name} (Copie)`,
      createdAt: new Date().toISOString(),
    };
    setEvaluationForms([...evaluationForms, duplicate]);
    showToast({
      variant: "success",
      message: "Formulaire dupliqué",
      description: `${form.name} a été dupliqué avec succès`,
      position: "top-center",
    });
  };

  // ============================================================================
  // COLONNES TABLEAU
  // ============================================================================

  const typeColumns: TableColumn<InternshipType>[] = [
    {
      key: "name",
      label: "Nom du Stage",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {value}
          </span>
        </div>
      ),
    },
    {
      key: "levels",
      label: "Niveaux",
      priority: "high",
      render: (_, row) => (
        <div className="flex flex-wrap gap-1">
          {row.levels.map((level) => (
            <Badge
              key={level}
              className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 font-medium"
            >
              {level}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "duration",
      label: "Durée",
      priority: "medium",
      render: (value) => (
        <div className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <Calendar className="w-4 h-4 text-indigo-500" />
          <span className="font-semibold">{value}</span>
          <span className="text-sm text-gray-500">
            semaine{value > 1 ? "s" : ""}
          </span>
        </div>
      ),
    },
    {
      key: "skills",
      label: "Compétences",
      priority: "low",
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-purple-500" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {row.skills.length} compétence{row.skills.length > 1 ? "s" : ""}
          </span>
        </div>
      ),
    },
    {
      key: "associatedCourse",
      label: "UE associée",
      priority: "medium",
      render: (value) => (
        <Badge className="bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 font-medium">
          <Award className="w-3 h-3 mr-1" />
          {value}
        </Badge>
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
              <DropdownMenuItem onClick={() => handleOpenTypeDialog(row)}>
                <Edit className="mr-2 h-4 w-4" />
                Éditer
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDuplicateType(row)}>
                <Copy className="mr-2 h-4 w-4" />
                Dupliquer
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setTypeToDelete(row);
                  setDeleteTypeDialog(true);
                }}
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

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <PageHeader
        title="Configuration des Stages"
        description="Gestion avancée des types de stages et formulaires d&apos;évaluation"
        Icon={Settings}
      />
      
      <div className="p-2 md:p-4 gap-0">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
          <StatCard
            title="Types de Stages"
            value={stats.totalTypes}
            icon={BookOpen}
            variant="info"
            compact
          />
          <StatCard
            title="Formulaires"
            value={stats.totalForms}
            icon={ClipboardList}
            variant="purple"
            compact
          />
          <StatCard
            title="Durée Moyenne"
            value={`${stats.avgDuration} sem.`}
            icon={Calendar}
            variant="info"
            compact
          />
          <StatCard
            title="Niveaux Couverts"
            value={stats.totalLevels}
            icon={Users}
            variant="success"
            compact
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="types" className="w-full gap-3">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1 shadow-sm h-auto w-full grid grid-cols-2 gap-1">
            <TabsTrigger value="types" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
              Types de Stages
              <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">
                {stats.totalTypes}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="forms" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4" />
              Fiches d&apos;Évaluation
              <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">
                {stats.totalForms}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Types de Stages */}
          <TabsContent value="types" className="space-y-3">
            <div className="flex justify-end">
              <Button
                onClick={() => handleOpenTypeDialog()}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-5 h-5 mr-2" />
                Nouveau type de stage
              </Button>
            </div>

            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                  Types de Stages Configurés
                </CardTitle>
                <CardDescription className="text-base">
                  {internshipTypes.length} type(s) de stage disponible(s) pour
                  l&apos;affectation
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={typeColumns}
                  data={internshipTypes}
                  searchKey={["name", "objectives"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Fiches d'Évaluation */}
          <TabsContent value="forms">
            <InternshipFormsTabContent
              forms={evaluationForms}
              onEdit={handleOpenFormBuilder}
              onDuplicate={handleDuplicateForm}
              onDelete={handleDeleteForm}
              onCreateNew={() => handleOpenFormBuilder()}
              onPreview={handlePreviewForm}
              loading={formsLoading}
            />
          </TabsContent>
        </Tabs>

        {/* MODALES - Suite dans le prochain message car limite atteinte */}
        {/* Modal: Type de Stage */}
        <Dialog open={typeDialog} onOpenChange={setTypeDialog}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-2xl">
                {editingType ? (
                  <>
                    <Edit className="w-7 h-7 text-blue-600" />
                    Modifier le Type de Stage
                  </>
                ) : (
                  <>
                    <Plus className="w-7 h-7 text-blue-600" />
                    Nouveau Type de Stage
                  </>
                )}
              </DialogTitle>
              <DialogDescription className="text-base">
                Configurez les paramètres du type de stage
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/20">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <Label htmlFor="typeName" className="text-base font-semibold">
                      Nom du type de stage *
                    </Label>
                    <Input
                      id="typeName"
                      placeholder="Ex: Stage de Cardiologie Clinique"
                      value={typeForm.name}
                      onChange={(e) =>
                        setTypeForm({ ...typeForm, name: e.target.value })
                      }
                      className="h-12 text-base"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      Niveaux concernés *
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {LEVELS.map((level) => (
                        <div
                          key={level}
                          className={cn(
                            "flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-all",
                            typeForm.levels.includes(level)
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                              : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                          )}
                          onClick={() => {
                            if (typeForm.levels.includes(level)) {
                              setTypeForm({
                                ...typeForm,
                                levels: typeForm.levels.filter((l) => l !== level),
                              });
                            } else {
                              setTypeForm({
                                ...typeForm,
                                levels: [...typeForm.levels, level],
                              });
                            }
                          }}
                        >
                          <input
                            type="checkbox"
                            id={level}
                            checked={typeForm.levels.includes(level)}
                            onChange={() => {}}
                            className="w-5 h-5 rounded"
                          />
                          <label
                            htmlFor={level}
                            className="text-sm font-medium cursor-pointer flex-1"
                          >
                            {level}
                          </label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-indigo-600" />
                      Durée & UE
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-sm font-semibold">
                        Durée standard (semaines) *
                      </Label>
                      <Input
                        id="duration"
                        type="number"
                        min="1"
                        max="52"
                        value={typeForm.duration}
                        onChange={(e) =>
                          setTypeForm({
                            ...typeForm,
                            duration: parseInt(e.target.value) || 6,
                          })
                        }
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="course" className="text-sm font-semibold">
                        UE associée
                      </Label>
                      <Select
                        value={typeForm.associatedCourse}
                        onValueChange={(value) =>
                          setTypeForm({ ...typeForm, associatedCourse: value })
                        }
                      >
                        <SelectTrigger id="course" className="h-11">
                          <SelectValue placeholder="Sélectionnez une UE" />
                        </SelectTrigger>
                        <SelectContent>
                          {COURSES.map((course) => (
                            <SelectItem key={course.id} value={course.id}>
                              <div className="flex flex-col">
                                <span className="font-medium">{course.id}</span>
                                <span className="text-xs text-gray-500">
                                  {course.name}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Target className="w-5 h-5 text-purple-600" />
                    Objectifs pédagogiques
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    id="objectives"
                    placeholder="Décrivez les objectifs d'apprentissage de ce stage..."
                    value={typeForm.objectives}
                    onChange={(e) =>
                      setTypeForm({ ...typeForm, objectives: e.target.value })
                    }
                    rows={5}
                    className="resize-none"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-600" />
                    Compétences visées
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Ajouter une compétence..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      className="h-10"
                    />
                    <Button
                      type="button"
                      onClick={handleAddSkill}
                      disabled={!skillInput.trim()}
                      className="bg-amber-600 hover:bg-amber-700"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {typeForm.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {typeForm.skills.map((skill) => (
                        <Badge
                          key={skill}
                          className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 px-3 py-1.5 text-sm font-medium"
                        >
                          {skill}
                          <button
                            onClick={() => handleRemoveSkill(skill)}
                            className="ml-2 hover:text-amber-900"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Separator />

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setTypeDialog(false)}
                className="w-full sm:w-auto"
                size="lg"
              >
                Annuler
              </Button>
              <Button
                onClick={handleSaveType}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 w-full sm:w-auto"
                size="lg"
              >
                <Save className="w-5 h-5 mr-2" />
                Enregistrer le type
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal: Supprimer Type */}
        <Dialog open={deleteTypeDialog} onOpenChange={setDeleteTypeDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <AlertCircle className="w-6 h-6 text-red-600" />
                Supprimer le Type de Stage
              </DialogTitle>
            </DialogHeader>
            <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
              <AlertDescription className="text-red-800 dark:text-red-200">
                <p className="font-semibold mb-2">Action irréversible</p>
                Le type{" "}
                <span className="font-bold">{typeToDelete?.name}</span> sera
                définitivement supprimé. Cette action ne peut pas être annulée.
              </AlertDescription>
            </Alert>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteTypeDialog(false)}
                size="lg"
              >
                Annuler
              </Button>
              <Button
                onClick={handleDeleteType}
                className="bg-red-600 hover:bg-red-700"
                size="lg"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer définitivement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog: Create/Edit Internship Form */}
        <DialogCreateInternshipForm
          open={formDialogOpen}
          onOpenChange={(open) => {
            setFormDialogOpen(open);
            if (!open) {
              setEditingForm(null);
            }
          }}
          onSave={handleSaveForm}
          editingForm={editingForm}
        />

        {/* Modal: Preview Form */}
        <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <Eye className="w-7 h-7 text-purple-600" />
                Aperçu du Formulaire
              </DialogTitle>
              <DialogDescription className="text-base">
                {previewForm?.name} - {previewForm?.internshipTypeName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {previewForm?.components.map((component) => {
                const componentType = COMPONENT_TYPES.find(
                  (t) => t.type === component.type
                );
                const Icon = componentType?.icon || FileText;

                if (component.type === "section") {
                  return (
                    <div key={component.id} className="pt-6 border-t-2 border-gray-300 dark:border-gray-600">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <Type className="w-6 h-6 text-gray-600" />
                        {component.label}
                      </h3>
                    </div>
                  );
                }

                return (
                  <div key={component.id} className="space-y-3 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <Label className="flex items-center gap-2 text-base">
                      <div className={cn(
                        "w-6 h-6 rounded bg-gradient-to-br flex items-center justify-center",
                        componentType?.color
                      )}>
                        <Icon className="w-3 h-3 text-white" />
                      </div>
                      {component.label}
                      {component.required && (
                        <Badge className="bg-red-100 text-red-700 text-xs ml-2">
                          Obligatoire
                        </Badge>
                      )}
                      {component.weight && (
                        <Badge className="bg-amber-100 text-amber-700 text-xs">
                          {component.weight}%
                        </Badge>
                      )}
                    </Label>

                    {component.type === "star_rating" && (
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-8 h-8 text-gray-300 dark:text-gray-600 cursor-pointer hover:text-amber-400 transition-colors"
                          />
                        ))}
                      </div>
                    )}

                    {component.type === "numeric_scale" && (
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          placeholder={`${component.minValue} - ${component.maxValue}`}
                          disabled
                          className="h-11"
                        />
                        <span className="text-sm text-gray-500">
                          /{component.maxValue}
                        </span>
                      </div>
                    )}

                    {component.type === "open_question" && (
                      <Textarea
                        placeholder="Votre réponse..."
                        disabled
                        rows={4}
                        className="resize-none"
                      />
                    )}

                    {component.type === "multiple_choice" && (
                      <div className="space-y-2">
                        {component.options?.map((option, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-3 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          >
                            <input
                              type="checkbox"
                              disabled
                              className="w-5 h-5 rounded"
                            />
                            <span className="text-sm">{option}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <DialogFooter>
              <Button onClick={() => setPreviewDialog(false)} size="lg">
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal: Supprimer Form */}
        <Dialog open={deleteFormDialog} onOpenChange={setDeleteFormDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <AlertCircle className="w-6 h-6 text-red-600" />
                Supprimer le Formulaire
              </DialogTitle>
            </DialogHeader>
            <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
              <AlertDescription className="text-red-800 dark:text-red-200">
                <p className="font-semibold mb-2">Action irréversible</p>
                Le formulaire{" "}
                <span className="font-bold">{formToDelete?.name}</span> sera
                définitivement supprimé. Cette action ne peut pas être annulée.
              </AlertDescription>
            </Alert>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteFormDialog(false)}
                size="lg"
              >
                Annuler
              </Button>
              <Button
                onClick={handleConfirmDeleteForm}
                className="bg-red-600 hover:bg-red-700"
                size="lg"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer définitivement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}