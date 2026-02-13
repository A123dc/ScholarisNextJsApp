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
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Modifier le terrain de stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="update-internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* 1. Basic Info */}
            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Détails du Lieu
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5 md:col-span-1">
                  <Label>Nom du terrain *</Label>
                  <Controller
                    name="location_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} />}
                  />
                  {errors.location_name && <p className="text-red-500 text-xs">{errors.location_name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label>Capacité *</Label>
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
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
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
              <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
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
                <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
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
                <h3 className="text-sm font-bold tracking-widest text-indigo-600 uppercase flex items-center gap-2">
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

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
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















// "use client";

// import React, { useEffect, useState, useMemo } from "react";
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
//   Building2, Users, Mail, Save, Calendar, 
//   Edit, MapPin, UserCog, Phone, Info,
//   Hash, AlertCircle
// } from "lucide-react";
// import { IUpdateInternshipAreas } from "@/types/internshipAreaType";
// import { Combobox, Option } from "@/components/ui/Combobox";
// import { DateTimePicker } from "@/components/ui/DateTimePicker";
// import { useFactorizedProgramStore } from "@/store/programStore";

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   site: IUpdateInternshipAreas | null;
//   onUpdate: (data: IUpdateInternshipAreas, id: string) => void;
// }

// export function DialogUpdateInternshipAreasModal({ isOpen, onClose, site, onUpdate }: Props) {
//   const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();

//   // --- Availability Logic States ---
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
//     formState: { isSubmitting, errors },
//   } = useForm<IUpdateInternshipAreas>({
//     defaultValues: {
//       location_id: "",
//       hospital_name: "",
//       service_name: "",
//       capacity: 0,
//       contact: "",
//       supervisor_name: "",
//       supervisor_email: "",
//       supervisor_phone: "",
//       availability: "",
//       city: "",
//       region: "",
//       address: "",
//       notes: ""
//     },
//   });

//   const parseAvailability = (text: string | null | undefined) => {
//   if (!text) return null;

//   try {
//     // 1. Extract Time (HHhMM)
//     const timeMatch = text.match(/(\d{2})h(\d{2})?.*-.*(\d{2})h(\d{2})?/);
//     let startT = "08:00:00";
//     let endT = "16:00:00";

//     if (timeMatch) {
//       const sh = timeMatch[1].padStart(2, '0');
//       const sm = (timeMatch[2] || "00").padStart(2, '0');
//       const eh = timeMatch[3].padStart(2, '0');
//       const em = (timeMatch[4] || "00").padStart(2, '0');
//       startT = `${sh}:${sm}:00`;
//       endT = `${eh}:${em}:00`;
//     }

//     // 2. Extract Dates
//     // Pattern matches: "19 janv." and "21 janv."
//     const dateMatches = text.match(/(\d{1,2})\s([a-zéû.]+)/gi);
    
//     const monthMap: { [key: string]: number } = {
//       'janv.': 0, 'févr.': 1, 'mars': 2, 'avr.': 3, 'mai': 4, 'juin': 5,
//       'juil.': 6, 'août': 7, 'sept.': 8, 'oct.': 9, 'nov.': 10, 'déc.': 11
//     };

//     let startD = new Date();
//     let endD = new Date();

//     if (dateMatches && dateMatches.length >= 2) {
//       const currentYear = new Date().getFullYear();
      
//       const parsePart = (part: string) => {
//         const [day, mon] = part.split(' ');
//         const monthIndex = monthMap[mon.toLowerCase()] ?? 0;
//         return new Date(currentYear, monthIndex, parseInt(day));
//       };

//       startD = parsePart(dateMatches[0]);
//       endD = parsePart(dateMatches[1]);
//     }

//     return { startD, endD, startT, endT };
//   } catch (e) {
//     console.error("Parsing error", e);
//     return null;
//   }
// };

//   // Fetch programs for the combobox
//   useEffect(() => {
//     if (isOpen && factorizedPrograms.length === 0) {
//       fetchPrograms();
//     }
//   }, [isOpen, factorizedPrograms.length, fetchPrograms]);

//   // Sync form with site data
//   useEffect(() => {
//   if (site) {
//     // 1. Reset form values
//     reset(site);

//     // 2. Sync Local States for Pickers
//     if (site.availability) {
//       const parsed = parseAvailability(site.availability);
//       if (parsed) {
//         setStartDate(parsed.startD);
//         setEndDate(parsed.endD);
//         setStartTime(parsed.startT);
//         setEndTime(parsed.endT);
//       }
//     }
//   }
// }, [site, reset]);

//   const specialtyOptions: Option[] = useMemo(() => {
//     return factorizedPrograms.map((fp) => ({
//       label: fp.program.program_name, 
//       value: fp.program.program_code, 
//     }));
//   }, [factorizedPrograms]);

//   // --- Availability Formatter Logic ---
//   const formatFrPart = (date: Date | undefined) => {
//     if (!date) return "";
//     const str = new Intl.DateTimeFormat("fr-FR", {
//       weekday: "short", day: "numeric", month: "short",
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

//   const onSubmit = async (data: IUpdateInternshipAreas) => {
//     // Resolve program code to name
//     const selectedProgram = factorizedPrograms.find(
//       (fp) => fp.program.program_code === data.service_name
//     );

//     const finalData = {
//       ...data,
//       service_name: selectedProgram ? selectedProgram.program.program_name : data.service_name,
//     };

//     onUpdate(finalData, data.location_id);
//     onClose();
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="md:max-w-4xl max-h-[95vh] p-0 gap-0 overflow-hidden flex flex-col">
//         <DialogHeader className="p-4 border-b border-slate-200 bg-slate-50">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
//             <Edit className="w-6 h-6 text-indigo-600" />
//             Modifier le terrain de stage
//           </DialogTitle>
//         </DialogHeader>

//         <div className="p-6 overflow-y-auto flex-1">
//           <form id="update-site-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
//             {/* Section 1: Établissement */}
//             <div className="space-y-4">
//               <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
//                 <Building2 className="w-4 h-4" /> Informations de l'Établissement
//               </h3>
//               <div className="grid grid-cols-1 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
//                 <div className="space-y-1.5">
//                   <Label>Nom de l'Hôpital *</Label>
//                   <Controller
//                     name="hospital_name"
//                     control={control}
//                     rules={{ required: "Requis" }}
//                     render={({ field }) => <Input {...field} disabled={isSubmitting} />}
//                   />
//                 </div>

//                 <div className="space-y-1.5">
//                   <Label>Service / Spécialité *</Label>
//                   <Controller
//                     name="service_name"
//                     control={control}
//                     rules={{ required: "Requis" }}
//                     render={({ field }) => (
//                       <Combobox
//                         options={specialtyOptions}
//                         value={field.value}
//                         onChange={field.onChange}
//                         placeholder="Sélectionner un service"
//                         disabled={isSubmitting}
//                       />
//                     )}
//                   />
//                 </div>

//                 <div className="space-y-1.5">
//                   <Label>Capacité d'accueil *</Label>
//                   <div className="relative">
//                     <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
//                     <Controller
//                       name="capacity"
//                       control={control}
//                       rules={{ required: "Requis", min: 1 }}
//                       render={({ field }) => (
//                         <Input
//                           {...field}
//                           type="number"
//                           className="pl-9"
//                           onChange={(e) => field.onChange(Number(e.target.value))}
//                           disabled={isSubmitting}
//                         />
//                       )}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Section 2: Localisation */}
//             <div className="space-y-4">
//               <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
//                 <MapPin className="w-4 h-4" /> Localisation
//               </h3>
//               <div className="grid grid-cols-1 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div className="space-y-1.5">
//                     <Label>Région</Label>
//                     <Controller 
//                       name="region" 
//                       control={control} 
//                       render={({ field }) => <Input {...field} value={field.value ?? ""} />} 
//                     />
//                   </div>
//                   <div className="space-y-1.5">
//                     <Label>Ville</Label>
//                     <Controller 
//                       name="city" 
//                       control={control} 
//                       render={({ field }) => <Input {...field} value={field.value ?? ""} />} 
//                     />
//                   </div>
//                 </div>
//                 <div className="space-y-1.5">
//                 <Label>Adresse</Label>
//                 <Controller 
//                   name="address" 
//                   control={control} 
//                   render={({ field }) => (
//                     <Input 
//                       {...field} 
//                       value={field.value ?? ""} // Fix: converts null to empty string for the UI
//                     />
//                   )} 
//                 />
//               </div>
//               </div>
//             </div>

//             {/* Section 3: Availability Logic (NEW) */}
//             <div className="space-y-4">
//               <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
//                 <Calendar className="w-4 h-4" /> Disponibilité
//               </h3>
//               <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-4">
//                 <DateTimePicker date={startDate} time={startTime} onDateChange={setStartDate} onTimeChange={setStartTime} />
//                 <DateTimePicker date={endDate} time={endTime} onDateChange={setEndDate} onTimeChange={setEndTime} />
                
//                 {errors.availability && (
//                   <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 p-2 rounded">
//                     <AlertCircle className="w-3 h-3" /> {errors.availability.message}
//                   </div>
//                 )}
//                 {/* <p className="text-[10px] text-slate-500 italic">Valeur générée : {control._formValues.availability}</p> */}
//               </div>
//             </div>

//             {/* Section 4: Contact & Notes */}
//             <div className="space-y-4">
//                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-2">
//                 <UserCog className="w-4 h-4" /> Contact & Notes
//               </h3>
//               <div className="grid grid-cols-1 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="space-y-1.5">
//                   <Label>Nom Superviseur</Label>
//                   <Controller 
//                     name="supervisor_name" 
//                     control={control} 
//                     render={({ field }) => (
//                       /* Use ?? "" to convert null to an empty string */
//                       <Input {...field} value={field.value ?? ""} /> 
//                     )} 
//                   />
//                 </div>
                
//                 <div className="space-y-1.5">
//                   <Label>Email Superviseur</Label>
//                   <Controller 
//                     name="supervisor_email" 
//                     control={control} 
//                     render={({ field }) => (
//                       <Input type="email" {...field} value={field.value ?? ""} />
//                     )} 
//                   />
//                 </div>
//               </div>

//               <div className="space-y-1.5">
//                 <Label>Notes</Label>
//                 <Controller 
//                   name="notes" 
//                   control={control} 
//                   render={({ field }) => (
//                     <Textarea 
//                       {...field} 
//                       value={field.value ?? ""} 
//                       className="min-h-[80px]" 
//                     />
//                   )} 
//                 />
//               </div>
//             </div>
//             </div>

//             <div className="pt-2">
//                <Label className="text-slate-400 text-xs flex items-center gap-1"> <Hash className="w-3 h-3"/> ID: {control._formValues.location_id}</Label>
//             </div>
//           </form>
//         </div>

//         <DialogFooter className="p-4 border-t bg-slate-50">
//           <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
//           <Button form="update-site-form" type="submit" disabled={isSubmitting || !!errors.availability} className="bg-indigo-600 hover:bg-indigo-700">
//             <Save className="w-4 h-4 mr-2" />
//             {isSubmitting ? "Mise à jour..." : "Enregistrer"}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }