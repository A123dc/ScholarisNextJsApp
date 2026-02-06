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
import { 
  UserCircle2, 
  Fingerprint,
  Info
} from "lucide-react";

import { ILinkExistingPersonRequest } from "@/types/internshipAreaType";

interface DialogLinkExistingPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Uses the new linkExistingPrimaryPerson action
  onSave: (data: ILinkExistingPersonRequest) => Promise<boolean>;
  // Optional: pass the current code to pre-fill
  currentPersonCode?: string | null;
}

export function DialogLinkExistingPersonModal({
  isOpen,
  onClose,
  onSave,
  currentPersonCode,
}: DialogLinkExistingPersonModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ILinkExistingPersonRequest>({
    defaultValues: {
      person_code: "",
    },
  });

  // Sync internal state when modal opens
  useEffect(() => {
    if (isOpen) {
      reset({ person_code: currentPersonCode || "" });
    }
  }, [isOpen, reset, currentPersonCode]);

  const onSubmit = async (data: ILinkExistingPersonRequest) => {
    const isSuccess = await onSave(data);
    if (isSuccess) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Lier un Contact Principal (Superviseur)
          </DialogTitle>
          <p className="text-sm text-slate-500 mt-1">
            Assigner une personne ressource existante via son code unique.
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="link-person-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <section className="space-y-4">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-indigo-600 uppercase flex items-center gap-2">
                <Fingerprint className="w-4 h-4" /> Identification
              </h3>
              
              <div className="space-y-1.5">
                <Label htmlFor="person_code">Code de la Personne (Person Code) *</Label>
                <div className="relative">
                  <Controller
                    name="person_code"
                    control={control}
                    rules={{ 
                      required: "Le code de la personne est requis",
                      minLength: { value: 3, message: "Code trop court" }
                    }}
                    render={({ field }) => (
                      <Input 
                        {...field} 
                        id="person_code" 
                        placeholder="Ex: PER-2024-001" 
                        className={errors.person_code ? "border-red-500 shadow-sm" : ""}
                      />
                    )}
                  />
                </div>
                {errors.person_code ? (
                  <p className="text-red-500 text-[10px] font-medium">{errors.person_code.message}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Info className="w-3 h-3" /> Entrez le code unique du contact déjà enregistré.
                  </p>
                )}
              </div>
            </section>

            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
                <p className="text-xs text-blue-700 leading-relaxed">
                    <strong>Note:</strong> Cette action remplacera le contact Principal (superviseur) actuel par la personne correspondant à ce code dans le système.
                </p>
            </div>
          </form>
        </div>

       <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button 
            variant="ghost" 
            onClick={onClose} 
            disabled={isSubmitting}
            className="text-slate-500 hover:text-slate-700"
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="link-person-form" 
            disabled={isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
            {isSubmitting ? "Liaison..." : "Lier le contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}