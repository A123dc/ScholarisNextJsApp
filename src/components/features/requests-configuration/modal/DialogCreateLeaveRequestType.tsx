"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Loader2, Plus, Save } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import type { ILeaveRequestType } from "@/types/requestType";

interface DialogCreateLeaveRequestTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: ILeaveRequestType) => Promise<void> | void;
  isSubmitting?: boolean;
}

const defaultForm: ILeaveRequestType = {
  type_code: "",
  title: "",
  min_length_days: 1,
  max_length_days: 1,
  is_active: 1,
};

export function DialogCreateLeaveRequestType({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: DialogCreateLeaveRequestTypeProps) {
  const { register, handleSubmit, reset, watch, setValue } = useForm<ILeaveRequestType>({
    defaultValues: defaultForm,
  });

  useEffect(() => {
    if (open) reset(defaultForm);
  }, [open, reset]);

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    if (!next) reset(defaultForm);
    onOpenChange(next);
  };

  const minDays = watch("min_length_days");

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-6 h-6 text-blue-600" />
            Nouveau type de congé
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Saisissez les informations du type de congé
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (values) => {
            const payload: ILeaveRequestType = {
              type_code: values.type_code.trim().toUpperCase().replace(/\s+/g, ""),
              title: values.title.trim(),
              min_length_days: Number(values.min_length_days),
              max_length_days: Number(values.max_length_days),
              is_active: values.is_active ? 1 : 0,
            };
            await onSubmit(payload);
          })}
        >
          <div className="p-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="create-type_code" className="text-sm font-semibold text-slate-700">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-type_code"
                placeholder="Ex: ANNUAL"
                className="h-11"
                disabled={isSubmitting}
                autoFocus
                autoComplete="off"
                {...register("type_code", {
                  required: "Code requis",
                  setValueAs: (v: string) => (v ?? "").toUpperCase().replace(/\s+/g, ""),
                })}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase().replace(/\s+/g, "");
                  setValue("type_code", next, { shouldDirty: true, shouldTouch: true });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-title" className="text-sm font-semibold text-slate-700">
                Intitulé <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-title"
                placeholder="Ex: Congé annuel"
                className="h-11"
                disabled={isSubmitting}
                {...register("title", { required: "Intitulé requis" })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="create-min_length_days"
                  className="text-sm font-semibold text-slate-700"
                >
                  Durée min (jours) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="create-min_length_days"
                  type="number"
                  min={1}
                  step={1}
                  className="h-11"
                  disabled={isSubmitting}
                  {...register("min_length_days", {
                    valueAsNumber: true,
                    required: "Durée minimale requise",
                    min: { value: 1, message: "Minimum 1" },
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="create-max_length_days"
                  className="text-sm font-semibold text-slate-700"
                >
                  Durée max (jours) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="create-max_length_days"
                  type="number"
                  min={1}
                  step={1}
                  className="h-11"
                  disabled={isSubmitting}
                  {...register("max_length_days", {
                    valueAsNumber: true,
                    required: "Durée maximale requise",
                    min: { value: 1, message: "Minimum 1" },
                    validate: (v) =>
                      Number(v) >= Number(minDays) || "La durée max doit être >= à la durée min",
                  })}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2">
              <Label htmlFor="create-is_active" className="text-sm font-semibold text-slate-700">
                Type actif
              </Label>
              <Switch
                id="create-is_active"
                checked={watch("is_active") === 1}
                onCheckedChange={(checked) => setValue("is_active", checked ? 1 : 0)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end w-full">
            <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 disabled:opacity-70 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Création...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Créer
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
