"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Edit, Loader2, Save } from "lucide-react";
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
import type { IGetLeaveRequestType, IUpdateLeaveRequestType } from "@/types/requestType";

interface DialogUpdateLeaveRequestTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: IGetLeaveRequestType | null;
  onSubmit: (payload: IUpdateLeaveRequestType) => Promise<void> | void;
  isSubmitting?: boolean;
}

const defaultForm: IUpdateLeaveRequestType = {
  type_code: "",
  title: "",
  min_length_days: 1,
  max_length_days: 1,
  is_active: 1,
};

export function DialogUpdateLeaveRequestType({
  open,
  onOpenChange,
  type,
  onSubmit,
  isSubmitting = false,
}: DialogUpdateLeaveRequestTypeProps) {
  const { register, handleSubmit, reset, watch, setValue } = useForm<IUpdateLeaveRequestType>({
    defaultValues: defaultForm,
  });

  useEffect(() => {
    if (open && type) {
      reset({
        type_code: type.type_code,
        title: type.title,
        min_length_days: type.min_length_days,
        max_length_days: type.max_length_days,
        is_active: type.is_active,
      });
    }
  }, [open, reset, type]);

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    if (!next) reset(defaultForm);
    onOpenChange(next);
  };

  const minDays = watch("min_length_days");

  if (!type) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-blue-600" />
            Modifier le type de congé
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Modifiez les informations (le code ne peut pas être changé)
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (values) => {
            const payload: IUpdateLeaveRequestType = {
              type_code: type.type_code,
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
              <Label className="text-sm font-semibold text-slate-700">Code</Label>
              <Input value={type.type_code} disabled className="bg-muted h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="update-title" className="text-sm font-semibold text-slate-700">
                Intitulé <span className="text-red-500">*</span>
              </Label>
              <Input
                id="update-title"
                placeholder="Intitulé du type"
                className="h-11"
                disabled={isSubmitting}
                {...register("title", { required: "Intitulé requis" })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="update-min_length_days"
                  className="text-sm font-semibold text-slate-700"
                >
                  Durée min (jours) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="update-min_length_days"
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
                  htmlFor="update-max_length_days"
                  className="text-sm font-semibold text-slate-700"
                >
                  Durée max (jours) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="update-max_length_days"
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
              <Label htmlFor="update-is_active" className="text-sm font-semibold text-slate-700">
                Type actif
              </Label>
              <Switch
                id="update-is_active"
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
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer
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
