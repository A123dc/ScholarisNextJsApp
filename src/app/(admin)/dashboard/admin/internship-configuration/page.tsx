"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Trash2,
  FileText,
  Star,
  Hash,
  MessageSquare,
  CheckSquare,
  Type,
  Eye,
  AlertCircle,
  BookOpen,
  ClipboardList,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showToast } from "@/components/ui/showToast";
import { cn } from "@/lib/utils";
import { InternshipFormsTabContent } from "@/components/features/internship-configuration/InternshipFormsTabContent";
import { InternshipTypeTab } from "@/components/features/internship-configuration/InternshipTypeTab";
import PageHeader from "@/layout/PageHeader";
import { StatCard } from "@/components/cards/StatCard";
import { DialogCreateIntenshipForm } from "@/components/features/internship-configuration/modal/DialogCreateInternshipForm";
import { getInternshipFormList, getInternshipTypeList } from "@/actions/internshipAction";
import type { IGetInternshipEvaluationForm, IGetInternshipType } from "@/types/internshipAreaType";
import { IAddQuestionsToForm } from "@/types/feedbackTypes";
import { createFeedbackForm } from "@/actions/feedbackAction";

// ============================================================================
// TYPES
// ============================================================================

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
  // États Tab 1 (types de stages)
  const [internshipTypes, setInternshipTypes] = useState<IGetInternshipType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);

  // États Tab 2
  const [evaluationForms, setEvaluationForms] =
    useState<IGetInternshipEvaluationForm[]>([]);
  const [formsLoading, setFormsLoading] = useState(true);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<IGetInternshipEvaluationForm | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [previewForm, setPreviewForm] = useState<IGetInternshipEvaluationForm | null>(null);
  const [deleteFormDialog, setDeleteFormDialog] = useState(false);
  const [formToDelete, setFormToDelete] = useState<IGetInternshipEvaluationForm | null>(null);

  // Stats
  const stats = {
    totalTypes: internshipTypes.length,
    totalForms: evaluationForms.length,
    avgDuration: 0,
    totalLevels: 0,
  };

  // ============================================================================
  // LOAD INTERNSHIP TYPES FROM API
  // ============================================================================

  const loadInternshipTypes = useCallback(async () => {
    setLoadingTypes(true);
    const result = await getInternshipTypeList();
    setLoadingTypes(false);
    if (result.code === "success" && result.data != null) {
      const raw = (result.data as { body?: IGetInternshipType[] }).body ?? result.data;
      const list = Array.isArray(raw) ? raw : (raw as { data?: IGetInternshipType[] })?.data ?? [];
      setInternshipTypes(list);
    } else if (result.code !== "success") {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de charger les types de stage",
        position: "top-center",
      });
    }
  }, []);

  useEffect(() => {
    loadInternshipTypes();
  }, [loadInternshipTypes]);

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
        target_level_codes: "INTERNSHIPS",
        include_total: true,
      });
      console.log("-->result", result)

      if (result.code === "success" && result.data) {
        // Map API response to EvaluationForm format
        // Handle both possible response structures: body.forms or direct array
        const apiForms: IGetInternshipEvaluationForm[] = 
          result.data.body?.forms || 
          result.data.body || 
          result.data?.forms || 
          [];
        
        // Filter for internship forms and map to EvaluationForm
        const mappedForms: IGetInternshipEvaluationForm[] = apiForms
          .filter((form) => 
            form.target_level_code === "INTERNSHIP" || 
            form.target_level_code === "INTERNSHIPS"
          );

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
  // HANDLERS TAB 2
  // ============================================================================

  const handleOpenFormBuilder = (form?: IGetInternshipEvaluationForm) => {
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
          f.form_code === editingForm.form_code
            ? {
                ...f,
                title: name,
                description,
                is_default: isDefault ? 1 : 0,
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

  const handlePreviewForm = (form: IGetInternshipEvaluationForm) => {
    setPreviewForm(form);
    setPreviewDialog(true);
  };

  const handleDeleteForm = (form: IGetInternshipEvaluationForm) => {
    setFormToDelete(form);
    setDeleteFormDialog(true);
  };

  const handleConfirmDeleteForm = async () => {
    if (!formToDelete) return;
    // TODO: Call API to delete form
    setEvaluationForms((prev) => prev.filter((f) => f.form_code !== formToDelete.form_code));
    showToast({
      variant: "error",
      message: "Formulaire supprimé",
      description: `${formToDelete.title} a été supprimé`,
      position: "top-center",
    });
    setDeleteFormDialog(false);
    setFormToDelete(null);
    // Reload forms to ensure consistency
    await loadEvaluationForms();
  };

  const handleDuplicateForm = (form: IGetInternshipEvaluationForm) => {
    const duplicate: IGetInternshipEvaluationForm = {
      ...form,
      form_code: String(Date.now()),
      title: `${form.title} (Copie)`,
      created_at: new Date().toISOString(),
    };
    setEvaluationForms([...evaluationForms, duplicate]);
    showToast({
      variant: "success",
      message: "Formulaire dupliqué",
      description: `${form.title} a été dupliqué avec succès`,
      position: "top-center",
    });
  };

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
        <div className="grid grid-cols-2 gap-4 mb-3">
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
        </div>

        {/* Tabs */}
        <Tabs defaultValue="forms" className="w-full gap-3">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1 shadow-sm h-auto w-full grid grid-cols-2 gap-1">
            <TabsTrigger value="forms" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4" />
              Fiches d&apos;Évaluation
              <Badge className="ml-2 bg-purple-100 text-purple-700 border-purple-200">
                {stats.totalForms}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="types" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
              Types de Stages
              <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200">
                {stats.totalTypes}
              </Badge>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Types de Stages */}
          <TabsContent value="types" className="space-y-3">
            <InternshipTypeTab
                types={internshipTypes}
                isLoading={loadingTypes}
                onRefresh={loadInternshipTypes}
              />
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

        {/* Dialog: Create/Edit Internship Form */}
        <DialogCreateIntenshipForm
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
                {previewForm?.title} - {previewForm?.target_level_code ?? ""}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {((previewForm as IGetInternshipEvaluationForm & { components?: FormComponent[] })?.components ?? []).map((component) => {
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
                <span className="font-bold">{formToDelete?.title}</span> sera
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