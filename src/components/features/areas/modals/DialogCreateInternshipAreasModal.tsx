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
  Info, Map as MapIcon, Briefcase
} from "lucide-react";

import { ICreateInternshipAreas } from "@/types/internshipAreaType";

interface DialogCreateInternshipAreasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ICreateInternshipAreas) => Promise<boolean>;
  isCreating?: boolean;
}

export function DialogCreateInternshipAreasModal({
  isOpen,
  onClose,
  onSave,
  isCreating = false,
}: DialogCreateInternshipAreasModalProps) {
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ICreateInternshipAreas>({
    defaultValues: {
      location_name: "",
      location_code: "", 
      address: "",
      availability: "", // Now a simple string input
      default_capacity: 0,
      emails: "",
      notes: "",
      is_active: 1,
      primary_person: {
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        occupation: "",
        address: "",
      }
    },
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: ICreateInternshipAreas) => {
    const finalData = {
      ...data,
      location_code: data.location_code || `LOC-${Date.now()}`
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
       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
          {/* <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden"> */}
             <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        {/* <DialogHeader className="p-6 border-b bg-slate-50"> */}
           <DialogTitle className="text-2xl font-bold text-slate-900">
            Nouveau terrain de stage
           </DialogTitle>
         </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
             {/* 1. Identification & Capacity */}
           <section className="space-y-4">
               <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                 <Building2 className="w-4 h-4" /> Information de Base
               </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                 <div className="space-y-1.5 md:col-span-1">
                   <Label>Nom du terrain / Lieu *</Label>
                   <Controller
                    name="location_name"
                    control={control}
                    rules={{ required: "Le nom du terrain est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Clinique Centrale" />}
                  />
                  {errors.location_name && <p className="text-red-500 text-xs">{errors.location_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>Capacité d'accueil *</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="default_capacity"
                      control={control}
                      rules={{ required: "La capacité est requise", min: { value: 1, message: "La capacité doit être supérieure à 0" } }}
                      render={({ field }) => (
                        <Input type="number" className="pl-9" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                      )}
                    />
                    {errors.default_capacity && <p className="text-red-500 text-xs">{errors.default_capacity.message}</p>}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Communication & Address */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <MapIcon className="w-4 h-4" /> Localisation & Contact
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <Label>Emails institutionnels *</Label>
                   <Controller
                    name="emails"
                    control={control}
                    rules={{ required: "L'email est requis" }}
                    render={({ field }) => <Input {...field} placeholder="contact@clinique.example" />}
                  />
                  {errors.emails && <p className="text-red-500 text-xs">{errors.emails.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Adresse physique complète *</Label>
                  <Controller
                    name="address"
                    control={control}
                    rules={{ required: "L'adresse est requise" }}
                    render={({ field }) => <Input {...field} placeholder="Av. de la Santé, Ville" />}
                  />
                  {errors.address && <p className="text-red-500 text-xs">{errors.address.message}</p>}
                </div>
               </div>
            </section>

            {/* 3. Primary Person (Supervisor) */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <User className="w-4 h-4" /> Contact (Superviseur) Principal
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
                <div className="space-y-1.5">
                  <Label>Prénom *</Label>
                  <Controller
                    name="primary_person.first_name"
                    control={control}
                    rules={{ required: "Le prénom est requis" }}
                    render={({ field }) => <Input {...field} />}
                  />
                  {errors.primary_person?.first_name && <p className="text-red-500 text-xs">{errors.primary_person.first_name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Nom *</Label>
                  <Controller
                    name="primary_person.last_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} />}
                  />
                  {errors.primary_person?.last_name && <p className="text-red-500 text-xs">{errors.primary_person.last_name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Poste / Titre *</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="primary_person.occupation"
                      control={control}
                      rules={{ required: "Le poste est requis" }}
                      render={({ field }) => <Input className="pl-9" {...field} placeholder="Ex: Médecin Chef" />}
                    />
                  </div>
                  {errors.primary_person?.occupation && <p className="text-red-500 text-xs">{errors.primary_person.occupation.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Téléphone Direct *</Label>
                   <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                   <Controller
                      name="primary_person.phone_number"
                      control={control}
                      rules={{ required: "Le téléphone est requis" }}
                      render={({ field }) => <Input className="pl-9" {...field} placeholder="+237..." />}
                    />
                  </div>
                  {errors.primary_person?.phone_number && <p className="text-red-500 text-xs">{errors.primary_person.phone_number.message}</p>}
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <Label>Email Direct *</Label>
                  <Controller
                    name="primary_person.email"
                    control={control}
                    rules={{ required: "L'email est requis", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Format d'email invalide" } }}
                    render={({ field }) => <Input type="email" {...field} placeholder="alice.durand@example.com" />}
                  />
                  {errors.primary_person?.email && <p className="text-red-500 text-xs">{errors.primary_person.email.message}</p>}
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <Label>Address *</Label>
                  <div className="relative">
                    <MapIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Controller
                      name="primary_person.address"
                      control={control}
                      rules={{ required: "L'adresse est requise" }}
                      render={({ field }) => (
                        <Input 
                          className="pl-9" 
                          {...field} 
                          placeholder="Quartier Centre" 
                        />
                      )}
                    />
                  </div>
                  {errors.primary_person?.address && <p className="text-red-500 text-xs">{errors.primary_person.address.message}</p>}
                </div>
              </div>
            </section>

            {/* 4. Availability & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
             <section className="space-y-4">
                  <div className="space-y-1.5  md:col-span-1">
                    <Label>Disponibilité *</Label>
                    <Controller
                      name="availability"
                      control={control}
                      rules={{ required: "Requis" }}
                      render={({ field }) => (
                        <Input 
                          {...field} 
                          placeholder="Ex: S1 2026, ou Septembre à Décembre" 
                          className="bg-white"
                        />
                      )}
                    />
                    {errors.availability && (
                      <p className="text-red-500 text-xs mt-1">{errors.availability.message}</p>
                    )}
                  </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                  <Info className="w-4 h-4" /> Notes
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <Textarea {...field} placeholder="Notes ou prérequis spécifiques..." className="h-[145px] resize-none" />
                  )}
                />
              </section>
            </div>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isSubmitting || isCreating}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="internship-form" 
            disabled={isSubmitting || isCreating || Object.keys(errors).length > 0}   
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            {(isSubmitting || isCreating) ? "Création en cours..." : "Enregistrer le terrain"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}






// "use client";

// import React, { useEffect, useState } from "react";
// import { useForm, Controller } from "react-hook-form";
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import {  
//   Building2, Users, Phone, User, Calendar,  
//   AlertCircle, Info, Map as MapIcon, Briefcase
// } from "lucide-react";

// import { ICreateInternshipAreas } from "@/types/internshipAreaType";
// import { DateTimePicker } from "@/components/ui/DateTimePicker";

// interface DialogCreateInternshipAreasModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSave: (data: ICreateInternshipAreas) => Promise<boolean>;
// }

// export function DialogCreateInternshipAreasModal({
//   isOpen,
//   onClose,
//   onSave,
// }: DialogCreateInternshipAreasModalProps) {
  
//   // Local states for availability string construction
//   const [startDate, setStartDate] = useState<Date | undefined>(new Date());
//   const [endDate, setEndDate] = useState<Date | undefined>(new Date());
//   const [startTime, setStartTime] = useState<string>("08:00:00");
//   const [endTime, setEndTime] = useState<string>("16:00:00");

//   const {
//     handleSubmit,
//     control,
//     reset,
//     setValue,
//     setError,
//     clearErrors,
//     formState: { errors, isSubmitting },
//   } = useForm<ICreateInternshipAreas>({
//     defaultValues: {
//       location_name: "",
//       location_code: "", // Removed from UI, handled in payload
//       address: "",
//       availability: "",
//       default_capacity: 0,
//       emails: "",
//       notes: "",
//       is_active: 1,
//       primary_person: {
//         first_name: "",
//         last_name: "",
//         email: "",
//         phone_number: "",
//         occupation: "",
//         address: "",
//       }
//     },
//   });

//   // --- Availability Logic ---
//   const formatFrPart = (date: Date | undefined) => {
//     if (!date) return "";
//     const str = new Intl.DateTimeFormat("fr-FR", {
//       weekday: "short",
//       day: "numeric",
//       month: "short",
//     }).format(date);
//     return str.charAt(0).toUpperCase() + str.slice(1);
//   };

//   const formatTimePart = (timeStr: string) => {
//     const parts = timeStr.split(":");
//     return `${parts[0]}h${parts[1] !== "00" ? parts[1] : ""}`;
//   };

//   useEffect(() => {
//     if (startDate && endDate) {
//       if (endDate < startDate) {
//         setError("availability", {
//           type: "manual",
//           message: "La date de fin ne peut pas être antérieure à la date de début.",
//         });
//       } else {
//         clearErrors("availability");
//         const finalString = `${formatFrPart(startDate)} au ${formatFrPart(endDate)}, ${formatTimePart(startTime)} - ${formatTimePart(endTime)}`;
//         setValue("availability", finalString);
//       }
//     }
//   }, [startDate, endDate, startTime, endTime, setValue, setError, clearErrors]);

//   useEffect(() => {
//     if (isOpen) reset();
//   }, [isOpen, reset]);

//   const onSubmit = async (data: ICreateInternshipAreas) => {
//     // Generate or assign the location_code here before sending to onSave
//     // If the backend generates it, you can leave it as an empty string or a placeholder
//     const finalData = {
//       ...data,
//       location_code: data.location_code || `LOC-${Date.now()}` // Example auto-gen if needed
//     };

//     const isSuccess = await onSave(finalData);
//     if (isSuccess) {
//       onClose();
//     }
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
//          {/* <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden"> */}
//             <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//         {/* <DialogHeader className="p-6 border-b bg-slate-50"> */}
//           <DialogTitle className="text-2xl font-bold text-slate-900">
//             Nouveau terrain de stage
//           </DialogTitle>
//         </DialogHeader>

//         <div className="flex-1 overflow-y-auto p-6">
//           <form id="internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
//             {/* 1. Identification & Capacity */}
//             <section className="space-y-4">
//               <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
//                 <Building2 className="w-4 h-4" /> Information de Base
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
//                 <div className="space-y-1.5 md:col-span-1">
//                   <Label>Nom du terrain / Lieu *</Label>
//                   <Controller
//                     name="location_name"
//                     control={control}
//                     rules={{ required: "Requis" }}
//                     render={({ field }) => <Input {...field} placeholder="Ex: Service de Chirurgie A" />}
//                   />
//                   {errors.location_name && <p className="text-red-500 text-xs">{errors.location_name.message}</p>}
//                 </div>

//                 <div className="space-y-1.5">
//                   <Label>Capacité d'accueil *</Label>
//                   <div className="relative">
//                     <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
//                     <Controller
//                       name="default_capacity"
//                       control={control}
//                       rules={{ required: "Requis", min: 1 }}
//                       render={({ field }) => (
//                         <Input type="number" className="pl-9" {...field} onChange={e => field.onChange(Number(e.target.value))} />
//                       )}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </section>

//             {/* 2. Communication & Address */}
//             <section className="space-y-4">
//               <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
//                 <MapIcon className="w-4 h-4" /> Localisation & Contact
//               </h3>
//               <div className="grid grid-cols-1 gap-4">
//                 <div className="space-y-1.5">
//                   <Label>Emails institutionnels</Label>
//                   <Controller
//                     name="emails"
//                     control={control}
//                     render={({ field }) => <Input {...field} placeholder="hopital@domaine.cm" />}
//                   />
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Adresse physique complète</Label>
//                   <Controller
//                     name="address"
//                     control={control}
//                     render={({ field }) => <Input {...field} placeholder="Quartier, Rue, BP..." />}
//                   />
//                 </div>
//               </div>
//             </section>

//             {/* 3. Primary Person (Supervisor) */}
//             <section className="space-y-4">
//               <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
//                 <User className="w-4 h-4" /> Superviseur Principal
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
//                 <div className="space-y-1.5">
//                   <Label>Prénom</Label>
//                   <Controller
//                     name="primary_person.first_name"
//                     control={control}
//                     render={({ field }) => <Input {...field} />}
//                   />
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Nom</Label>
//                   <Controller
//                     name="primary_person.last_name"
//                     control={control}
//                     render={({ field }) => <Input {...field} />}
//                   />
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Poste / Titre</Label>
//                   <div className="relative">
//                     <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
//                     <Controller
//                       name="primary_person.occupation"
//                       control={control}
//                       render={({ field }) => <Input className="pl-9" {...field} placeholder="Ex: Médecin Chef" />}
//                     />
//                   </div>
//                 </div>
//                 <div className="space-y-1.5">
//                   <Label>Téléphone Direct</Label>
//                   <div className="relative">
//                     <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
//                     <Controller
//                       name="primary_person.phone_number"
//                       control={control}
//                       render={({ field }) => <Input className="pl-9" {...field} />}
//                     />
//                   </div>
//                 </div>
//                 <div className="space-y-1.5 md:col-span-1">
//                   <Label>Email Direct</Label>
//                   <Controller
//                     name="primary_person.email"
//                     control={control}
//                     render={({ field }) => <Input type="email" {...field} />}
//                   />
//                 </div>
//                 <div className="space-y-1.5 md:col-span-1">
//                   <Label>Address</Label>
//                   <div className="relative">
//                     <MapIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
//                     <Controller
//                       name="primary_person.address"
//                       control={control}
//                       render={({ field }) => (
//                         <Input 
//                           className="pl-9" 
//                           {...field} 
//                           placeholder="Bureau, Étage, or specific location..." 
//                         />
//                       )}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </section>

//             {/* 4. Availability & Notes */}
//             <div className="grid grid-cols-1 md:grid-cols-1 gap-8">
//               <section className="space-y-4">
//                 <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
//                   <Calendar className="w-4 h-4" /> Période de Disponibilité
//                 </h3>
//                 <div className="p-4 rounded-lg border bg-slate-50 space-y-4">
//                   <DateTimePicker date={startDate} time={startTime} onDateChange={setStartDate} onTimeChange={setStartTime} />
//                   <DateTimePicker date={endDate} time={endTime} onDateChange={setEndDate} onTimeChange={setEndTime} />
                  
//                   {errors.availability && (
//                     <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 p-2 rounded">
//                       <AlertCircle className="w-3 h-3" /> {errors.availability.message}
//                     </div>
//                   )}
//                 </div>
//               </section>

//               <section className="space-y-4">
//                 <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
//                   <Info className="w-4 h-4" /> Notes
//                 </h3>
//                 <Controller
//                   name="notes"
//                   control={control}
//                   render={({ field }) => (
//                     <Textarea {...field} placeholder="Notes ou prérequis spécifiques..." className="h-[145px] resize-none" />
//                   )}
//                 />
//               </section>
//             </div>
//           </form>
//         </div>

//         <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
//           <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
//           <Button type="submit" form="internship-form" disabled={isSubmitting || !!errors.availability} className="bg-indigo-600 hover:bg-indigo-700">
//             {isSubmitting ? "Création..." : "Enregistrer le terrain"}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }







