"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Building2, Users, Mail, Save, Phone, MapPin, 
  User, Calendar, AlertCircle, Info, Map as MapIcon
} from "lucide-react";

import { ICreateInternshipAreas } from "@/types/internshipAreaType";
import { Combobox, Option } from "@/components/ui/Combobox";
import { useFactorizedProgramStore } from "@/store/programStore";
import { DateTimePicker } from "@/components/ui/DateTimePicker";

interface DialogCreateInternshipAreasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ICreateInternshipAreas) => Promise<boolean>;
}

export function DialogCreateInternshipAreasModal({
  isOpen,
  onClose,
  onSave,
}: DialogCreateInternshipAreasModalProps) {
  const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();

  // Local states for availability logic
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(new Date());
  const [startTime, setStartTime] = useState<string>("08:00:00");
  const [endTime, setEndTime] = useState<string>("16:00:00");

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ICreateInternshipAreas>({
    defaultValues: {
      hospital_name: "",
      service_name: "",
      capacity: 0,
      contact: "",
      availability: "",
      supervisor_name: "",
      supervisor_email: "",
      supervisor_phone: "",
      address: "",
      city: "",
      region: "",
      notes: "",
      is_active: 1,
    },
  });

  // Fetch programs if empty
  useEffect(() => {
    if (isOpen && factorizedPrograms.length === 0) {
      fetchPrograms();
    }
  }, [isOpen, factorizedPrograms.length, fetchPrograms]);

  // Map programs to options for Combobox
  // Inside DialogCreateInternshipAreasModal.tsx

const specialtyOptions: Option[] = useMemo(() => {
  return factorizedPrograms.map((fp) => ({
    // The text the user sees
    label: fp.program.program_name, 
    // The unique ID (this fixes the duplicate key error)
    value: fp.program.program_code, 
  }));
}, [factorizedPrograms]);

  // --- Availability Logic ---
  const formatFrPart = (date: Date | undefined) => {
    if (!date) return "";
    const str = new Intl.DateTimeFormat("fr-FR", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(date);
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const formatTimePart = (timeStr: string) => {
    const parts = timeStr.split(":");
    return `${parts[0]}h${parts[1] !== "00" ? parts[1] : ""}`;
  };

  useEffect(() => {
    if (startDate && endDate) {
      if (endDate < startDate) {
        setError("availability", {
          type: "manual",
          message: "La date de fin ne peut pas être antérieure à la date de début.",
        });
      } else {
        clearErrors("availability");
        const finalString = `${formatFrPart(startDate)} au ${formatFrPart(endDate)}, ${formatTimePart(startTime)} - ${formatTimePart(endTime)}`;
        setValue("availability", finalString);
      }
    }
  }, [startDate, endDate, startTime, endTime, setValue, setError, clearErrors]);

  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: ICreateInternshipAreas) => {
  // Find the program that matches the selected code to get its actual name
  const selectedProgram = factorizedPrograms.find(
    (fp) => fp.program.program_code === data.service_name
  );

  const finalData = {
    ...data,
    // Replace the code with the actual name for the backend
    service_name: selectedProgram ? selectedProgram.program.program_name : data.service_name,
  };

  const isSuccess = await onSave(finalData);
  if (isSuccess) {
    onClose();
  }
};

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:max-w-4xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b bg-slate-50">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Nouveau terrain de stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* 1. Hospital & Service */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Structure & Service
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label>Nom de l'établissement *</Label>
                  <Controller
                    name="hospital_name"
                    control={control}
                    rules={{ required: "Requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Hôpital Central" />}
                  />
                  {errors.hospital_name && <p className="text-red-500 text-xs">{errors.hospital_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>Service / Spécialité *</Label>
                  <Controller
                    name="service_name"
                    control={control}
                    rules={{ required: "Sélectionnez un service" }}
                    render={({ field }) => (
                      <Combobox
                        options={specialtyOptions}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Choisir une spécialité..."
                      />
                    )}
                  />
                  {errors.service_name && <p className="text-red-500 text-xs">{errors.service_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>Capacité d'accueil *</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="capacity"
                      control={control}
                      rules={{ required: "Requis", min: 1 }}
                      render={({ field }) => (
                        <Input type="number" className="pl-9" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Contact (Bureau/Secrétariat)</Label>
                  <Controller
                    name="contact"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Ex: Secrétariat Chirurgie" />}
                  />
                </div>
              </div>
            </section>

            {/* 2. Geography */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <MapIcon className="w-4 h-4" /> Localisation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label>Région *</Label>
                  <Controller
                    name="region"
                    control={control}
                    rules={{ required: "Requis" }}
                    render={({ field }) => <Input {...field} placeholder="Centre" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ville *</Label>
                  <Controller
                    name="city"
                    control={control}
                    rules={{ required: "Requis" }}
                    render={({ field }) => <Input {...field} placeholder="Yaoundé" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Adresse précise</Label>
                  <Controller
                    name="address"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Rue 12, Quartier..." />}
                  />
                </div>
              </div>
            </section>

            {/* 3. Supervisor */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <User className="w-4 h-4" /> Superviseur
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label>Nom complet</Label>
                  <Controller
                    name="supervisor_name"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Dr. Kamga" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Controller
                    name="supervisor_email"
                    control={control}
                    render={({ field }) => <Input type="email" {...field} placeholder="email@hopital.cm" />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Téléphone</Label>
                  <Controller
                    name="supervisor_phone"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="+237..." />}
                  />
                </div>
              </div>
            </section>

            {/* 4. Availability & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Disponibilité
                </h3>
                <div className="p-4 rounded-lg border bg-slate-50 space-y-4">
                  <DateTimePicker date={startDate} time={startTime} onDateChange={setStartDate} onTimeChange={setStartTime} />
                  <DateTimePicker date={endDate} time={endTime} onDateChange={setEndDate} onTimeChange={setEndTime} />
                  
                  {errors.availability && (
                    <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 p-2 rounded">
                      <AlertCircle className="w-3 h-3" /> {errors.availability.message}
                    </div>
                  )}
                  {/* <div className="text-[10px] text-slate-500 italic mt-2">
                    Aperçu: {control._formValues.availability}
                  </div> */}
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                  <Info className="w-4 h-4" /> Notes additionnelles
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <Textarea {...field} placeholder="Précisez les prérequis ou détails particuliers..." className="h-[145px] resize-none" />
                  )}
                />
              </section>
            </div>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
          <Button type="submit" form="internship-form" disabled={isSubmitting || !!errors.availability} className="bg-indigo-600 hover:bg-indigo-700">
            {isSubmitting ? "Enregistrement..." : "Créer le terrain"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}