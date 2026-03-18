"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Hash, Info, Activity, Save } from "lucide-react";
import { ICreateCaseType } from "@/types/caseType";

interface DialogCreateCaseTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ICreateCaseType) => Promise<boolean>;
  isCreating?: boolean;
}

export function DialogCreateCaseTypeModal({
  isOpen,
  onClose,
  onSave,
  isCreating = false,
}: DialogCreateCaseTypeModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ICreateCaseType>({
    defaultValues: {
      case_type_code: "",
      title: "",
      description: "",
      is_active: 1,
    },
  });

  // Réinitialiser le formulaire à l'ouverture
  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: ICreateCaseType) => {
    // On s'assure que is_active est envoyé comme un nombre
    const finalData = {
      ...data,
      is_active: Number(data.is_active)
    };

    const isSuccess = await onSave(finalData);
    if (isSuccess) {
      reset();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isCreating && !isSubmitting) {
        onClose();
      }
    }}>
       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Nouveau Type de Cas
          </DialogTitle>
        </DialogHeader>

         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form id="case-type-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* 1. Code du Type de Cas */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-2">
               Code <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="case_type_code"
                control={control}
                rules={{ required: "Le code est requis (ex: REQUEST_DOC)" }}
                render={({ field }) => (
                  <Input 
                    {...field} 
                    placeholder="Ex: Support" 
                    // className="uppercase font-mono text-sm"
                  />
                )}
              />
              {errors.case_type_code && (
                <p className="text-red-500 text-xs">{errors.case_type_code.message}</p>
              )}
            </div>

            {/* 2. Titre */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-2">
                 Libellé <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="title"
                control={control}
                rules={{ required: "Le titre est requis" }}
                render={({ field }) => (
                  <Input {...field} placeholder="Ex: Demande de documents" />
                )}
              />
              {errors.title && (
                <p className="text-red-500 text-xs">{errors.title.message}</p>
              )}
            </div>

            {/* 3. Description */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-2">
                Description
              </Label>
              <Controller
                name="description"
                control={control}
                rules={{ required: "Une description est nécessaire" }}
                render={({ field }) => (
                  <Textarea 
                    {...field} 
                    placeholder="Décrivez l'usage de ce type de cas..." 
                    className="h-[100px] resize-none" 
                  />
                )}
              />
              {errors.description && (
                <p className="text-red-500 text-xs">{errors.description.message}</p>
              )}
            </div>

          </form>
        </div>

       <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3 justify-end">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isSubmitting || isCreating}
            type="button"
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="case-type-form" 
            disabled={isSubmitting || isCreating}
            variant="info"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              <Save className="w-4 h-4 mr-2" />
            {(isSubmitting || isCreating) ? "Enregistrement..." : "Créer le type"}
          </Button>

          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}