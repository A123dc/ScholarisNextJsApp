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
  Building2, Users, Phone, User, Calendar, 
  Info, MapPin, Briefcase, Mail, 
  MapIcon
} from "lucide-react";

import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";

interface DialogUpdateInternshipAreasModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: IGetInternshipAreas | null;
  onUpdate: (data: IUpdateInternshipAreas) => Promise<void>;
  isUpdating?: boolean;
}

export function DialogUpdateInternshipAreasModal({
  isOpen,
  onClose,
  site,
  onUpdate,
  isUpdating = false,
}: DialogUpdateInternshipAreasModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateInternshipAreas>({
    defaultValues: {
      location_code: "",
      location_name: "",
      default_capacity: 0,
      emails: "",
      notes: "",
      availability: "",
      address: "",
      primary_person: {
        person_code: "",
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        occupation: "",
        address: "",
      }
    },
  });

  // Pre-fill form when site data changes (on Edit click)
  useEffect(() => {
    if (site && isOpen) {
      reset({
        location_code: site.location.location_code,
        location_name: site.location.location_name,
        default_capacity: site.location.default_capacity,
        emails: site.location.emails,
        notes: site.location.notes,
        availability: site.location.availability || "",
        address: site.location.address,
        primary_person: site.primary_person ? {
          person_code: site.primary_person.person_code || "",
          first_name: site.primary_person.first_name || "",
          last_name: site.primary_person.last_name || "",
          email: site.primary_person.email || "",
          phone_number: site.primary_person.phone_number || "",
          occupation: site.primary_person.occupation || "",
          address: site.primary_person.address || "",
        } : {
          person_code: "",
          first_name: "",
          last_name: "",
          email: "",
          phone_number: "",
          occupation: "",
          address: "",
        }
      });
    }
  }, [site, isOpen, reset]);

  const onSubmit = async (data: IUpdateInternshipAreas) => {
    if (!site) return;
    // S'assurer que primary_person est inclus avec toutes ses données
    const updateData: IUpdateInternshipAreas = {
      ...data,
      primary_person: data.primary_person ? {
        ...data.primary_person,
        person_code: data.primary_person.person_code || site.primary_person?.person_code || "",
      } : undefined,
    };
    await onUpdate(updateData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open && !isUpdating && !isSubmitting) {
        onClose();
      }
    }}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Modifier le terrain de stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="update-internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* 1. Basic Info */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest  text-gray-800 uppercase flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Détails du Lieu
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5 md:col-span-1">
                  <Label>Nom du terrain <span className="text-red-500">*</span></Label>
                  <Controller
                    name="location_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} />}
                  />
                  {errors.location_name && <p className="text-red-500 text-xs">{errors.location_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>Capacité <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="default_capacity"
                      control={control}
                      render={({ field }) => (
                        <Input type="number" className="pl-9" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                      )}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Localization */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest  text-gray-800 uppercase flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Localisation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label>Emails contact</Label>
                  <Controller
                    name="emails"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="email@hopital.com" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Adresse physique</Label>
                  <Controller
                    name="address"
                    control={control}
                    render={({ field }) => <Input {...field} />}
                  />
                </div>
              </div>
            </section>

            {/* 3. Primary Person (Nested) */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest  text-gray-800 uppercase flex items-center gap-2">
                <User className="w-4 h-4" /> Superviseur
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
                {/* Champ caché pour préserver person_code */}
                <Controller 
                  name="primary_person.person_code" 
                  control={control} 
                  render={({ field }) => <input type="hidden" {...field} />} 
                />
                <div className="space-y-1.5">
                  <Label>Prénom</Label>
                  <Controller name="primary_person.first_name" control={control} render={({ field }) => <Input {...field} />} />
                </div>
                <div className="space-y-1.5">
                  <Label>Nom</Label>
                  <Controller name="primary_person.last_name" control={control} render={({ field }) => <Input {...field} />} />
                </div>
                <div className="space-y-1.5">
                  <Label>Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller name="primary_person.phone_number" control={control} render={({ field }) => <Input className="pl-9" {...field} />} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller name="primary_person.email" control={control} render={({ field }) => <Input className="pl-9" {...field} />} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Address</Label>
                  <div className="relative">
                    <MapIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller name="primary_person.address" control={control} render={({ field }) => <Input className="pl-9" {...field} />} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Poste / Titre</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller name="primary_person.occupation" control={control} render={({ field }) => <Input className="pl-9" {...field} />} />
                  </div>
                </div>

              </div>
            </section>

            {/* 4. Availability String & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest  text-gray-800 uppercase flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Disponibilité
                </h3>
                <Controller
                  name="availability"
                  control={control}
                  render={({ field }) => (
                   <Input 
                      {...field} 
                      // Force null/undefined to be an empty string
                      value={field.value ?? ""} 
                      placeholder="Ex: S1 2026" 
                      className="bg-white border-indigo-100" 
                    />
                  )}
                />
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest  text-gray-800 uppercase flex items-center gap-2">
                  <Info className="w-4 h-4" /> Notes de service
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <Textarea {...field} className="h-[40px] resize-none" />
                  )}
                />
              </section>
            </div>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isSubmitting || isUpdating}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="update-internship-form" 
            disabled={isSubmitting || isUpdating} 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            {(isSubmitting || isUpdating) ? "Mise à jour en cours..." : "Enregistrer les modifications"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}