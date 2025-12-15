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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Settings,
  Plus,
  Edit,
  Copy,
  Trash2,
  MoreHorizontal,
  FileText,
  GripVertical,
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
  Sparkles,
  Zap,
  TrendingUp,
  Users,
  Building2,
  ClipboardList,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showToast } from "@/components/ui/showToast";
import { cn } from "@/lib/utils";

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
  internshipTypeId: string;
  internshipTypeName: string;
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

const EVALUATION_FORMS: EvaluationForm[] = [
  {
    id: "1",
    name: "Évaluation Standard Cardiologie",
    internshipTypeId: "1",
    internshipTypeName: "Stage de Cardiologie",
    components: [
      {
        id: "c1",
        type: "section",
        label: "Compétences Techniques",
        required: false,
      },
      {
        id: "c2",
        type: "star_rating",
        label: "Maîtrise des techniques d'auscultation cardiaque",
        required: true,
        weight: 20,
      },
      {
        id: "c3",
        type: "star_rating",
        label: "Interprétation des électrocardiogrammes (ECG)",
        required: true,
        weight: 20,
      },
      {
        id: "c4",
        type: "star_rating",
        label: "Réalisation d'échographies cardiaques",
        required: true,
        weight: 15,
      },
      {
        id: "c5",
        type: "section",
        label: "Compétences Relationnelles et Professionnelles",
        required: false,
      },
      {
        id: "c6",
        type: "star_rating",
        label: "Communication avec les patients et leurs familles",
        required: true,
        weight: 15,
      },
      {
        id: "c7",
        type: "star_rating",
        label: "Travail en équipe pluridisciplinaire",
        required: true,
        weight: 15,
      },
      {
        id: "c8",
        type: "star_rating",
        label: "Ponctualité et assiduité",
        required: true,
        weight: 15,
      },
      {
        id: "c9",
        type: "section",
        label: "Évaluation Globale",
        required: false,
      },
      {
        id: "c10",
        type: "open_question",
        label: "Points forts de l'étudiant",
        required: true,
      },
      {
        id: "c11",
        type: "open_question",
        label: "Axes d'amélioration suggérés",
        required: false,
      },
      {
        id: "c12",
        type: "open_question",
        label: "Commentaires généraux et recommandations",
        required: true,
      },
    ],
    createdAt: "2025-01-10T10:00:00",
  },
  {
    id: "2",
    name: "Grille d'Évaluation Pédiatrie",
    internshipTypeId: "2",
    internshipTypeName: "Stage de Pédiatrie",
    components: [
      {
        id: "c1",
        type: "section",
        label: "Compétences Cliniques",
        required: false,
      },
      {
        id: "c2",
        type: "numeric_scale",
        label: "Examen clinique de l'enfant",
        required: true,
        weight: 25,
        minValue: 0,
        maxValue: 20,
      },
      {
        id: "c3",
        type: "numeric_scale",
        label: "Gestion des situations d'urgence pédiatrique",
        required: true,
        weight: 25,
        minValue: 0,
        maxValue: 20,
      },
      {
        id: "c4",
        type: "section",
        label: "Qualités Professionnelles",
        required: false,
      },
      {
        id: "c5",
        type: "star_rating",
        label: "Relation avec les enfants",
        required: true,
        weight: 20,
      },
      {
        id: "c6",
        type: "star_rating",
        label: "Communication avec les parents",
        required: true,
        weight: 20,
      },
      {
        id: "c7",
        type: "open_question",
        label: "Appréciation globale",
        required: true,
      },
    ],
    createdAt: "2025-01-15T14:30:00",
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
    useState<EvaluationForm[]>(EVALUATION_FORMS);
  const [formBuilder, setFormBuilder] = useState(false);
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

  // États form builder
  const [formName, setFormName] = useState("");
  const [selectedInternshipType, setSelectedInternshipType] = useState("");
  const [formComponents, setFormComponents] = useState<FormComponent[]>([]);
  const [componentDialog, setComponentDialog] = useState(false);
  const [editingComponent, setEditingComponent] = useState<FormComponent | null>(
    null
  );
  const [componentForm, setComponentForm] = useState({
    type: "star_rating" as FormComponent["type"],
    label: "",
    required: false,
    weight: 10,
    options: [""],
    minValue: 1,
    maxValue: 5,
  });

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
    if (form) {
      setEditingForm(form);
      setFormName(form.name);
      setSelectedInternshipType(form.internshipTypeId);
      setFormComponents(form.components);
    } else {
      setEditingForm(null);
      setFormName("");
      setSelectedInternshipType("");
      setFormComponents([]);
    }
    setFormBuilder(true);
  };

  const handleAddComponent = (type: FormComponent["type"]) => {
    setComponentForm({
      type,
      label: "",
      required: false,
      weight: 10,
      options: [""],
      minValue: 1,
      maxValue: type === "numeric_scale" ? 10 : 5,
    });
    setEditingComponent(null);
    setComponentDialog(true);
  };

  const handleEditComponent = (component: FormComponent) => {
    setEditingComponent(component);
    setComponentForm({
      type: component.type,
      label: component.label,
      required: component.required,
      weight: component.weight || 10,
      options: component.options || [""],
      minValue: component.minValue || 1,
      maxValue: component.maxValue || 5,
    });
    setComponentDialog(true);
  };

  const handleSaveComponent = () => {
    if (!componentForm.label && componentForm.type !== "section") {
      showToast({
        variant: "error",
        message: "Label manquant",
        description: "Veuillez saisir un libellé pour ce composant",
        position: "top-center",
      });
      return;
    }

    const newComponent: FormComponent = {
      id: editingComponent?.id || `c${Date.now()}`,
      type: componentForm.type,
      label: componentForm.label,
      required: componentForm.required,
      weight: componentForm.weight,
      options:
        componentForm.type === "multiple_choice"
          ? componentForm.options.filter((o) => o.trim())
          : undefined,
      minValue: componentForm.minValue,
      maxValue: componentForm.maxValue,
    };

    if (editingComponent) {
      setFormComponents((prev) =>
        prev.map((c) => (c.id === editingComponent.id ? newComponent : c))
      );
      showToast({
        variant: "success",
        message: "Composant modifié",
        description: "Le composant a été mis à jour",
        position: "top-center",
      });
    } else {
      setFormComponents([...formComponents, newComponent]);
      showToast({
        variant: "success",
        message: "Composant ajouté",
        description: "Le composant a été ajouté au formulaire",
        position: "top-center",
      });
    }

    setComponentDialog(false);
    setEditingComponent(null);
  };

  const handleDeleteComponent = (id: string) => {
    setFormComponents((prev) => prev.filter((c) => c.id !== id));
    showToast({
      variant: "default",
      message: "Composant supprimé",
      description: "Le composant a été retiré du formulaire",
      position: "top-center",
    });
  };

  const handleMoveComponent = (index: number, direction: "up" | "down") => {
    const newComponents = [...formComponents];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newComponents.length) {
      [newComponents[index], newComponents[targetIndex]] = [
        newComponents[targetIndex],
        newComponents[index],
      ];
      setFormComponents(newComponents);
    }
  };

  const handleSaveForm = () => {
    if (!formName || !selectedInternshipType || formComponents.length === 0) {
      showToast({
        variant: "error",
        message: "Formulaire incomplet",
        description: "Veuillez remplir tous les champs obligatoires",
        position: "top-center",
      });
      return;
    }

    const internshipTypeName =
      internshipTypes.find((t) => t.id === selectedInternshipType)?.name || "";

    if (editingForm) {
      setEvaluationForms((prev) =>
        prev.map((f) =>
          f.id === editingForm.id
            ? {
                ...f,
                name: formName,
                internshipTypeId: selectedInternshipType,
                internshipTypeName,
                components: formComponents,
              }
            : f
        )
      );
      showToast({
        variant: "success-solid",
        message: "Formulaire modifié",
        description: `${formName} a été mis à jour avec succès`,
        position: "top-center",
      });
    } else {
      const newForm: EvaluationForm = {
        id: String(Date.now()),
        name: formName,
        internshipTypeId: selectedInternshipType,
        internshipTypeName,
        components: formComponents,
        createdAt: new Date().toISOString(),
      };
      setEvaluationForms([...evaluationForms, newForm]);
      showToast({
        variant: "success-solid",
        message: "Formulaire créé",
        description: `${formName} a été créé avec succès`,
        position: "top-center",
      });
    }

    setFormBuilder(false);
    setEditingForm(null);
  };

  const handlePreviewForm = (form: EvaluationForm) => {
    setPreviewForm(form);
    setPreviewDialog(true);
  };

  const handleDeleteForm = () => {
    if (!formToDelete) return;
    setEvaluationForms((prev) => prev.filter((f) => f.id !== formToDelete.id));
    showToast({
      variant: "error",
      message: "Formulaire supprimé",
      description: `${formToDelete.name} a été supprimé`,
      position: "top-center",
    });
    setDeleteFormDialog(false);
    setFormToDelete(null);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                Configuration des Stages
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Gestion avancée des types de stages et formulaires d'évaluation
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Types de Stages
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalTypes}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <ClipboardList className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Formulaires
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalForms}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500 shadow-md hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Calendar className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Durée Moyenne
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.avgDuration} sem.
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Niveaux Couverts
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalLevels}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="types" className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto">
            <TabsTrigger value="types" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Types de Stages
              <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">
                {stats.totalTypes}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="forms" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Fiches d'Évaluation
              <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">
                {stats.totalForms}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Types de Stages */}
          <TabsContent value="types" className="mt-6 space-y-4">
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
                  l'affectation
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
          <TabsContent value="forms" className="mt-6 space-y-4">
            <div className="flex justify-end">
              <Button
                onClick={() => handleOpenFormBuilder()}
                size="lg"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-5 h-5 mr-2" />
                Nouvelle fiche d'évaluation
              </Button>
            </div>

            {evaluationForms.length === 0 ? (
              <Card className="shadow-lg border-gray-200 dark:border-gray-700">
                <CardContent className="p-16 text-center">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    Aucune fiche d'évaluation
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Commencez par créer votre premier formulaire d'évaluation
                  </p>
                  <Button
                    onClick={() => handleOpenFormBuilder()}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Créer ma première fiche
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {evaluationForms.map((form) => (
                  <Card
                    key={form.id}
                    className="shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all group cursor-pointer"
                    onClick={() => handlePreviewForm(form)}
                  >
                    <CardHeader className="pb-3 border-b border-gray-100 dark:border-gray-800">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-white" />
                            </div>
                            <span className="truncate">{form.name}</span>
                          </CardTitle>
                          <CardDescription className="text-sm">
                            {form.internshipTypeName}
                          </CardDescription>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenFormBuilder(form);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Éditer
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePreviewForm(form);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Aperçu
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicateForm(form);
                              }}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Dupliquer
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setFormToDelete(form);
                                setDeleteFormDialog(true);
                              }}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <ClipboardList className="w-4 h-4 text-purple-500" />
                        <span className="font-medium">
                          {form.components.length} composant{form.components.length > 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {form.components.slice(0, 4).map((component) => {
                          const componentType = COMPONENT_TYPES.find(
                            (t) => t.type === component.type
                          );
                          const Icon = componentType?.icon || FileText;
                          return (
                            <Badge
                              key={component.id}
                              className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border-purple-200 dark:from-purple-900/30 dark:to-pink-900/30 dark:text-purple-300 dark:border-purple-800 font-medium"
                            >
                              <Icon className="w-3 h-3 mr-1" />
                              {component.type === "section"
                                ? "Section"
                                : component.type === "star_rating"
                                ? "Étoiles"
                                : component.type === "numeric_scale"
                                ? "Numérique"
                                : component.type === "open_question"
                                ? "Texte libre"
                                : "Choix"}
                            </Badge>
                          );
                        })}
                        {form.components.length > 4 && (
                          <Badge className="bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 font-medium">
                            +{form.components.length - 4}
                          </Badge>
                        )}
                      </div>

                      <Separator />

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewForm(form);
                          }}
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Aperçu
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenFormBuilder(form);
                          }}
                          className="flex-1"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Éditer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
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

        {/* Modal: Form Builder - Suite dans le prochain message */}

