"use client";

import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Users, Mail, Save, Calendar, AlertCircle, Stethoscope } from "lucide-react";
import { ICreateInternshipAreas } from "@/types/internshipAreaType";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { Specialty } from "@/constant";
import { Combobox } from "@/components/ui/Combobox";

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
  // Local states for split name and availability logic
  const [terrainName, setTerrainName] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());
  const [endDate, setEndDate] = useState<Date | undefined>(new Date());
  const [startTime, setStartTime] = useState<string>("06:00:00");
  const [endTime, setEndTime] = useState<string>("15:00:00");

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
      name: "",
      capacity: 0,
      contact: "",
      availability: "",
    },
  });

  // --- Logic for Name Generation: "Terrain - Service" ---
  useEffect(() => {
    if (terrainName && selectedService) {
      const fullName = `${terrainName} - Service de ${selectedService}`;
      setValue("name", fullName);
    } else {
      setValue("name", ""); 
    }
  }, [terrainName, selectedService, setValue]);

  // --- Logic for Availability String ---
  const formatFrPart = (date: Date | undefined) => {
    if (!date) return "";
    const str = new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
    return (str.charAt(0).toUpperCase() + str.slice(1)).replace(".", "");
  };

  const formatTimePart = (timeStr: string) => {
    const hours = parseInt(timeStr.split(":")[0], 10);
    return `${hours}h`;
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
      }

      const startStr = formatFrPart(startDate);
      const endStr = formatFrPart(endDate);
      const timeRange = `${formatTimePart(startTime)} - ${formatTimePart(endTime)}`;
      const finalString = `${startStr} - ${endStr}, ${timeRange}`;
      setValue("availability", finalString);
    }
  }, [startDate, endDate, startTime, endTime, setValue, setError, clearErrors]);

  const onSubmit = async (data: ICreateInternshipAreas) => {
    // Basic validation for name parts
    if (!terrainName || !selectedService) {
      setError("name", { type: "manual", message: "Le terrain et le service sont requis." });
      return;
    }

    const isSuccess = await onSave(data);
    if (isSuccess) {
      handleClose();
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    reset();
    setTerrainName("");
    setSelectedService("");
    setStartDate(new Date());
    setEndDate(new Date());
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="md:max-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Nouveau terrain de stage
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Nom
              </h3>

              <div className="grid gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
                {/* Terrain Input */}
                <div className="space-y-1.5 col-span-2">
                  <Label htmlFor="terrain">Terrain (Établissement) *</Label>
                  <Input
                    id="terrain"
                    placeholder="Ex: CHU de Yaoundé"
                    value={terrainName}
                    onChange={(e) => setTerrainName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Service ComboBox (Select) */}
                <div className="space-y-1.5 col-span-2">
                  <Label>Service (Spécialité) *</Label>
                  <Combobox
                    options={[
                      { value: "Tous", label: "Toutes spécialités" },
                      ...Object.values(Specialty).map((spec) => ({ value: spec, label: spec })),
                    ]}
                    value={selectedService}
                    onChange={setSelectedService}
                    placeholder="Sélectionner un service"
                    className="bg-white"
                    disabled={isSubmitting}
                  />
                </div>

                {/* Hidden Field for Form Submission */}
                <Controller
                  name="name"
                  control={control}
                  rules={{ required: "L'identification complète est requise" }}
                  render={({ field }) => <input type="hidden" {...field} />}
                />
                {errors.name && <p className="text-red-500 text-xs col-span-2">{errors.name.message}</p>}
              </div>

              {/* Other Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2">
                  <Label htmlFor="capacity">Capacité *</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="capacity"
                      control={control}
                      rules={{
                        required: "La capacité est requise",
                        min: { value: 1, message: "La capacité minimale est 1" },
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="number"
                          className="pl-9"
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      )}
                    />
                  </div>
                  {errors.capacity && (
                    <p className="text-red-500 text-xs col-span-2">{errors.capacity.message}</p>
                  )}
                </div>

                <div className="space-y-1.5 col-span-2">
                  <Label htmlFor="contact">Contact *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="contact"
                      control={control}
                      rules={{ required: "Le contact est requis" }}
                      render={({ field }) => <Input {...field} className="pl-9" placeholder="Email ou Tel" />}
                    />
                  </div>
                   {errors.contact && (
                      <p className="text-red-500 text-xs col-span-2">{errors.contact.message}</p>
                    )}
                </div>
              </div>

              {/* Availability Section */}
              <div className="space-y-4 pt-4">
                <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Disponibilité *
                </h3>
                <div className="grid grid-cols-1 gap-6 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <DateTimePicker date={startDate} time={startTime} onDateChange={setStartDate} onTimeChange={setStartTime} />
                  <DateTimePicker date={endDate} time={endTime} onDateChange={setEndDate} onTimeChange={setEndTime} />
                </div>

                <Controller
                  name="availability"
                  control={control}
                  render={({ field }) => <input type="hidden" {...field} />}
                />

                {errors.availability && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <p className="text-sm font-medium">{errors.availability.message}</p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50">
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Annuler</Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting || !!errors.availability} className="bg-indigo-600">
            <Save className="w-4 h-4 mr-2" />
            {isSubmitting ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}