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
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { User, Mail, Phone, MessageSquare, Info, ShieldCheck, Save } from "lucide-react";
import { IUpdateCase } from "@/types/caseType";

interface DialogUpdateCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: IUpdateCase) => Promise<boolean>;
  initialData?: IUpdateCase | null;
  isUpdating?: boolean;
}

export function DialogUpdateCaseModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  isUpdating = false,
}: DialogUpdateCaseModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateCase>({
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      status_code: "OPEN",
      closed_date: null,
      closed_by: null,
      close_notes: null,
    },
  });

  // Sync initialData with the form when the modal opens
  useEffect(() => {
    if (isOpen && initialData) {
      reset(initialData);
    }
  }, [isOpen, initialData, reset]);

// Inside DialogUpdateCaseModal.tsx

const onSubmit = async (data: IUpdateCase) => {
    // Filter out the "close" fields if the status is NOT "CLOSED" 
    // to prevent the backend from trying to validate them.
    const cleanData = { ...data };
    
    if (data.status_code !== "CLOSED") {
        delete cleanData.closed_date;
        delete cleanData.closed_by;
        delete cleanData.close_notes;
    }

    const isSuccess = await onSave(cleanData);
    if (isSuccess) {
        onClose();
    }
};

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isUpdating && !isSubmitting) {
        onClose();
      }
    }}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Modifier le Dossier
          </DialogTitle>
        </DialogHeader>

       <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form id="update-case-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                         Nom Complet
                    </Label>
                    <Controller
                        name="full_name"
                        control={control}
                        rules={{ required: "Le nom est requis" }}
                        render={({ field }) => (
                            <Input {...field} className="bg-white border-slate-200 focus:ring-blue-500" />
                        )}
                    />
                    {errors.full_name && <p className="text-red-500 text-[10px] italic">{errors.full_name.message}</p>}
                </div>

                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                         Email
                    </Label>
                    <Controller
                        name="email"
                        control={control}
                        rules={{ required: "L'email est requis" }}
                        render={({ field }) => (
                            <Input {...field} type="email" className="bg-white border-slate-200" />
                        )}
                    />
                    {errors.email && <p className="text-red-500 text-[10px] italic">{errors.email.message}</p>}
                </div>
            </div>

            {/* Row 2: Phone & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                         Téléphone
                    </Label>
                    <Controller
                        name="phone"
                        control={control}
                        render={({ field }) => (
                            <Input {...field} className="bg-white border-slate-200" />
                        )}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                         Statut du Dossier
                    </Label>
                    <Controller
                        name="status_code"
                        control={control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                <SelectTrigger className="bg-white border-slate-200">
                                    <SelectValue placeholder="Sélectionner un statut" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ACTIVE">Actif (ACTIVE)</SelectItem>
                                    {/* <SelectItem value="PENDING">En cours (PENDING)</SelectItem> */}
                                    <SelectItem value="CLOSED">Clôturé (CLOSED)</SelectItem>
                                    <SelectItem value="INACTIVE">Inactif (INACTIVE)</SelectItem>
                                     <SelectItem value="PENDING">En attente (PENDING)</SelectItem>
                                    {/* <SelectItem value="ARCHIVED">Archivé (ARCHIVED)</SelectItem> */}
                                </SelectContent>
                            </Select>
                        )}
                    />
                </div>
            </div>

            {/* Row 3: Subject */}
            <div className="space-y-2">
                 <Label className="flex items-center gap-2">Objet de la demande</Label>
                <Controller
                    name="subject"
                    control={control}
                    rules={{ required: "L'objet est requis" }}
                    render={({ field }) => (
                        <Input {...field} className="bg-white border-slate-200" />
                    )}
                />
            </div>

            {/* Row 4: Message */}
            <div className="space-y-2">
                 <Label className="flex items-center gap-2">
                    Message
                </Label>
                <Controller
                    name="message"
                    control={control}
                    rules={{ required: "Le message ne peut pas être vide" }}
                    render={({ field }) => (
                        <Textarea 
                            {...field} 
                            className="h-32 bg-white border-slate-200 resize-none leading-relaxed" 
                        />
                    )}
                />
            </div>

          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
            <Button 
              variant="outline" 
              onClick={onClose} 
              disabled={isSubmitting || isUpdating}
              type="button"
              className="text-slate-500 hover:bg-slate-100"
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              form="update-case-form" 
              disabled={isSubmitting || isUpdating}
              variant="info"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
                <Save className="w-4 h-4 mr-2" />
              {(isSubmitting || isUpdating) ? "Mise à jour..." : "Enregistrer les modifications"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}