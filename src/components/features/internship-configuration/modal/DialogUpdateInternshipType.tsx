"use client";

import React, { useState, useEffect } from "react";
import { Edit, Save, Loader2 } from "lucide-react";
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
import { updateInternshipType } from "@/actions/internshipAction";
import type { IGetInternshipType } from "@/types/internshipAreaType";

interface DialogUpdateInternshipTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: IGetInternshipType | null;
  onSuccess: () => void;
}

export function DialogUpdateInternshipType({
  open,
  onOpenChange,
  type,
  onSuccess,
}: DialogUpdateInternshipTypeProps) {
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open && type) {
      setTitle(type.title);
    }
  }, [open, type]);

  const handleOpenChange = (next: boolean) => {
    if (!isSubmitting) {
      if (!next) setTitle("");
      onOpenChange(next);
    }
  };

  const handleSubmit = async () => {
    if (!type || !title.trim()) return;
    setIsSubmitting(true);
    try {
      const result = await updateInternshipType(title, type.internship_type_code);
      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: "Type modifié",
          description: `${title} a été mis à jour avec succès`,
          position: "top-center",
        });
        setTitle("");
        onOpenChange(false);
        onSuccess();
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error ?? "Impossible de modifier le type",
          position: "top-center",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!type) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-blue-600" />
            Modifier le type de stage
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Modifiez l&apos;intitulé (le code ne peut pas être changé)
          </DialogDescription>
        </DialogHeader>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">Code</Label>
            <Input
              value={type.internship_type_code}
              disabled
              className="bg-muted h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="update-title" className="text-sm font-semibold text-slate-700">
              Intitulé <span className="text-red-500">*</span>
            </Label>
            <Input
              id="update-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Intitulé du type"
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
      </DialogContent>
    </Dialog>
  );
}
