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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  UserPlus, Mail, Phone, MapPin, 
  Briefcase, Users, User 
} from "lucide-react";
import { IAddContactPayload } from "@/types/internshipAreaType";
import { RelationshipLabels, RelationshipType } from "@/constant";

interface DialogAddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationCode: string;
  locationName: string;
  onSave: (locationCode: string, data: IAddContactPayload) => Promise<boolean>;
}

export function DialogAddContactModal({
  isOpen,
  onClose,
  locationCode,
  locationName,
  onSave,
}: DialogAddContactModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<IAddContactPayload>({
    defaultValues: {
      relationship_type_code: "EMERGENCY_CONTACT",
      person: {
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        address: "",
        occupation: "",
      },
    },
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: IAddContactPayload) => {
    const success = await onSave(locationCode, data);
    if (success) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Ajouter un contact
          </DialogTitle>
          <p className="text-sm text-slate-500 mt-1">
            Nouveau contact pour : <span className="font-semibold text-indigo-600">{locationName}</span>
          </p>
        </DialogHeader>

 <div className="flex-1 overflow-y-auto p-6">
        <form id="add-contact-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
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
                  <SelectTrigger className="w-full capitalize">
                    <SelectValue placeholder="Choisir le type..." />
                  </SelectTrigger>
                 <SelectContent>
                    {RelationshipType && Object.values(RelationshipType).map((type) => (
                      <SelectItem 
                        key={type} 
                        value={type} // This will send "EMERGENCY_CONTACT"
                      >
                        {RelationshipLabels[type]} {/* This will show "Contact d'urgence" */}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
         </div>

          {/* <div className="relative py-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-500">Informations personnelles</span></div>
          </div> */}

          {/* Person Details */}
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label>Prénom *</Label>
              <Controller
                name="person.first_name"
                control={control}
                rules={{ required: "Requis" }}
                render={({ field }) => <Input {...field} placeholder="Prénom" />}
              />
              {errors.person?.first_name && <p className="text-red-500 text-xs">{errors.person.first_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Nom *</Label>
              <Controller
                name="person.last_name"
                control={control}
                rules={{ required: "Requis" }}
                render={({ field }) => <Input {...field} placeholder="Nom" />}
              />
              {errors.person?.last_name && <p className="text-red-500 text-xs">{errors.person.last_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Mail className="w-3 h-3" /> Email</Label>
              <Controller
                name="person.email"
                control={control}
                render={({ field }) => <Input type="email" {...field} placeholder="martin.kone@example.com" />}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Phone className="w-3 h-3" /> Téléphone</Label>
              <Controller
                name="person.phone_number"
                control={control}
                render={({ field }) => <Input {...field} placeholder="+237..." />}
              />
            </div>

            <div className="space-y-2 md:col-span-1">
              <Label className="flex items-center gap-2"><Briefcase className="w-3 h-3" /> Occupation / Poste</Label>
              <Controller
                name="person.occupation"
                control={control}
                render={({ field }) => <Input {...field} placeholder="Ex: Responsable des stages" />}
              />
            </div>

            <div className="space-y-2 md:col-span-1">
              <Label className="flex items-center gap-2"><MapPin className="w-3 h-3" /> Adresse</Label>
              <Controller
                name="person.address"
                control={control}
                render={({ field }) => <Input {...field} placeholder="Quartier Nord" />}
              />
            </div>
          </div>
        </form>
</div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="add-contact-form" 
            disabled={isSubmitting} 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
            {isSubmitting ? "Enregistrement..." : "Enregistrer le contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}