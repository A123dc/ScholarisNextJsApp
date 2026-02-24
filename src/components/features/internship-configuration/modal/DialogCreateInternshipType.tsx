"use client";

import React, { useState, useEffect } from "react";
import { Plus, Save, Loader2 } from "lucide-react";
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
import { showToast } from "@/components/ui/showToast";
import { createInternshipType } from "@/actions/internshipAction";
import type { ICreateInternshipType } from "@/types/internshipAreaType";

interface DialogCreateInternshipTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DialogCreateInternshipType({
  open,
  onOpenChange,
  onSuccess,
}: DialogCreateInternshipTypeProps) {
  const [form, setForm] = useState<ICreateInternshipType>({
    internship_type_code: "",
    title: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ internship_type_code: "", title: "" });
    }
  }, [open]);

  const handleOpenChange = (next: boolean) => {
    if (!isSubmitting) {
      if (!next) setForm({ internship_type_code: "", title: "" });
      onOpenChange(next);
    }
  };

  const handleSubmit = async () => {
    if (!form.internship_type_code?.trim() || !form.title?.trim()) {
      showToast({
        variant: "error-solid",
        message: "Champs requis",
        description: "Code et intitulé sont obligatoires",
        position: "top-center",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await createInternshipType(form);
      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: "Type créé",
          description: `${form.title} a été créé avec succès`,
          position: "top-center",
        });
        setForm({ internship_type_code: "", title: "" });
        onOpenChange(false);
        onSuccess();
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error ?? "Impossible de créer le type",
          position: "top-center",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-6 h-6 text-blue-600" />
            Nouveau type de stage
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Saisissez le code et l&apos;intitulé du type de stage
          </DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="create-internship_type_code" className="text-sm font-semibold text-slate-700">
              Code <span className="text-red-500">*</span>
            </Label>
            <Input
              id="create-internship_type_code"
              name="internship_type_code"
              placeholder="Ex: STAGE_CLINIQUE"
              value={form.internship_type_code}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, internship_type_code: e.target.value }))
              }
              className="h-11"
              disabled={isSubmitting}
              autoFocus
              autoComplete="off"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-title" className="text-sm font-semibold text-slate-700">
              Intitulé <span className="text-red-500">*</span>
            </Label>
            <Input
              id="create-title"
              placeholder="Ex: Stage de Cardiologie Clinique"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              className="h-11"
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
              onClick={handleSubmit}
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
      </DialogContent>
    </Dialog>
  );
}
