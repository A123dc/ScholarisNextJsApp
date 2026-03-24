"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save } from "lucide-react";
import { IUpdateTeacherPayload } from "@/types/teacherTypes";
import { Teacher } from "@/types/teacherTypes";
import { DatePicker } from "@/components/DatePicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DialogUpdateTeacherProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: IUpdateTeacherPayload) => Promise<boolean>;
  teacher: Teacher | null;
  loading?: boolean;
}

export function DialogUpdateTeacher({
  open,
  onOpenChange,
  onSave,
  teacher,
  loading = false,
}: DialogUpdateTeacherProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = useForm<IUpdateTeacherPayload>({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone_number: "",
      gender: "MALE",
      teacher_number: "",
      specialty: "",
      type_code: "PERMANENT",
      qualifications: "",
      hiring_date: "",
      salary: 0,
      other_email: "",
      other_phone: "",
      country: "",
      city: "",
      address_details: "",
      avatar_url: "",
      place_of_birth: "",
      date_of_birth: "",
      ethnicity_code: "",
      marital_status_code: "",
      cni_number: "",
      cni_issue_date: "",
      cni_issue_location: "",
      job_title: "",
      department: "",
    },
  });

  // useEffect(() => {
  //   if (open && teacher) {
  //     reset({
  //       ...teacher,
  //       // Ensure dates are string-formatted for the inputs
  //       hiring_date: teacher.hiring_date ? new Date(teacher.hiring_date).toISOString().split("T")[0] : "",
  //       date_of_birth: teacher.date_of_birth ? new Date(teacher.date_of_birth).toISOString().split("T")[0] : "",
  //       cni_issue_date: teacher.cni_issue_date ? new Date(teacher.cni_issue_date).toISOString().split("T")[0] : "",
  //     });
  //   }
  // }, [open, teacher, reset]);

  useEffect(() => {
    if (open && teacher) {
      reset({
        ...teacher,
        gender: teacher.gender ? (teacher.gender.toUpperCase() as "MALE" | "FEMALE") : "MALE",
        // Convert any null fields to empty strings so the form/API doesn't complain
        other_email: teacher.other_email ?? "",
        other_phone: teacher.other_phone ?? "",
        country: teacher.country ?? "",
        city: teacher.city ?? "",
        address_details: teacher.address_details ?? "",
        avatar_url: teacher.avatar_url ?? "",
        place_of_birth: teacher.place_of_birth ?? "",
        ethnicity_code: teacher.ethnicity_code ?? "",
        marital_status_code: teacher.marital_status_code ?? "",
        cni_number: teacher.cni_number ?? "",
        cni_issue_location: teacher.cni_issue_location ?? "",
        job_title: teacher.job_title ?? "",
        department: teacher.department ?? "",

        // Keep your date logic
        hiring_date: teacher.hiring_date ? new Date(teacher.hiring_date).toISOString().split("T")[0] : "",
        date_of_birth: teacher.date_of_birth ? new Date(teacher.date_of_birth).toISOString().split("T")[0] : "",
        cni_issue_date: teacher.cni_issue_date ? new Date(teacher.cni_issue_date).toISOString().split("T")[0] : "",
      });
    }
  }, [open, teacher, reset]);

  const handleCancel = () => {
    if (isSubmitting) return;
    onOpenChange(false);
  };

  const handleSubmitForm = async (data: IUpdateTeacherPayload) => {
    const result = await onSave(data);
    if (result) {
      onOpenChange(false);
    }
  };

  const onInvalid = (errors: any) => {
    console.error("Form Validation Errors:", errors);
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="md:max-w-4xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Modifier l&apos;enseignant
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Mise à jour des informations de {teacher?.first_name} {teacher?.last_name}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form id="update-teacher-form" onSubmit={handleSubmit(handleSubmitForm, onInvalid)} className="space-y-6">
            <fieldset 
                disabled={isSubmitting || loading} 
                className="space-y-6 transition-opacity duration-200 data-[disabled=true]:opacity-60"
                data-disabled={isSubmitting || loading}
            >
                {/* --- 1. Identité --- */}
                <Card className="gap-1">
                  <CardHeader>
                    <CardTitle className="text-lg">Informations personnelles</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="first_name">Prénom</Label>
                      <Input id="first_name" {...register("first_name")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="last_name">Nom de famille</Label>
                      <Input id="last_name" {...register("last_name")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Controller
                        name="date_of_birth"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            label="Date de naissance"
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                            disabled={loading}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="place_of_birth">Lieu de naissance</Label>
                      <Input id="place_of_birth" {...register("place_of_birth")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label>Genre</Label>
                      <Controller
                        name="gender"
                        control={control}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value} disabled={isSubmitting || loading}>
                            <SelectTrigger><SelectValue placeholder="Genre" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MALE">Masculin</SelectItem>
                              <SelectItem value="FEMALE">Féminin</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="marital_status_code">État Civil</Label>
                      <Input id="marital_status_code" {...register("marital_status_code")} placeholder="Ex: SINGLE" disabled={loading} />
                    </div>
                  </CardContent>
                </Card>

                {/* --- 2. Contact & Localisation --- */}
                <Card className="gap-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Contact & Localisation</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="email">Email Professionnel</Label>
                      <Input id="email" type="email" {...register("email")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="other_email">Email Secondaire</Label>
                      <Input id="other_email" type="email" {...register("other_email")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="phone_number">Téléphone</Label>
                      <Input id="phone_number" {...register("phone_number")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="other_phone">Téléphone Secondaire</Label>
                      <Input id="other_phone" {...register("other_phone")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="country">Pays</Label>
                      <Input id="country" {...register("country")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="city">Ville</Label>
                      <Input id="city" {...register("city")} disabled={loading} />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <Label htmlFor="address_details">Adresse détaillée</Label>
                      <Input id="address_details" {...register("address_details")} disabled={loading} />
                    </div>
                  </CardContent>
                </Card>

                {/* --- 3. Documents Officiels --- */}
                <Card className="gap-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Documents Officiels (CNI)</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="cni_number">Numéro CNI</Label>
                      <Input id="cni_number" {...register("cni_number")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Controller
                        name="cni_issue_date"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            label="Date délivrance CNI"
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                            disabled={loading}
                          />
                        )}
                      />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <Label htmlFor="cni_issue_location">Lieu de délivrance</Label>
                      <Input id="cni_issue_location" {...register("cni_issue_location")} disabled={loading} />
                    </div>
                  </CardContent>
                </Card>

                {/* --- 4. Détails Professionnels --- */}
                <Card className="gap-1">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Détails Professionnels</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="teacher_number">Matricule</Label>
                      <Input id="teacher_number" {...register("teacher_number")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="job_title">Titre du poste</Label>
                      <Input id="job_title" {...register("job_title")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="department">Département</Label>
                      <Input id="department" {...register("department")} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="specialty">Spécialité</Label>
                      <Input id="specialty" {...register("specialty")} disabled={loading} />
                    </div>
                    {/* --- 4. Détails Professionnels (Inside DialogUpdateTeacher) --- */}
                    <div className="space-y-1">
                      <Label>Type de Contrat</Label>
                      <Controller
                        name="type_code"
                        control={control}
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger><SelectValue placeholder="Sélectionner le type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PERMANENT">Permanent</SelectItem>
                              <SelectItem value="PART_TIME">Vacataire</SelectItem>
                              <SelectItem value="CONTRACTOR">Contractuel</SelectItem>
                              <SelectItem value="GUEST">Invité</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="salary">Salaire Mensuel</Label>
                      <Input id="salary" type="number" {...register("salary", { valueAsNumber: true })} disabled={loading} />
                    </div>
                    <div className="space-y-1">
                      <Controller
                        name="hiring_date"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            label="Date d'embauche"
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                            disabled={loading}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="qualifications">Qualifications</Label>
                      <Input id="qualifications" {...register("qualifications")} disabled={loading} />
                    </div>
                  </CardContent>
                </Card>

            </fieldset>
          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
            <Button variant="outline" onClick={handleCancel} disabled={isSubmitting || loading}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="update-teacher-form"
              disabled={isSubmitting || loading}
              variant={"info"}
              className="min-w-[120px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting || loading ? "Mise à jour..." : "Enregistrer les modifications"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}






//  Teacher inteface only

// "use client";
// import React, { useEffect } from "react";
// import { useForm, Controller } from "react-hook-form";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Save } from "lucide-react";
// import { Teacher } from "@/types/teacherTypes";

// interface DialogUpdateTeacherProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSave: (data: Teacher) => Promise<boolean>;
//   teacher: Teacher | null;
//   loading?: boolean;
// }

// export function DialogUpdateTeacher({
//   open,
//   onOpenChange,
//   onSave,
//   teacher,
//   loading = false,
// }: DialogUpdateTeacherProps) {

//   const {
//     register,
//     handleSubmit,
//     control,
//     reset,
//     formState: { errors, isSubmitting },
//   } = useForm<Teacher>({
//     defaultValues: {
//       first_name: "",
//       last_name: "",
//       email: "",
//       phone_number: "",
//       gender: "MALE",
//       teacher_number: "",
//       specialty: "",
//       type_code: "PERMANENT",
//       qualifications: "",
//       hiring_date: "",
//       salary: 0,
//     },
//   });

//   // Sync form with teacher prop when modal opens
//   useEffect(() => {
//     if (open && teacher) {
//       reset({
//         ...teacher,
//         // Ensure hiring_date is in YYYY-MM-DD for the input[type="date"]
//         hiring_date: teacher.hiring_date ? teacher.hiring_date.split("T")[0] : "",
//       });
//     }
//   }, [open, teacher, reset]);

//   const handleCancel = () => {
//     if (isSubmitting) return;
//     onOpenChange(false);
//   };

//   const handleSubmitForm = async (data: Teacher) => {
//     const result = await onSave(data);
//     if (result) {
//       onOpenChange(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={handleCancel}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             Modifier l&apos;enseignant
//           </DialogTitle>
//           <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//             Mise à jour des informations de {teacher?.first_name} {teacher?.last_name}
//           </DialogDescription>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//           <form id="update-teacher-form" onSubmit={handleSubmit(handleSubmitForm)} className="space-y-6">

//             {/* 1. Informations d'identité */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Identité & Contact</CardTitle>
//               </CardHeader>
//               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <Label>Prénom</Label>
//                   <Input {...register("first_name", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Nom</Label>
//                   <Input {...register("last_name", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Email Professionnel</Label>
//                   <Input type="email" {...register("email", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Téléphone</Label>
//                   <Input {...register("phone_number", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Genre</Label>
//                   <Controller
//                     name="gender"
//                     control={control}
//                     render={({ field }) => (
//                       <Select onValueChange={field.onChange} value={field.value}>
//                         <SelectTrigger>
//                           <SelectValue placeholder="Genre" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="MALE">Masculin</SelectItem>
//                           <SelectItem value="FEMALE">Féminin</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     )}
//                   />
//                 </div>
//               </CardContent>
//             </Card>

//             {/* 2. Informations Professionnelles */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg">Détails Professionnels</CardTitle>
//               </CardHeader>
//               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-1">
//                   <Label>Matricule Enseignant</Label>
//                   <Input {...register("teacher_number", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Spécialité</Label>
//                   <Input {...register("specialty", { required: "Requis" })} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Type de Contrat</Label>
//                   <Controller
//                     name="type_code"
//                     control={control}
//                     render={({ field }) => (
//                       <Select onValueChange={field.onChange} value={field.value}>
//                         <SelectTrigger>
//                           <SelectValue placeholder="Type de contrat" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="PERMANENT">Permanent</SelectItem>
//                           <SelectItem value="TEMPORARY">Vacataire</SelectItem>
//                           <SelectItem value="CONTRACT">Contractuel</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     )}
//                   />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Qualifications</Label>
//                   <Input {...register("qualifications")} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Date d&apos;embauche</Label>
//                   <Input type="date" {...register("hiring_date")} disabled={loading} />
//                 </div>
//                 <div className="space-y-1">
//                   <Label>Salaire Mensuel</Label>
//                   <Input
//                     type="number"
//                     {...register("salary", { valueAsNumber: true })}
//                     disabled={loading}
//                   />
//                 </div>
//               </CardContent>
//             </Card>
//           </form>
//         </div>

//          <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//           <div className="flex items-center space-x-3 justify-end">
//           <Button variant="outline" onClick={handleCancel} disabled={isSubmitting || loading}>
//             Annuler
//           </Button>
//           <Button
//             type="submit"
//             form="update-teacher-form"
//             disabled={isSubmitting || loading}
//             className="bg-blue-600 hover:bg-blue-700"
//           >
//             <Save className="w-4 h-4 mr-2" />
//             {isSubmitting || loading ? "Mise à jour..." : "Enregistrer les modifications"}
//           </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }


















