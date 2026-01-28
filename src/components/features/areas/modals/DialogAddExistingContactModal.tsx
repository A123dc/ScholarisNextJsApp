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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, Search } from "lucide-react";
import { IAddExistingContact } from "@/types/internshipAreaType";
import { RelationshipLabels, RelationshipType } from "@/constant";
import { Input } from "@/components/ui/input";

interface DialogAddExistingContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationCode: string;
  locationName: string;
  personCode: string; // New prop for prefilling
  onSave: (locationCode: string, data: IAddExistingContact) => Promise<boolean>;
}

export function DialogAddExistingContactModal({
  isOpen,
  onClose,
  locationCode,
  locationName,
  personCode,
  onSave,
}: DialogAddExistingContactModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<IAddExistingContact>({
    defaultValues: {
      relationship_type_code:  "EMERGENCY_CONTACT",
      person_code: "",
    },
  });

  useEffect(() => {
  if (isOpen) {
    reset({
      relationship_type_code: "EMERGENCY_CONTACT",
      person_code: personCode, // <--- Pass the prop here!
    });
  }
}, [isOpen, personCode, reset]);

  const onSubmit = async (data: IAddExistingContact) => {
    const success = await onSave(locationCode, data);
    if (success) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Lier un contact existant
          </DialogTitle>
          <div className="text-sm text-slate-500 mt-1">
            <p>Site: <span className="font-semibold text-indigo-600">{locationName}</span></p>
          </div>
        </DialogHeader>

<div className="flex-1 overflow-y-auto p-6">
        <form id="add-existing-contact-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
          {/* Relationship Type */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" /> Type de relation
            </Label>
            <Controller
              name="relationship_type_code"
              control={control}
              rules={{ required: "Requis" }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir le type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {RelationshipType && Object.values(RelationshipType).map((type) => (
                      <SelectItem key={type} value={type}>
                        {RelationshipLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Person Code Field - Usually a searchable select in a real app */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
             Code de la personne
            </Label>
            <Controller
              name="person_code"
              control={control}
              render={({ field }) => (
                <Input 
                  {...field} 
                  readOnly 
                  className="bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed font-mono" 
                />
              )}
            />
            {errors.person_code && <p className="text-red-500 text-xs">{errors.person_code.message}</p>}
          </div>
        </form>
</div>
        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="add-existing-contact-form" 
            disabled={isSubmitting} 
             className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
            {isSubmitting ? "Liaison..." : "Confirmer la liaison"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}