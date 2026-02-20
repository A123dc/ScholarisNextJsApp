"use client";

import React, { useEffect, useMemo } from "react";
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
import { Combobox } from "@/components/ui/Combobox";
import { MapPin, UserCheck, Users, Loader2 } from "lucide-react";

import { IAssociateLocationToInternship } from "@/types/plannificationInternshipAreasTypes";
import { useInternshipAreasData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
import { useTeacherStore } from "@/store/useTeacherStore";

interface DialogAssociateLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: IAssociateLocationToInternship) => Promise<boolean>;
  internshipCode: string; 
  defaultLocationCode?: string | null; // Added prop
}

export function DialogAssociateLocationModal({
  isOpen,
  onClose,
  onSave,
  internshipCode,
  defaultLocationCode, // Destructure here
}: DialogAssociateLocationModalProps) {
  const { sites, isLoading: isLoadingSites } = useInternshipAreasData();
  const { teacherList, fetchTeacher } = useTeacherStore();

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<IAssociateLocationToInternship>({
    defaultValues: {
      internship_code: internshipCode,
      location_code: defaultLocationCode || "",
      evaluator_code: "",
      default_capacity: 1,
    },
  });

  // Load teachers if list is empty
  useEffect(() => {
    if (isOpen && teacherList.length === 0) {
      fetchTeacher();
    }
  }, [isOpen, teacherList.length, fetchTeacher]);

  // Reset form when modal opens or props change
  useEffect(() => {
    if (isOpen) {
      // Find site details to get the default capacity if a code is provided
      const preSelectedSite = sites.find(s => s.location.location_code === defaultLocationCode);
      
      reset({
        internship_code: internshipCode,
        location_code: defaultLocationCode || "",
        evaluator_code: "",
        default_capacity: preSelectedSite?.location.default_capacity || 1,
      });
    }
  }, [isOpen, internshipCode, defaultLocationCode, reset, sites]);

  // Transform sites for Combobox
  const locationOptions = useMemo(() => {
    return sites.map((s) => ({
      label: s.location.location_name,
      value: s.location.location_code,
    }));
  }, [sites]);

  // Transform teachers for Combobox
  const teacherOptions = useMemo(() => {
    return teacherList.map((t) => ({
      label: `${t.first_name} ${t.last_name}`,
      value: t.user_code,
    }));
  }, [teacherList]);

  const onSubmit = async (data: IAssociateLocationToInternship) => {
    const success = await onSave(data);
    if (success) onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col"
        // FIX: Prevent focus conflicts between Dialog and Combobox popovers
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-indigo-600" />
            Assigner un Terrain de Stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="associate-location-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Location Selection */}
            <div className="space-y-1.5">
              <Label className={errors.location_code ? "text-destructive" : ""}>
                Terrain de Stage *
              </Label>
              <Controller
                name="location_code"
                control={control}
                rules={{ required: "Veuillez sélectionner un terrain" }}
                render={({ field }) => (
                  <Combobox
                    options={locationOptions}
                    value={field.value}
                    onChange={(val) => {
                        field.onChange(val);
                        // Optional: Update capacity automatically when user changes selection manually
                        const site = sites.find(s => s.location.location_code === val);
                        if (site) setValue("default_capacity", site.location.default_capacity);
                    }}
                    placeholder={isLoadingSites ? "Chargement..." : "Sélectionner un lieu..."}
                    className={errors.location_code ? "border-destructive" : ""}
                  />
                )}
              />
              {errors.location_code && (
                <p className="text-xs text-destructive font-medium">{errors.location_code.message}</p>
              )}
            </div>

            {/* Capacity */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400" /> Capacité d'accueil *
              </Label>
              <Controller
                name="default_capacity"
                control={control}
                rules={{ 
                  required: "Requis", 
                  min: { value: 1, message: "Minimum 1" } 
                }}
                render={({ field }) => (
                  <Input
                    type="number"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    className={errors.default_capacity ? "border-destructive" : ""}
                  />
                )}
              />
              {errors.default_capacity && (
                <p className="text-xs text-destructive font-medium">{errors.default_capacity.message}</p>
              )}
            </div>

             {/* Evaluator Selection */}
            <div className="space-y-1.5">
              <Label className={`flex items-center gap-2 ${errors.evaluator_code ? "text-destructive" : ""}`}>
                <UserCheck className="w-4 h-4 text-slate-400" /> Évaluateur Local *
              </Label>
              <Controller
                name="evaluator_code"
                control={control}
                rules={{ required: "L'évaluateur est requis" }}
                render={({ field }) => (
                  <Combobox
                    options={teacherOptions}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Choisir l'évaluateur..."
                    className={errors.evaluator_code ? "border-destructive" : ""}
                  />
                )}
              />
              {errors.evaluator_code && (
                <p className="text-xs text-destructive font-medium">{errors.evaluator_code.message}</p>
              )}
            </div>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button 
            type="submit"
            form="associate-location-form" 
            // FIX: Ensure the button doesn't lose accessibility context when disabled
            disabled={isSubmitting || isLoadingSites}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 min-w-[200px]"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> 
                Chargement...
              </span>
            ) : (
              "Assigner Terrain au stage"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}






// "use client";

// import React, { useEffect, useMemo } from "react";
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
// import { Combobox } from "@/components/ui/Combobox";
// import { MapPin, UserCheck, Users, Loader2 } from "lucide-react";

// import { IAssociateLocationToInternship } from "@/types/plannificationInternshipAreasTypes";
// import { useInternshipAreasData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
// import { useTeacherStore } from "@/store/useTeacherStore";

// interface DialogAssociateLocationModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSave: (data: IAssociateLocationToInternship) => Promise<boolean>;
//   internshipCode: string; 
// }

// export function DialogAssociateLocationModal({
//   isOpen,
//   onClose,
//   onSave,
//   internshipCode,
// }: DialogAssociateLocationModalProps) {
//   const { sites, isLoading: isLoadingSites } = useInternshipAreasData();
//   const { teacherList, fetchTeacher } = useTeacherStore();

//   const {
//     handleSubmit,
//     control,
//     reset,
//     formState: { errors, isSubmitting },
//   } = useForm<IAssociateLocationToInternship>({
//     defaultValues: {
//       internship_code: internshipCode,
//       location_code: "",
//       evaluator_code: "",
//       default_capacity: 1,
//     },
//   });

//   // Load teachers if list is empty
//   useEffect(() => {
//     if (isOpen && teacherList.length === 0) {
//       fetchTeacher();
//     }
//   }, [isOpen, teacherList.length, fetchTeacher]);

//   // Reset form when modal opens/changes
//   useEffect(() => {
//     if (isOpen) {
//       reset({
//         internship_code: internshipCode,
//         location_code: "",
//         evaluator_code: "",
//         default_capacity: 1,
//       });
//     }
//   }, [isOpen, internshipCode, reset]);

//   // Transform sites for Combobox
//   const locationOptions = useMemo(() => {
//     return sites.map((s) => ({
//       label: s.location.location_name,
//       value: s.location.location_code,
//     }));
//   }, [sites]);

//   // Transform teachers for Combobox
//   const teacherOptions = useMemo(() => {
//     return teacherList.map((t) => ({
//       label: `${t.first_name} ${t.last_name}`,
//       value: t.user_code,
//     }));
//   }, [teacherList]);

//   const onSubmit = async (data: IAssociateLocationToInternship) => {
//     const success = await onSave(data);
//     if (success) onClose();
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
//         <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
//             <MapPin className="w-6 h-6 text-indigo-600" />
//             Assigner un Terrain de Stage
//           </DialogTitle>
//         </DialogHeader>

//  <div className="flex-1 overflow-y-auto p-6">
//         <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
//           {/* Location Selection */}
//           <div className="space-y-1.5">
//             <Label className={errors.location_code ? "text-destructive" : ""}>
//               Terrain de Stage *
//             </Label>
//             <Controller
//               name="location_code"
//               control={control}
//               rules={{ required: "Veuillez sélectionner un terrain" }}
//               render={({ field }) => (
//                 <Combobox
//                   options={locationOptions}
//                   value={field.value}
//                   onChange={field.onChange}
//                   placeholder={isLoadingSites ? "Chargement..." : "Sélectionner un lieu..."}
//                   className={errors.location_code ? "border-destructive" : ""}
//                 />
//               )}
//             />
//             {errors.location_code && (
//               <p className="text-xs text-destructive font-medium">{errors.location_code.message}</p>
//             )}
//           </div>

//           {/* Evaluator Selection */}
//           <div className="space-y-1.5">
//             <Label className={`flex items-center gap-2 ${errors.evaluator_code ? "text-destructive" : ""}`}>
//               <UserCheck className="w-4 h-4 text-slate-400" /> Évaluateur Local *
//             </Label>
//             <Controller
//               name="evaluator_code"
//               control={control}
//               rules={{ required: "L'évaluateur est requis" }}
//               render={({ field }) => (
//                 <Combobox
//                   options={teacherOptions}
//                   value={field.value}
//                   onChange={field.onChange}
//                   placeholder="Choisir l'évaluateur..."
//                   className={errors.evaluator_code ? "border-destructive" : ""}
//                 />
//               )}
//             />
//             {errors.evaluator_code && (
//               <p className="text-xs text-destructive font-medium">{errors.evaluator_code.message}</p>
//             )}
//           </div>

//           {/* Capacity */}
//           <div className="space-y-1.5">
//             <Label className="flex items-center gap-2">
//               <Users className="w-4 h-4 text-slate-400" /> Capacité d'accueil *
//             </Label>
//             <Controller
//               name="default_capacity"
//               control={control}
//               rules={{ 
//                 required: "Requis", 
//                 min: { value: 1, message: "Minimum 1" } 
//               }}
//               render={({ field }) => (
//                 <Input
//                   type="number"
//                   {...field}
//                   onChange={(e) => field.onChange(parseInt(e.target.value))}
//                   className={errors.default_capacity ? "border-destructive" : ""}
//                 />
//               )}
//             />
//             {errors.default_capacity && (
//               <p className="text-xs text-destructive font-medium">{errors.default_capacity.message}</p>
//             )}
//           </div>
//         </form>
// </div>
//         <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
//           <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
//             Annuler
//           </Button>
//           <Button 
//             onClick={handleSubmit(onSubmit)} 
//             disabled={isSubmitting || isLoadingSites}
//             className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
//               >
//             {/* {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
//             Confirmer l'affectation */}
//              {isSubmitting ? "Création..." : "Assigner Terrain a un stage"}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }