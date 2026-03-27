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
import type { IRequestType } from "@/types/requestType";

interface DialogCreateRequestTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: IRequestType) => Promise<void> | void;
  isSubmitting?: boolean;
}

const defaultForm: IRequestType = { request_type_code: "", title: "" };

export function DialogCreateRequestType({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: DialogCreateRequestTypeProps) {
  const { register, handleSubmit, reset, setValue } = useForm<IRequestType>({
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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-6 h-6 text-blue-600" />
            Nouveau type de demande
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Saisissez les informations du type de demande
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (values) => {
            await onSubmit({
              request_type_code: values.request_type_code.trim().toUpperCase().replace(/\s+/g, "_"),
              title: values.title.trim(),
            });
          })}
        >
          <div className="p-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="create-request_type_code" className="text-sm font-semibold text-slate-700">
                Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-request_type_code"
                placeholder="Ex: ADMIN_DOC"
                className="h-11"
                disabled={isSubmitting}
                autoFocus
                autoComplete="off"
                {...register("request_type_code", { required: "Code requis" })}
                onChange={(e) => {
                  const next = e.target.value.toUpperCase().replace(/\s+/g, "_");
                  setValue("request_type_code", next, { shouldDirty: true, shouldTouch: true });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-title" className="text-sm font-semibold text-slate-700">
                Intitulé <span className="text-red-500">*</span>
              </Label>
              <Input
                id="create-title"
                placeholder="Ex: Document Administratif"
                className="h-11"
                disabled={isSubmitting}
                {...register("title", { required: "Intitulé requis" })}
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
