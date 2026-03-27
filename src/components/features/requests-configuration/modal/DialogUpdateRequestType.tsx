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
import type { IGetRequestType, IRequestType } from "@/types/requestType";

interface DialogUpdateRequestTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: IGetRequestType | null;
  onSubmit: (payload: IRequestType) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function DialogUpdateRequestType({
  open,
  onOpenChange,
  type,
  onSubmit,
  isSubmitting = false,
}: DialogUpdateRequestTypeProps) {
  const { register, handleSubmit, reset } = useForm<IRequestType>();

  useEffect(() => {
    if (open && type) {
      reset({ request_type_code: type.type_code, title: type.title });
    }
  }, [open, type, reset]);

  const handleOpenChange = (next: boolean) => {
    if (isSubmitting) return;
    onOpenChange(next);
  };

  if (!type) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-blue-600" />
            Modifier le type de demande
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Le code ne peut pas être modifié
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(async (values) => {
            await onSubmit({ request_type_code: type.type_code, title: values.title.trim() });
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
