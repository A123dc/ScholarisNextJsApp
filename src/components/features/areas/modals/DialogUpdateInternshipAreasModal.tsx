"use client";

import React, { useState, useEffect } from "react";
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
  Building2, Users, Mail, Save, Calendar, 
  AlertCircle, Edit, Hash 
} from "lucide-react";
import { IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { Specialty } from "@/constant";
import { Combobox } from "@/components/ui/Combobox";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  site: IUpdateInternshipAreas | null;
  onUpdate: (site: IUpdateInternshipAreas) => void;
}

export function DialogUpdateInternshipAreasModal({ isOpen, onClose, site, onUpdate }: Props) {
  // Local states for split logic
  const [terrainName, setTerrainName] = useState("");
  const [selectedService, setSelectedService] = useState("");
  
  // States for availability (Simplified for update - or you can implement the full generator logic)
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
  } = useForm<IUpdateInternshipAreas>({
    defaultValues: {
      location_id: "",
      name: "",
      capacity: 0,
      contact: "",
      availability: "",
    },
  });

  // --- Initialize Form with Existing Data ---
  useEffect(() => {
    if (site) {
      reset(site);
      
      // Parse "Terrain - Service de Specialité" back into parts
      if (site.name.includes(" - Service de ")) {
        const [tName, sName] = site.name.split(" - Service de ");
        setTerrainName(tName);
        setSelectedService(sName);
      } else {
        setTerrainName(site.name);
      }
    }
  }, [site, reset]);

  // --- Logic for Name Generation: "Terrain - Service" ---
  useEffect(() => {
    if (terrainName && selectedService) {
      const fullName = `${terrainName} - Service de ${selectedService}`;
      setValue("name", fullName);
    }
  }, [terrainName, selectedService, setValue]);

  // --- Availability Logic (Same as Create) ---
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
    const hours = parseInt(timeStr?.split(":")[0] || "0", 10);
    return `${hours}h`;
  };

  useEffect(() => {
    if (startDate && endDate) {
      if (endDate < startDate) {
        setError("availability", {
          type: "manual",
          message: "La date de fin ne peut pas être antérieure.",
        });
      } else {
        clearErrors("availability");
      }

      const finalString = `${formatFrPart(startDate)} - ${formatFrPart(endDate)}, ${formatTimePart(startTime)} - ${formatTimePart(endTime)}`;
      setValue("availability", finalString);
    }
  }, [startDate, endDate, startTime, endTime, setValue, setError, clearErrors]);

  const onSubmit = async (data: IUpdateInternshipAreas) => {
    onUpdate(data);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:max-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-indigo-600" />
            Modifier le terrain de stage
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
                <div className="space-y-1.5 col-span-2">
                  <Label htmlFor="terrain">Terrain (Établissement) *</Label>
                  <Input
                    id="terrain"
                    value={terrainName}
                    onChange={(e) => setTerrainName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="capacity">Capacité *</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="capacity"
                      control={control}
                      rules={{ required: "Requis", min: 1 }}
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
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact">Contact *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="contact"
                      control={control}
                      rules={{ required: "Requis" }}
                      render={({ field }) => <Input {...field} className="pl-9" />}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Disponibilité *
                </h3>
                <div className="grid grid-cols-1 gap-6 p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                  <DateTimePicker date={startDate} time={startTime} onDateChange={setStartDate} onTimeChange={setStartTime} />
                  <DateTimePicker date={endDate} time={endTime} onDateChange={setEndDate} onTimeChange={setEndTime} />
                </div>
                
                {errors.availability && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {errors.availability.message}
                  </div>
                )}
              </div>

              {/* ID Section (Read Only) */}
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200 flex items-center gap-3">
                <span className="text-sm font-mono text-slate-600">ID: {site?.location_id}</span>
              </div>
            </div>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting || !!errors.availability} className="bg-indigo-600">
            <Save className="w-4 h-4 mr-2" />
            {isSubmitting ? "Mise à jour..." : "Mettre à jour"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}









// import React, { useState, useEffect } from "react";
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Edit, Users, Calendar, X } from "lucide-react";
// import { InternshipSite, InternshipSiteFormData } from "@/types/internshipAreaType";

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   site: InternshipSite | null;
//   onUpdate: (site: InternshipSite) => void;
// }

// export function DialogUpdateInternshipAreasModal({ isOpen, onClose, site, onUpdate }: Props) {
//   const [form, setForm] = useState<InternshipSiteFormData | null>(null);

//   useEffect(() => {
//     if (site) setForm({ ...site });
//   }, [site]);

//   if (!form) return null;

//   const handleUpdate = () => {
//     if (form && site) {
//       onUpdate({ ...site, ...form } as InternshipSite);
//       onClose();
//     }
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             <Edit className="w-6 h-6 text-blue-600" /> Modifier : {site?.hospitalName}
//           </DialogTitle>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//             <form className="space-y-4">
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                     <div className="space-y-2">
//                     <Label>Service</Label>
//                     <Input value={form.service} onChange={(e) => setForm({...form, service: e.target.value})} />
//                     </div>
//                     <div className="space-y-2">
//                     <Label>Capacité</Label>
//                     <Input type="number" value={form.capacity} onChange={(e) => setForm({...form, capacity: parseInt(e.target.value)})} />
//                     </div>
//                 </div>

//                 <div className="space-y-4 pt-4 border-t">
//                     <h3 className="text-sm font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-blue-600"/> Contact Superviseur</h3>
//                     <Input value={form.supervisor.name} onChange={(e) => setForm({...form, supervisor: {...form.supervisor, name: e.target.value}})} />
//                     <Input value={form.supervisor.phone} onChange={(e) => setForm({...form, supervisor: {...form.supervisor, phone: e.target.value}})} />
//                 </div>
//             </form>
//         </div>

//         <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//             <div className="flex items-center space-x-3 justify-end">
//                 <Button
//                 type="button"
//                 variant="outline"
//                 onClick={onClose}
//                 >
//                     Annuler
//                 </Button>

//                 <Button 
//                 onClick={handleUpdate} 
//                 className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
//                 >
//                     Enregistrer les modifications
//                 </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }


