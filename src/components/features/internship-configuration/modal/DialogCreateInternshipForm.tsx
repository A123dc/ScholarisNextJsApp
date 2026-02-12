/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, X, Star, CheckCircle2, Type, AlertCircle, Save } from "lucide-react";
import { showToast } from "@/components/ui/showToast";
import { createFeedbackForm } from "@/actions/feedbackAction";
import { IAddQuestionsToForm } from "@/types/feedbackTypes";

// Types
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

type QuestionType = 'star_rating' | 'numeric_scale' | 'open_question' | 'multiple_choice' | 'section';

interface DialogCreateInternshipFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (
    name: string,
    description: string,
    isDefault: boolean,
    components: FormComponent[]
  ) => Promise<boolean>;
  editingForm?: EvaluationForm | null;
}

export function DialogCreateIntenshipForm({
  open,
  onOpenChange,
  onSave,
  editingForm,
}: DialogCreateInternshipFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isDefault: false
  });
  const [components, setComponents] = useState<FormComponent[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when dialog opens/closes or editing form changes
  useEffect(() => {
    if (open && editingForm) {
      setFormData({
        name: editingForm.name,
        description: editingForm.description || '',
        isDefault: editingForm.isDefault || false
      });
      setComponents([...editingForm.components]);
    } else if (!open) {
      setFormData({
        name: '',
        description: '',
        isDefault: false
      });
      setComponents([]);
      setErrors({});
    }
  }, [open, editingForm]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = "Le nom du formulaire est requis";
    if (components.length === 0) newErrors.components = "Ajoutez au moins un composant";

    // Validate components
    components.forEach((c, index) => {
      if (c.type !== 'section' && !c.label.trim()) {
        newErrors[`component_${index}`] = "Le libellé du composant est requis";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      showToast({
        variant: "error-solid",
        message: "Erreur de validation",
        description: `Veuillez remplir tous les champs requis`,
        position: 'top-center',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingForm) {
        // TODO: Implémenter la mise à jour du formulaire
        const success = await onSave(
          formData.name,
          formData.description,
          formData.isDefault,
          components
        );

        if (success) {
          onOpenChange(false);
        }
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

        // Call createFeedbackForm action
        const result = await createFeedbackForm({
          title: formData.name,
          description: formData.description || `Formulaire d'évaluation`,
          target_level_code: "INTERNSHIPS",
          is_default: formData.isDefault,
          questions,
        });

        if (result.code === "success") {
          // Call onSave to update local state in parent component
          const success = await onSave(
            formData.name,
            formData.description,
            formData.isDefault,
            components
          );

          if (success) {
            showToast({
              variant: "success-solid",
              message: "Formulaire créé",
              description: `${formData.name} a été créé avec succès`,
              position: "top-center",
            });
            onOpenChange(false);
          }
        } else {
          showToast({
            variant: "error-solid",
            message: "Erreur",
            description: result.error || "Une erreur est survenue lors de la création du formulaire",
            position: "top-center",
          });
        }
      }
    } catch (error) {
      console.error(error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: 'Une erreur est survenue lors de la sauvegarde',
        position: 'top-center',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isSubmitting) return;
    onOpenChange(false);
  };

  const handleFieldChange = (field: keyof typeof formData, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as string]) {
      const newErrors = { ...errors };
      delete newErrors[field as string];
      setErrors(newErrors);
    }
  };

  const addComponent = (type: QuestionType) => {
    const newComponent: FormComponent = {
      id: `temp_${Date.now()}`,
      type,
      label: '',
      required: false,
      ...(type === 'multiple_choice' ? { options: ['Option 1', 'Option 2'] } : {}),
      ...(type === 'numeric_scale' ? { minValue: 0, maxValue: 20 } : {}),
      ...(type === 'star_rating' || type === 'numeric_scale' ? { weight: 10 } : {})
    };
    setComponents([...components, newComponent]);
  };

  const updateComponent = (id: string, updates: Partial<FormComponent>) => {
    setComponents(components.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteComponent = (id: string) => {
    setComponents(components.filter(c => c.id !== id));
  };

  const addOption = (componentId: string) => {
    setComponents(components.map(c => {
      if (c.id === componentId && c.options) {
        return { ...c, options: [...c.options, `Option ${c.options.length + 1}`] };
      }
      return c;
    }));
  };

  const updateOption = (componentId: string, optionIndex: number, value: string) => {
    setComponents(components.map(c => {
      if (c.id === componentId && c.options) {
        const newOptions = [...c.options];
        newOptions[optionIndex] = value;
        return { ...c, options: newOptions };
      }
      return c;
    }));
  };

  const deleteOption = (componentId: string, optionIndex: number) => {
    setComponents(components.map(c => {
      if (c.id === componentId && c.options && c.options.length > 2) {
        return { ...c, options: c.options.filter((_, idx) => idx !== optionIndex) };
      }
      return c;
    }));
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            {editingForm ? 'Modifier le formulaire' : 'Nouveau formulaire'}
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Configurez votre formulaire d&apos;évaluation
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          {/* Informations de base */}
          <div className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">
                Nom du formulaire <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
                placeholder="Ex: Évaluation Standard Cardiologie"
                disabled={isSubmitting}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleFieldChange("description", e.target.value)}
                placeholder="Décrivez l'objectif de ce formulaire..."
                rows={3}
                disabled={isSubmitting}
                className="resize-none"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center space-x-3 cursor-pointer bg-slate-50 hover:bg-slate-100 px-4 py-2 rounded-lg transition-all duration-200 w-full">
                <input
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={(e) => handleFieldChange("isDefault", e.target.checked)}
                  disabled={isSubmitting}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-700">Définir comme formulaire par défaut</span>
              </label>
            </div>
          </div>

          {/* Components */}
          <div className="border-t border-slate-200 pt-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-slate-900">Composants</h4>
              <div className="flex items-center space-x-2">
                <Button
                  type="button"
                  onClick={() => addComponent('star_rating')}
                  disabled={isSubmitting}
                  size="sm"
                  variant="secondary"
                  className="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border border-yellow-200"
                >
                  <Star className="w-4 h-4 mr-1" />
                  Note
                </Button>
                <Button
                  type="button"
                  onClick={() => addComponent('numeric_scale')}
                  disabled={isSubmitting}
                  size="sm"
                  variant="secondary"
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                >
                  <Type className="w-4 h-4 mr-1" />
                  Échelle
                </Button>
                <Button
                  type="button"
                  onClick={() => addComponent('multiple_choice')}
                  disabled={isSubmitting}
                  size="sm"
                  variant="secondary"
                  className="bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Choix multiples
                </Button>
                <Button
                  type="button"
                  onClick={() => addComponent('open_question')}
                  disabled={isSubmitting}
                  size="sm"
                  variant="secondary"
                  className="bg-green-50 hover:bg-green-100 text-green-700 border border-green-200"
                >
                  <Type className="w-4 h-4 mr-1" />
                  Texte libre
                </Button>
                <Button
                  type="button"
                  onClick={() => addComponent('section')}
                  disabled={isSubmitting}
                  size="sm"
                  variant="secondary"
                  className="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200"
                >
                  <Type className="w-4 h-4 mr-1" />
                  Section
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {components.map((component, index) => (
                <div key={component.id} className="bg-slate-50 rounded-xl p-5 border border-slate-200 hover:border-blue-300 transition-all duration-200">
                  <div className="flex items-start space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg text-blue-700 font-bold text-sm mt-1">
                      {index + 1}
                    </div>

                    <div className="flex-1 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-semibold text-slate-700">
                            {component.type === 'star_rating' && 'Note par étoiles'}
                            {component.type === 'numeric_scale' && 'Échelle numérique'}
                            {component.type === 'multiple_choice' && 'Choix multiples'}
                            {component.type === 'open_question' && 'Texte libre'}
                            {component.type === 'section' && 'Section / Titre'}
                          </label>
                          <div className="flex items-center space-x-2">
                            {component.type !== 'section' && (
                              <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={component.required}
                                  onChange={(e) => updateComponent(component.id, { required: e.target.checked })}
                                  disabled={isSubmitting}
                                  className="w-4 h-4 text-blue-600 rounded"
                                />
                                <span className="text-xs font-medium text-slate-600">Requis</span>
                              </label>
                            )}
                            <Button
                              type="button"
                              onClick={() => deleteComponent(component.id)}
                              disabled={isSubmitting}
                              size="sm"
                              variant="ghost"
                              className="p-1.5 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        <Input
                          value={component.label}
                          onChange={(e) => updateComponent(component.id, { label: e.target.value })}
                          placeholder={component.type === 'section' ? "Titre de la section..." : "Entrez le libellé..."}
                          disabled={isSubmitting}
                          className={`bg-white ${errors[`component_${index}`] ? 'border-red-500' : ''}`}
                        />
                        {errors[`component_${index}`] && (
                          <p className="text-red-500 text-xs mt-1">{errors[`component_${index}`]}</p>
                        )}
                      </div>

                      {component.type === 'multiple_choice' && component.options && (
                        <div className="space-y-2 pl-4 border-l-2 border-blue-200">
                          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Options</p>
                          {component.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center space-x-2">
                              <Input
                                value={option}
                                onChange={(e) => updateOption(component.id, optionIndex, e.target.value)}
                                disabled={isSubmitting}
                                className="flex-1 bg-white text-sm"
                              />
                              {component.options!.length > 2 && (
                                <Button
                                  type="button"
                                  onClick={() => deleteOption(component.id, optionIndex)}
                                  disabled={isSubmitting}
                                  size="sm"
                                  variant="ghost"
                                  className="p-2 text-red-500 hover:bg-red-50"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={() => addOption(component.id)}
                            disabled={isSubmitting}
                            size="sm"
                            variant="ghost"
                            className="px-3 py-1.5 text-blue-600 hover:bg-blue-50"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Ajouter une option
                          </Button>
                        </div>
                      )}

                      {component.type === 'star_rating' && (
                        <div className="flex items-center space-x-1 pl-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className="w-5 h-5 text-yellow-400" />
                          ))}
                        </div>
                      )}

                      {component.type === 'numeric_scale' && (
                        <div className="pl-4 space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label className="text-xs text-slate-600">Valeur min</Label>
                              <Input
                                type="number"
                                value={component.minValue || 0}
                                onChange={(e) => updateComponent(component.id, { minValue: parseInt(e.target.value) || 0 })}
                                disabled={isSubmitting}
                                className="bg-white text-sm"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-slate-600">Valeur max</Label>
                              <Input
                                type="number"
                                value={component.maxValue || 20}
                                onChange={(e) => updateComponent(component.id, { maxValue: parseInt(e.target.value) || 20 })}
                                disabled={isSubmitting}
                                className="bg-white text-sm"
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs text-slate-600">Pondération (%)</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              value={component.weight || 10}
                              onChange={(e) => updateComponent(component.id, { weight: parseInt(e.target.value) || 10 })}
                              disabled={isSubmitting}
                              className="bg-white text-sm"
                            />
                          </div>
                        </div>
                      )}

                      {component.type === 'open_question' && (
                        <div className="pl-4">
                          <div className="w-full h-20 bg-white border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-400 text-sm">
                            Zone de texte pour la réponse
                          </div>
                        </div>
                      )}

                      {component.type === 'section' && (
                        <div className="pl-4">
                          <div className="w-full h-12 bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm font-semibold">
                            Séparateur de section
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {components.length === 0 && (
                <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-300">
                  <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                  <p className="text-slate-600 font-medium">Aucun composant ajouté</p>
                  <p className="text-sm text-slate-500 mt-1">Cliquez sur les boutons ci-dessus pour ajouter des composants</p>
                </div>
              )}
              {errors.components && (
                <p className="text-red-500 text-sm">{errors.components}</p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between w-full">
            <p className="text-sm text-slate-600">
              {components.length} composant{components.length !== 1 ? 's' : ''} • {components.filter(c => c.required).length} obligatoire{components.filter(c => c.required).length !== 1 ? 's' : ''}
            </p>
            <div className="flex items-center space-x-3 justify-between">
              <Button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                variant="outline"
              >
                Annuler
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingForm ? 'Mettre à jour' : 'Créer le formulaire'}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

