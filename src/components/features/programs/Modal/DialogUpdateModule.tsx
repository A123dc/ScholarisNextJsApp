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
import { ICreateModule, ICreateSemester } from "@/types/programTypes";
import { Textarea } from "@/components/ui/textarea";
import { Combobox } from "@/components/ui/Combobox";

interface DialogUpdateModuleProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (data: ICreateModule) => Promise<boolean>;
  initialData: ICreateModule;
  curriculumName: string;
  domainOptions: { label: string; value: string }[];
  sequenceList: ICreateSemester[];
}

export function DialogUpdateModule({
  open,
  onOpenChange,
  onUpdate,
  initialData,
  curriculumName,
  domainOptions,
  sequenceList,
}: DialogUpdateModuleProps) {
  const [formData, setFormData] = useState<Partial<ICreateModule>>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.module_name?.trim()) newErrors.module_name = "Nom module requis";
    if (!formData.internal_code?.trim()) newErrors.internal_code = "Code interne requis";
    if (
      formData.coefficient === undefined ||
      formData.coefficient === null ||
      Number.isNaN(Number(formData.coefficient))
    )
      newErrors.coefficient = "Coefficient requis";
    if (!formData.sequence_code?.trim())
      newErrors.sequence_code = "Séquence requise";
    if (!formData.domain_code?.trim())
      newErrors.domain_code = "Domaine requis";
    if (
      formData.max_score === undefined ||
      formData.max_score === null ||
      Number.isNaN(Number(formData.max_score))
    )
      newErrors.max_score = "Barème maximum requis";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const description =
        formData.description === undefined || formData.description === ""
          ? null
          : formData.description;

      const payload: ICreateModule = {
        module_code: initialData.module_code,
        domain_code: formData.domain_code!.trim(),
        sequence_code: formData.sequence_code!.trim(),
        module_name: formData.module_name!,
        internal_code: formData.internal_code!,
        coefficient: formData.coefficient!,
        description,
        max_score: Number(formData.max_score),
      };

      const result = await onUpdate(payload);

      if (result) {
        setErrors({});
        onOpenChange(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isSubmitting) return;
    setFormData(initialData);
    setErrors({});
    onOpenChange(false);
  };

  const handleFieldChange = <K extends keyof ICreateModule>(
    field: K,
    value: ICreateModule[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
          <DialogTitle>Modifier le module</DialogTitle>
          <DialogDescription>
            Mettez à jour les informations du module
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Curriculum</Label>
            <Input value={curriculumName} disabled />
          </div>

          <div className="space-y-1">
            <Label>Domaine</Label>
            <Combobox
              options={domainOptions}
              value={formData.domain_code || ""}
              onChange={(value) => handleFieldChange("domain_code", value)}
              placeholder="Choisissez un domaine"
              disabled={isSubmitting || domainOptions.length === 0}
              className={errors.domain_code ? "border-red-500" : ""}
            />
            {errors.domain_code && (
              <p className="text-red-600 text-sm">{errors.domain_code}</p>
            )}
          </div>

          <div className="space-y-1 col-span-2">
            <Label htmlFor="sequence_code">
              Séquence <span className="text-red-600">*</span>
            </Label>
            <Combobox
              options={sequenceList.map((seq) => ({ label: seq.sequence_name, value: seq.sequence_code }))}
              value={formData.sequence_code || ""}
              onChange={(value) => handleFieldChange("sequence_code", value)}
              placeholder="Choisissez une séquence"
              disabled={isSubmitting || sequenceList.length === 0}
              className={errors.sequence_code ? "border-red-500" : ""}
            />
            {errors.sequence_code && (
              <p className="text-red-600 text-sm">{errors.sequence_code}</p>
            )}
            {sequenceList.length === 0 && (
              <p className="text-muted-foreground text-sm">
                Aucune séquence sur ce curriculum.
              </p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="module_name">
              Nom module <span className="text-red-600">*</span>
            </Label>
            <Input
              id="module_name"
              value={formData.module_name || ""}
              onChange={(e) => handleFieldChange("module_name", e.target.value)}
              disabled={isSubmitting}
              className={errors.module_name ? "border-red-500" : ""}
            />
            {errors.module_name && (
              <p className="text-red-600 text-sm">{errors.module_name}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="internal_code">
              Code interne <span className="text-red-600">*</span>
            </Label>
            <Input
              id="internal_code"
              value={formData.internal_code || ""}
              onChange={(e) => handleFieldChange("internal_code", e.target.value)}
              disabled={isSubmitting}
              className={errors.internal_code ? "border-red-500" : ""}
            />
            {errors.internal_code && (
              <p className="text-red-600 text-sm">{errors.internal_code}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="coefficient">
              Coefficient <span className="text-red-600">*</span>
            </Label>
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
            {errors.coefficient && (
              <p className="text-red-600 text-sm">{errors.coefficient}</p>
            )}
          </div>

          <div className="space-y-1">
            <Label htmlFor="max_score">
              Barème maximum <span className="text-red-600">*</span>
            </Label>
            <Input
              id="max_score"
              type="number"
              min={0}
              value={
                formData.max_score === undefined || formData.max_score === null
                  ? ""
                  : formData.max_score
              }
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
            {errors.max_score && (
              <p className="text-red-600 text-sm">{errors.max_score}</p>
            )}
          </div>

          <div className="space-y-1 col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description ?? ""}
              onChange={(e) => handleFieldChange("description", e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button variant="info" onClick={handleUpdate} disabled={isSubmitting}>
            {isSubmitting ? "Mise à jour..." : "Mettre à jour le module"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
