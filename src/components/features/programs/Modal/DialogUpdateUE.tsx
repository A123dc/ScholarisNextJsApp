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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ICreateUE, IGetModulePerCurriculum } from "@/types/programTypes";
import { getModuleListPerCurriculum } from "@/actions/programsAction";
import { Loader2 } from "lucide-react";

interface DialogUpdateUEProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: ICreateUE) => Promise<boolean>;
  moduleCode: string;
  curriculumCode: string;
  ueData: ICreateUE | null;
}

export function DialogUpdateUE({
  open,
  onOpenChange,
  onSave,
  curriculumCode,
  ueData,
}: DialogUpdateUEProps) {
  const [formData, setFormData] = useState<Partial<ICreateUE>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [moduleList, setModuleList] = useState<IGetModulePerCurriculum[]>([]);
  const [loadingModules, setLoadingModules] = useState(false);

  // Charger les données existantes quand la modale s'ouvre
  useEffect(() => {
    if (ueData) {
      setFormData(ueData);
    }
  }, [ueData]);

  // Charger les modules du curriculum quand la modale s'ouvre
  useEffect(() => {
    if (!open || !curriculumCode) return;
    setLoadingModules(true);
    getModuleListPerCurriculum(curriculumCode).then((result) => {
      if (result.code === "success") {
        setModuleList(result.data.body ?? []);
      }
      setLoadingModules(false);
    });
  }, [open, curriculumCode]);

  // Validation des champs
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.course_unit_name?.trim()) newErrors.course_unit_name = "Nom UE requis";
    if (!formData.internal_code?.trim()) newErrors.internal_code = "Code interne requis";
    if (
      formData.lecture_hours === undefined ||
      formData.lecture_hours === null ||
      Number.isNaN(Number(formData.lecture_hours)) ||
      Number(formData.lecture_hours) < 0
    )
      newErrors.lecture_hours = "Heures cours requises";
    if (
      formData.lab_tutorial_hours === undefined ||
      formData.lab_tutorial_hours === null ||
      Number.isNaN(Number(formData.lab_tutorial_hours)) ||
      Number(formData.lab_tutorial_hours) < 0
    )
      newErrors.lab_tutorial_hours = "Heures TP/TD requises";
    if (
      formData.coefficient === undefined ||
      formData.coefficient === null ||
      Number.isNaN(Number(formData.coefficient)) ||
      Number(formData.coefficient) < 0
    )
      newErrors.coefficient = "Coefficient requis";
    if (
      formData.max_score === undefined ||
      formData.max_score === null ||
      Number.isNaN(Number(formData.max_score)) ||
      Number(formData.max_score) < 0
    )
      newErrors.max_score = "Note maximale requise";
    if (!formData.module_code?.trim()) newErrors.module_code = "Module requis";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Sauvegarde
  const handleSave = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const result = await onSave(formData as ICreateUE);
      if (!result) return;

      setErrors({});
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Annulation
  const handleCancel = () => {
    if (isSubmitting) return;
    setErrors({});
    onOpenChange(false);
  };

  // Modification des champs
  const handleFieldChange = <K extends keyof ICreateUE>(
    field: K,
    value: ICreateUE[K]
  ) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field as string]) {
      const newErrors = { ...errors };
      delete newErrors[field as string];
      setErrors(newErrors);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier l&apos;UE</DialogTitle>
          <DialogDescription>
            Modifiez les informations de l&apos;unité d&apos;enseignement
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">

          {/* Nom UE */}
          <div className="space-y-1">
            <Label htmlFor="course_unit_name">Nom UE <span className="text-red-600">*</span></Label>
            <Input
              id="course_unit_name"
              value={formData.course_unit_name || ""}
              onChange={(e) => handleFieldChange("course_unit_name", e.target.value)}
              disabled={isSubmitting}
              className={errors.course_unit_name ? "border-red-500" : ""}
            />
            {errors.course_unit_name && <p className="text-red-600 text-sm">{errors.course_unit_name}</p>}
          </div>

          {/* Code interne */}
          <div className="space-y-1">
            <Label htmlFor="internal_code">Code interne <span className="text-red-600">*</span></Label>
            <Input
              id="internal_code"
              value={formData.internal_code || ""}
              onChange={(e) => handleFieldChange("internal_code", e.target.value)}
              disabled={isSubmitting}
              className={errors.internal_code ? "border-red-500" : ""}
            />
            {errors.internal_code && <p className="text-red-600 text-sm">{errors.internal_code}</p>}
          </div>

          {/* Heures cours */}
          <div className="space-y-1">
            <Label htmlFor="lecture_hours">Heures cours <span className="text-red-600">*</span></Label>
            <Input
              id="lecture_hours"
              type="number"
              value={formData.lecture_hours ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setFormData((prev) => {
                  const next = { ...prev };
                  if (raw === "") {
                    delete next.lecture_hours;
                  } else {
                    next.lecture_hours = Number(raw);
                  }
                  return next;
                });
                if (errors.lecture_hours) {
                  const nextErr = { ...errors };
                  delete nextErr.lecture_hours;
                  setErrors(nextErr);
                }
              }}
              disabled={isSubmitting}
              className={errors.lecture_hours ? "border-red-500" : ""}
            />
            {errors.lecture_hours && <p className="text-red-600 text-sm">{errors.lecture_hours}</p>}
          </div>

          {/* Heures TP/TD */}
          <div className="space-y-1">
            <Label htmlFor="lab_tutorial_hours">Heures TP/TD <span className="text-red-600">*</span></Label>
            <Input
              id="lab_tutorial_hours"
              type="number"
              value={formData.lab_tutorial_hours ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setFormData((prev) => {
                  const next = { ...prev };
                  if (raw === "") {
                    delete next.lab_tutorial_hours;
                  } else {
                    next.lab_tutorial_hours = Number(raw);
                  }
                  return next;
                });
                if (errors.lab_tutorial_hours) {
                  const nextErr = { ...errors };
                  delete nextErr.lab_tutorial_hours;
                  setErrors(nextErr);
                }
              }}
              disabled={isSubmitting}
              className={errors.lab_tutorial_hours ? "border-red-500" : ""}
            />
            {errors.lab_tutorial_hours && <p className="text-red-600 text-sm">{errors.lab_tutorial_hours}</p>}
          </div>

          {/* Module */}
          <div className="col-span-2 space-y-1">
            <Label>Module <span className="text-red-600">*</span></Label>
            {loadingModules ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground h-9">
                <Loader2 className="w-4 h-4 animate-spin" />
                Chargement des modules...
              </div>
            ) : (
              <Select
                value={formData.module_code || ""}
                onValueChange={(val) => handleFieldChange("module_code", val)}
                disabled={isSubmitting}
              >
                <SelectTrigger className={errors.module_code ? "border-red-500" : ""}>
                  <SelectValue placeholder="Sélectionner un module" />
                </SelectTrigger>
                <SelectContent>
                  {moduleList.map((mod) => (
                    <SelectItem key={mod.module_code} value={mod.module_code}>
                      {mod.module_name}
                      {mod.internal_code ? ` (${mod.internal_code})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {errors.module_code && <p className="text-red-600 text-sm">{errors.module_code}</p>}
          </div>

          {/* Coefficient */}
          <div className="space-y-1">
            <Label htmlFor="coefficient">Coefficient <span className="text-red-600">*</span></Label>
            <Input
              id="coefficient"
              type="number"
              value={formData.coefficient ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setFormData((prev) => {
                  const next = { ...prev };
                  if (raw === "") {
                    delete next.coefficient;
                  } else {
                    next.coefficient = Number(raw);
                  }
                  return next;
                });
                if (errors.coefficient) {
                  const nextErr = { ...errors };
                  delete nextErr.coefficient;
                  setErrors(nextErr);
                }
              }}
              disabled={isSubmitting}
              className={errors.coefficient ? "border-red-500" : ""}
            />
            {errors.coefficient && <p className="text-red-600 text-sm">{errors.coefficient}</p>}
          </div>

          {/* Note maximale */}
          <div className="space-y-1">
            <Label htmlFor="max_score">Note maximale <span className="text-red-600">*</span></Label>
            <Input
              id="max_score"
              type="number"
              value={formData.max_score ?? ""}
              onChange={(e) => {
                const raw = e.target.value;
                setFormData((prev) => {
                  const next = { ...prev };
                  if (raw === "") {
                    delete next.max_score;
                  } else {
                    next.max_score = Number(raw);
                  }
                  return next;
                });
                if (errors.max_score) {
                  const nextErr = { ...errors };
                  delete nextErr.max_score;
                  setErrors(nextErr);
                }
              }}
              disabled={isSubmitting}
              className={errors.max_score ? "border-red-500" : ""}
            />
            {errors.max_score && <p className="text-red-600 text-sm">{errors.max_score}</p>}
          </div>

        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? "Mise à jour..." : "Mettre à jour l'UE"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
