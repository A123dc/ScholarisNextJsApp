"use client";

import React, { useState } from "react";
import { AlertCircle, Trash2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { showToast } from "@/components/ui/showToast";
import { deleteInternshipType } from "@/actions/internshipAction";
import type { IGetInternshipType } from "@/types/internshipAreaType";

interface DialogDeleteInternshipTypeProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: IGetInternshipType | null;
  onSuccess: () => void;
}

export function DialogDeleteInternshipType({
  open,
  onOpenChange,
  type,
  onSuccess,
}: DialogDeleteInternshipTypeProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (!isSubmitting) onOpenChange(next);
  };

  const handleConfirm = async () => {
    if (!type) return;
    setIsSubmitting(true);
    try {
      const result = await deleteInternshipType(type.internship_type_code);
      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: "Type supprimé",
          description: `${type.title} a été supprimé`,
          position: "top-center",
        });
        onOpenChange(false);
        onSuccess();
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error ?? "Impossible de supprimer le type",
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
            <AlertCircle className="w-6 h-6 text-red-600" />
            Supprimer le type de stage
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Cette action est irréversible
          </DialogDescription>
        </DialogHeader>
        <div className="p-6">
          <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
            <AlertDescription className="text-red-800 dark:text-red-200">
              <p className="font-semibold mb-2">Action irréversible</p>
              Le type <span className="font-bold">{type?.title}</span> sera
              définitivement supprimé. Cette action ne peut pas être annulée.
            </AlertDescription>
          </Alert>
        </div>
        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end w-full">
            <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-70 disabled:pointer-events-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer définitivement
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
