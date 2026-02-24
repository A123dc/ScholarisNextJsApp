"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClipboardList, Loader2 } from "lucide-react";
import { getInternshipFormList } from "@/actions/internshipAction";
import { generateInternshipFeedback } from "@/actions/plannificationInternshipAreaAction";
import { showToast } from "@/components/ui/showToast";
import { IGetFeedbackForm } from "@/types/feedbackTypes";

interface DialogInitializeEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  internshipCode: string;
  internshipTitle: string;
}

interface IInitializeEvaluationForm {
  form_code: string;
}

export function DialogInitializeEvaluationModal({
  isOpen,
  onClose,
  onSuccess,
  internshipCode,
  internshipTitle,
}: DialogInitializeEvaluationModalProps) {
  const [formsLoading, setFormsLoading] = useState(false);
  const [forms, setForms] = useState<IGetFeedbackForm[]>([]);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IInitializeEvaluationForm>({
    defaultValues: { form_code: "" },
  });

  const loadForms = useCallback(async () => {
    setFormsLoading(true);
    try {
      const result = await getInternshipFormList({
        search_term: "",
        offset: 0,
        limit: 100,
        target_level_codes: "INTERNSHIPS",
        include_total: true,
      });

      if (result.code === "success" && result.data) {
        const apiForms: IGetFeedbackForm[] =
          result.data.body?.forms ||
          result.data.body ||
          (result.data as { forms?: IGetFeedbackForm[] })?.forms ||
          [];

        const filtered = apiForms.filter(
          (form) =>
            form.target_level_code === "INTERNSHIP" ||
            form.target_level_code === "INTERNSHIPS"
        );
        setForms(filtered);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de charger les formulaires",
          position: "top-center",
        });
      }
    } catch (err) {
      console.error("loadForms.error", err);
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

  useEffect(() => {
    if (isOpen) {
      loadForms();
      reset({ form_code: "" });
    }
  }, [isOpen, loadForms, reset]);

  const formOptions = useMemo(
    () =>
      forms.map((form) => ({
        value: form.form_code,
        label: form.title,
      })),
    [forms]
  );

  const onSubmit = async (data: IInitializeEvaluationForm) => {
    if (!data.form_code) return;
    console.log("--> onSubmit.data", {
      internship_code: internshipCode,
      form_code: data.form_code,
    });
    const result = await generateInternshipFeedback({
      internship_code: internshipCode,
      form_code: data.form_code,
    });
    console.log("--> onSubmit.result", result);

    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "L'évaluation a été initialisée.",
      });
      onClose();
      onSuccess?.();
    } else {
      const errorMessage =
        "error" in result && result.error
          ? result.error
          : "Impossible d'initialiser l'évaluation";
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: errorMessage,
        position: "top-center",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-indigo-600" />
            Initialiser l&apos;évaluation
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Sélectionnez le formulaire d&apos;évaluation pour le stage :{" "}
            <span className="font-semibold text-foreground">{internshipTitle}</span>
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form
            id="init-evaluation-form"
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <Label
                htmlFor="form_code"
                className={errors.form_code ? "text-destructive" : ""}
              >
                Formulaire d&apos;évaluation <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="form_code"
                control={control}
                rules={{ required: "Veuillez sélectionner un formulaire" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={formsLoading}
                  >
                    <SelectTrigger
                      id="form_code"
                      className={errors.form_code ? "border-destructive" : ""}
                    >
                      <SelectValue
                        placeholder={
                          formsLoading
                            ? "Chargement..."
                            : "Sélectionner un formulaire..."
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {formOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.form_code && (
                <p className="text-xs text-destructive font-medium">
                  {errors.form_code.message}
                </p>
              )}
            </div>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            form="init-evaluation-form"
            disabled={formsLoading || isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 min-w-[200px]"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Initialisation...
              </span>
            ) : (
              "Initialiser l'évaluation"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
