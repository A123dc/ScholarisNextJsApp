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
  Phone, User, Mail, Briefcase, MapPin, 
  UserCircle2, ShieldCheck 
} from "lucide-react";

import { IUpdatePrimaryPersonRequest, IPersonPatch } from "@/types/internshipAreaType";

interface DialogChangePrimaryPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  // This uses the action we created previously
  onSave: (data: IUpdatePrimaryPersonRequest) => Promise<boolean>;
  // Optional: pass existing data to pre-fill the form
  currentPerson?: IPersonPatch | null;
}

export function DialogChangeNewPrimaryPersonModal({
  isOpen,
  onClose,
  onSave,
  currentPerson,
}: DialogChangePrimaryPersonModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUpdatePrimaryPersonRequest>({
    defaultValues: {
      person: {
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        occupation: "",
        address: "",
      }
    },
  });

  // Pre-fill form if currentPerson is provided, otherwise reset
  useEffect(() => {
    if (isOpen) {
      if (currentPerson) {
        reset({ person: currentPerson });
      } else {
        reset();
      }
    }
  }, [isOpen, reset, currentPerson]);

  const onSubmit = async (data: IUpdatePrimaryPersonRequest) => {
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
            Changer le Contact Principal (Superviseur)
          </DialogTitle>
          <p className="text-sm text-slate-500 mt-1">
            Modifier les coordonnées de la personne ressource principale.
          </p>
        </DialogHeader>

       <div className="flex-1 overflow-y-auto p-6">
          <form id="change-person-form" onSubmit={handleSubmit(onSubmit)}  className="space-y-6">
            
            <section className="space-y-4">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-indigo-600 uppercase flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" /> Identité & Fonction
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="first_name">Prénom *</Label>
                  <Controller
                    name="person.first_name"
                    control={control}
                    rules={{ required: "Le prénom est requis" }}
                    render={({ field }) => <Input {...field} id="first_name" placeholder="Pierre" />}
                  />
                  {errors.person?.first_name && (
                    <p className="text-red-500 text-[10px] font-medium">{errors.person.first_name.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="last_name">Nom *</Label>
                  <Controller
                    name="person.last_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} id="last_name" placeholder="Ngassa" />}
                  />
                  {errors.person?.last_name && (
                    <p className="text-red-500 text-[10px] font-medium">{errors.person.last_name.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="occupation">Poste occupé *</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Controller
                    name="person.occupation"
                    control={control}
                    rules={{ required: "L'occupation est requise" }}
                    render={({ field }) => (
                      <Input className="pl-9" {...field} id="occupation" placeholder="Chef de service" />
                    )}
                  />
                </div>
                {errors.person?.occupation && (
                  <p className="text-red-500 text-[10px] font-medium">{errors.person.occupation.message}</p>
                )}
              </div>
            </section>

            <section className="space-y-4 pt-2">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-indigo-600 uppercase flex items-center gap-2">
                <Mail className="w-4 h-4" /> Coordonnées de Contact
              </h3>

              <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Professionnel *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="person.email"
                      control={control}
                      rules={{ 
                        required: "Email requis",
                        pattern: { value: /^\S+@\S+$/i, message: "Email invalide" }
                      }}
                      render={({ field }) => (
                        <Input className="pl-9 bg-white" type="email" {...field} id="email" placeholder="pierre.ngassa@example.com" />
                      )}
                    />
                  </div>
                  {errors.person?.email && (
                    <p className="text-red-500 text-[10px] font-medium">{errors.person.email.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="person.phone_number"
                      control={control}
                      render={({ field }) => (
                        <Input className="pl-9 bg-white" {...field} id="phone" placeholder="+237..." />
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="address">Adresse Locale</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="person.address"
                      control={control}
                      render={({ field }) => (
                        <Input className="pl-9 bg-white" {...field} id="address" placeholder="Quartier Sud" />
                      )}
                    />
                  </div>
                </div>
              </div>
            </section>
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
            form="change-person-form" 
            disabled={isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
            {isSubmitting ? "Mise à jour..." : "Mettre à jour"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}