{/* Modal: Form Builder */}
        <Dialog open={formBuilder} onOpenChange={setFormBuilder}>
          <DialogContent className="sm:max-w-7xl max-h-[90vh] p-0">
            <DialogHeader className="p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <FileText className="w-7 h-7 text-purple-600" />
                {editingForm ? "Modifier" : "Créer"} une Fiche d'Évaluation
              </DialogTitle>
              <DialogDescription className="text-base">
                Construisez votre formulaire d'évaluation personnalisé
              </DialogDescription>
            </DialogHeader>

            <div className="px-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="formName" className="font-semibold">
                    Nom du formulaire *
                  </Label>
                  <Input
                    id="formName"
                    placeholder="Ex: Évaluation Standard Cardiologie"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="internshipType" className="font-semibold">
                    Type de stage associé *
                  </Label>
                  <Select
                    value={selectedInternshipType}
                    onValueChange={setSelectedInternshipType}
                  >
                    <SelectTrigger id="internshipType" className="h-11">
                      <SelectValue placeholder="Sélectionnez un type" />
                    </SelectTrigger>
                    <SelectContent>
                      {internshipTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col md:flex-row h-[500px]">
              {/* Palette Gauche */}
              <div className="w-full md:w-64 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-900">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Composants disponibles
                </h3>
                <div className="space-y-2">
                  {COMPONENT_TYPES.map((component) => {
                    const Icon = component.icon;
                    return (
                      <Button
                        key={component.type}
                        variant="outline"
                        className="w-full justify-start text-left h-auto py-3 hover:shadow-md transition-all group"
                        onClick={() => handleAddComponent(component.type)}
                      >
                        <div className={cn(
                          "w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center mr-3 flex-shrink-0 group-hover:scale-110 transition-transform",
                          component.color
                        )}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">
                            {component.label}
                          </div>
                          <div className="text-xs text-gray-500">
                            {component.description}
                          </div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Canvas Central */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-purple-600" />
                    Construction du formulaire
                  </h3>
                  <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                    {formComponents.length} composant{formComponents.length > 1 ? "s" : ""}
                  </Badge>
                </div>

                {formComponents.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 flex items-center justify-center mx-auto mb-4">
                      <FileText className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 font-medium">
                      Ajoutez des composants depuis la palette
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
                      Cliquez sur un type de composant pour commencer
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formComponents.map((component, index) => {
                      const componentType = COMPONENT_TYPES.find(
                        (t) => t.type === component.type
                      );
                      const Icon = componentType?.icon || FileText;
                      const isSection = component.type === "section";

                      return (
                        <div
                          key={component.id}
                          className={cn(
                            "flex items-center gap-3 p-4 rounded-xl border-2 transition-all group hover:shadow-md",
                            isSection
                              ? "bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-300 dark:border-gray-600"
                              : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                          )}
                        >
                          <div className="flex flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveComponent(index, "up")}
                              disabled={index === 0}
                            >
                              <ChevronUp className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveComponent(index, "down")}
                              disabled={index === formComponents.length - 1}
                            >
                              <ChevronDown className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className={cn(
                            "w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center flex-shrink-0",
                            componentType?.color || "from-gray-500 to-gray-700"
                          )}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className={cn(
                              "font-semibold truncate",
                              isSection ? "text-base" : "text-sm"
                            )}>
                              {component.label || "Sans titre"}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              {component.required && (
                                <Badge className="bg-red-100 text-red-700 text-xs">
                                  Obligatoire
                                </Badge>
                              )}
                              {component.weight && (
                                <Badge className="bg-amber-100 text-amber-700 text-xs">
                                  {component.weight}%
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditComponent(component)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteComponent(component.id)}
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <DialogFooter className="p-6 pt-4 gap-2">
              <Button
                variant="outline"
                onClick={() => setFormBuilder(false)}
                className="w-full sm:w-auto"
                size="lg"
              >
                Annuler
              </Button>
              <Button
                onClick={handleSaveForm}
                disabled={
                  !formName || !selectedInternshipType || formComponents.length === 0
                }
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 w-full sm:w-auto"
                size="lg"
              >
                <Save className="w-5 h-5 mr-2" />
                Enregistrer le formulaire
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal: Configurer Composant */}
        <Dialog open={componentDialog} onOpenChange={setComponentDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {COMPONENT_TYPES.find((t) => t.type === componentForm.type)?.icon && (
                  <div className={cn(
                    "w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center",
                    COMPONENT_TYPES.find((t) => t.type === componentForm.type)?.color
                  )}>
                    {React.createElement(
                      COMPONENT_TYPES.find((t) => t.type === componentForm.type)!.icon,
                      { className: "w-4 h-4 text-white" }
                    )}
                  </div>
                )}
                Configurer le Composant
              </DialogTitle>
              <DialogDescription>
                {COMPONENT_TYPES.find((t) => t.type === componentForm.type)?.description}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="componentLabel" className="font-semibold">
                  Libellé {componentForm.type !== "section" && "*"}
                </Label>
                <Input
                  id="componentLabel"
                  placeholder="Ex: Maîtrise des techniques d'auscultation"
                  value={componentForm.label}
                  onChange={(e) =>
                    setComponentForm({ ...componentForm, label: e.target.value })
                  }
                  className="h-11"
                />
              </div>

              {componentForm.type !== "section" && (
                <>
                  <Separator />

                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <Label htmlFor="required" className="font-semibold">
                      Champ obligatoire
                    </Label>
                    <Switch
                      id="required"
                      checked={componentForm.required}
                      onCheckedChange={(checked) =>
                        setComponentForm({ ...componentForm, required: checked })
                      }
                    />
                  </div>

                  {(componentForm.type === "star_rating" ||
                    componentForm.type === "numeric_scale") && (
                    <div className="space-y-2">
                      <Label htmlFor="weight" className="font-semibold">
                        Pondération (%)
                      </Label>
                      <Input
                        id="weight"
                        type="number"
                        min="0"
                        max="100"
                        value={componentForm.weight}
                        onChange={(e) =>
                          setComponentForm({
                            ...componentForm,
                            weight: parseInt(e.target.value) || 0,
                          })
                        }
                        className="h-11"
                      />
                    </div>
                  )}

                  {componentForm.type === "numeric_scale" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="minValue" className="font-semibold">
                          Valeur min
                        </Label>
                        <Input
                          id="minValue"
                          type="number"
                          value={componentForm.minValue}
                          onChange={(e) =>
                            setComponentForm({
                              ...componentForm,
                              minValue: parseInt(e.target.value) || 0,
                            })
                          }
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="maxValue" className="font-semibold">
                          Valeur max
                        </Label>
                        <Input
                          id="maxValue"
                          type="number"
                          value={componentForm.maxValue}
                          onChange={(e) =>
                            setComponentForm({
                              ...componentForm,
                              maxValue: parseInt(e.target.value) || 10,
                            })
                          }
                          className="h-11"
                        />
                      </div>
                    </div>
                  )}

                  {componentForm.type === "multiple_choice" && (
                    <div className="space-y-2">
                      <Label className="font-semibold">Options</Label>
                      <div className="space-y-2">
                        {componentForm.options.map((option, index) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...componentForm.options];
                                newOptions[index] = e.target.value;
                                setComponentForm({
                                  ...componentForm,
                                  options: newOptions,
                                });
                              }}
                              placeholder={`Option ${index + 1}`}
                              className="h-10"
                            />
                            {componentForm.options.length > 1 && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newOptions = componentForm.options.filter(
                                    (_, i) => i !== index
                                  );
                                  setComponentForm({
                                    ...componentForm,
                                    options: newOptions,
                                  });
                                }}
                                className="h-10 w-10 p-0 text-red-600"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          onClick={() =>
                            setComponentForm({
                              ...componentForm,
                              options: [...componentForm.options, ""],
                            })
                          }
                          className="w-full"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Ajouter une option
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setComponentDialog(false)}
                size="lg"
              >
                Annuler
              </Button>
              <Button onClick={handleSaveComponent} size="lg">
                <Save className="w-4 h-4 mr-2" />
                {editingComponent ? "Mettre à jour" : "Ajouter"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
                onClick={handleDeleteForm}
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