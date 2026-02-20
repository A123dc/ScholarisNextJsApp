'use client';

import React, { useState } from 'react';
import {
  Target,
  BookOpen,
  MapPin,
  GraduationCap,
  AlertCircle,
  Loader2,
  Briefcase,
  UserCheck,
  Sparkles,
  Calendar,
  ArrowLeft
} from "lucide-react";

import PageHeader from "@/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { useParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { useInternshipPlanningDetails } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import BoxedSkeleton from "@/components/Skeletons/BoxedSkeleton";
import CompactContentLayout from '@/layout/CompactContentLayout';
import { InternshipTypeOptions } from '@/constant';

const StudentInternshipDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internshipId as string;

    const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
    // const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);

    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [associateDialog, setAssociateDialog] = useState(false);
    const [verifiedLocationCode, setVerifiedLocationCode] = useState<string | null>(null);

    // const handleUpdateSubmit = async (formData: IUpdateInternshipPlanning, code: string) => {
    //     try {
    //         const result = await updateInternshipPlanning(code, formData);
    //         if (result.code === "success") {
    //             showToast({ variant: "success-solid", message: 'Succès', description: 'Planification mise à jour.' });
    //             setIsUpdateModalOpen(false);
    //             refresh();
    //         }
    //     } catch (err) {
    //         showToast({ variant: "error-solid", message: 'Erreur', description: "Une erreur est survenue" });
    //     }
    // };

    // const handleVerifiedSuccess = (locationCode: string) => {
    //     setVerifiedLocationCode(locationCode);
    //     showToast({ variant: "success-solid", message: "Validation terminée", description: `Le terrain ${locationCode} est prêt.` });
    // };

    // const handleAssociateLocation = async (data: IAssociateLocationToInternship) => {
    //     const result = await associateLocationToInternship(data);
    //     if (result.code === "success") {
    //         showToast({ variant: "success-solid", message: 'Succès', description: 'Le terrain a été associé.' });
    //         setAssociateDialog(false);
    //         refresh();
    //         return true;
    //     }
    //     return false;
    // };

    const getInternshipTypeLabel = (code: string) => {
        return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
    };

    if (isLoading) return <BoxedSkeleton />;

    if (error || !data) {
        return (
            <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
                <Button onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Retour</Button>
            </div>
        );
    }

    const { internship, evaluator, ue, curriculum, academic_year, stats } = data;
    const duration = Math.ceil((new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)) + " jours";

    return (
        <>
            <PageHeader
                title={
                    <span
                        className="block truncate max-w-[300px] md:max-w-[500px] lg:max-w-[700px]"
                        title={internship.title}
                    >
                        {internship.title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/student/internship/'
                status={
                    <Badge
                        size='sm'
                        value={internship.is_mandatory === 1 ? 'OBLIGATOIRE' : 'OPTIONNEL'}
                        label={internship.is_mandatory === 1 ? 'Obligatoire' : 'Optionnel'}
                        variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
                    />
                }
                description={`Type: ${getInternshipTypeLabel(internship.internship_type_code)}`}
            >
            </PageHeader>

            <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                    {/* SECTION: LISTE DES TERRAINS ASSIGNÉS (Using ContentLayout)
                    <CompactContentLayout
                        title="Terrains de Stage Assignés"
                        icon={<Building2 size={18} className="text-indigo-600" />}
                        description={`${locations.length} terrain(s) assigné(s)`}
                        className="xl:col-span-2"

                    >
                        {loadingLocations ? (
                            <div className="h-24 flex flex-col items-center justify-center gap-2">
                                <Clock className="animate-spin h-5 w-5 text-indigo-600" />
                                <span className="text-[11px] text-slate-400 font-medium">Chargement des terrains...</span>
                            </div>
                        ) : locations.length === 0 ? (
                            <div className="py-6 text-center border-2 border-dashed border-slate-100 rounded-lg">
                                <p className="text-sm text-slate-400 italic">
                                    Aucun terrain assigné pour le moment.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-1">
                                {locations.map((loc) => (
                                    <div
                                        key={loc.internship_location_code}
                                        className="flex items-center gap-2.5 p-2 bg-white rounded-lg border border-slate-100 shadow-sm hover:border-indigo-100 transition-colors"
                                    >
                                        <div className="h-7 w-7 rounded-md bg-indigo-50 flex items-center justify-center shrink-0">
                                            <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-[13px] font-semibold text-slate-800 truncate leading-tight">
                                                {loc.location.name}
                                            </p>
                                            <p className="text-[11px] text-slate-400 truncate leading-tight">
                                                {loc.location.address}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CompactContentLayout> */}

                    {/* STYLE 1: DETAILS & PERIOD (From Student Page) */}
                    <CompactContentLayout
                        title="Détails et Période"
                        icon={<Briefcase size={18} className="text-indigo-600" />}
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-4 text-sm">
                            {/* Planning & Info Section */}
                            <div className="space-y-2">
                                <p className="flex justify-between md:justify-start md:gap-2">
                                    <span className="text-gray-500">Durée estimée :</span>
                                    <span className="font-medium">{duration}</span>
                                </p>

                                {/* NEW: Evaluator displayed in the same style as Duration */}
                                <div className="text-[12px] flex items-start justify-between md:justify-start md:gap-4">
                                    <span className="text-gray-500 shrink-0">Évaluateur :</span>
                                    <div className="flex flex-col text-right md:text-left">
                                        <span className="font-medium leading-tight">
                                            {`${evaluator.first_name} ${evaluator.last_name}`}
                                        </span>
                                        <span className=" text-slate-400 font-medium leading-tight">
                                            {evaluator.email}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Date Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date de Début</span>
                                    <span className="text-sm font-semibold text-slate-700">
                                        {new Date(internship.start_date).toLocaleDateString("fr-FR")}
                                    </span>
                                </div>
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date de Fin</span>
                                    <span className="text-sm font-semibold text-slate-700">
                                        {new Date(internship.end_date).toLocaleDateString("fr-FR")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CompactContentLayout>

                    {/* STYLE 2: CURRICULUM & STATS (From Student Page) */}
                    <CompactContentLayout
                        title="Cursus  Statistiques"
                        icon={<BookOpen size={18} className="text-emerald-600" />}
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-4 text-sm">
                            {/* Academic Info Section */}
                            <div className="space-y-2">
                                {/* <h4 className="flex items-center gap-2 font-semibold text-gray-700">
                                    <GraduationCap size={16} className="text-slate-400" />
                                    Informations Académiques
                                </h4> */}
                                <div className="space-y-1 pl-6"> {/* Padding left to align under the icon */}
                                    <p className="flex justify-between md:justify-start md:gap-2">
                                        <span className="text-gray-500">Programme :</span>
                                        <span className="font-medium">{curriculum.curriculum_name}</span>
                                    </p>
                                    <p className="flex justify-between md:justify-start md:gap-2">
                                        <span className="text-gray-500">Niveau d&apos;étude :</span>
                                        <span className="font-medium">{curriculum.study_level}</span>
                                    </p>
                                    <p className="flex justify-between md:justify-start md:gap-2">
                                        <span className="text-gray-500">Unité d&apos;Ens. :</span>
                                        <span className="font-medium truncate">{ue?.course_unit_name} ({ue?.course_unit_code})</span>
                                    </p>
                                    <p className="flex justify-between md:justify-start md:gap-2">
                                        <span className="text-gray-500">Terrains Ouverts. :</span>
                                        <span className="font-medium truncate">{stats.locations_count}</span>
                                    </p>
                                    <p className="flex justify-between md:justify-start md:gap-2">
                                        <span className="text-gray-500">Étudiants Placés. :</span>
                                        <span className="font-medium truncate">{stats.placements_count}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CompactContentLayout>
                    {/* STYLE 3: OBJECTIVES (Full Width from Student Page) */}
                    <CompactContentLayout
                        title="Objectifs & Compétences"
                        icon={<Target size={18} className="text-orange-600" />}
                        className="xl:col-span-2"
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-4">
                            {/* Grid for Objectives and Skills */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* <InfoCard
                                    title="Objectifs Pédagogiques"
                                    variant='info'
                                    description={internship.objectives || "Aucun objectif défini."}
                                    quote={true} 
                                    isLoading={isLoading}
                                /> */}

                                {/* <InfoCard
                                    title="Compétences à Acquérir"
                                    variant="emerald"
                                    description={internship.skills_to_acquire || "Non renseignées."}
                                    quote={false}
                                    isLoading={isLoading}
                                /> */}
                            </div>

                            {/* Footer Notes */}
                            {internship.notes && (
                                <div className="mt-4">
                                    {/* <InfoCard
                                        title="Notes complémentaires"
                                        variant="slate"
                                        description={internship.notes}
                                        quote={false}
                                        isLoading={isLoading}
                                        icon={Info} 
                                    /> */}
                                </div>
                            )}
                            </div>
                    </CompactContentLayout>

                </div>
            </div>
        </>
    );
};

export default StudentInternshipDetailPage;












// "use client";

// import React from "react";
// import {
//   Target,
//   BookOpen,
//   MapPin,
//   GraduationCap,
//   AlertCircle,
//   Loader2,
//   Briefcase,
//   UserCheck,
//   Sparkles,
//   Calendar,
//   ArrowLeft
// } from "lucide-react";

// import PageHeader from "@/layout/PageHeader";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import Badge from "@/components/custom-ui/Badge";
// import { useParams, useRouter } from "next/navigation";
// import { useInternshipPlanningDetails } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
// import BoxedSkeleton from "@/components/Skeletons/BoxedSkeleton";

// export default function StudentInternshipPage() {
//   const params = useParams();
//   const internshipCode = params.internshipId as string;
// import { cn } from "@/lib/utils";
// import { useRouter } from "@bprogress/next/app"; 

// // ============================================================================
// // TYPES
// // ============================================================================

// type ActType = "observation" | "participation" | "supervised" | "autonomous";

// interface Entry {
//   id: string;
//   date: string;
//   type: ActType;
//   description: string;
//   competencies: string[];
//   supervisor: string;
//   patientCount?: number;
//   createdAt: string;
// }

// interface Internship {
//   id: string;
//   name: string;
//   site: string;
//   startDate: string;
//   endDate: string;
// }

// // ============================================================================
// // MOCK DATA
// // ============================================================================

// const INTERNSHIP: Internship = {
//   id: "2",
//   name: "Stage de Pédiatrie Générale",
//   site: "Hôpital Général de Douala - Service de Pédiatrie",
//   startDate: "2024-11-15",
//   endDate: "2025-01-10",
// };

// const INITIAL_ENTRIES: Entry[] = [
//   {
//     id: "1",
//     date: "2024-12-04",
//     type: "autonomous",
//     description:
//       "Pose de voie veineuse périphérique chez un enfant de 3 ans présentant une déshydratation sévère. Succès au premier essai avec calibre 24G.",
//     competencies: ["Soins infirmiers", "Pédiatrie", "Gestes techniques"],
//     supervisor: "Dr. Paul Kamga",
//     patientCount: 1,
//     createdAt: "2024-12-04T14:30:00",
//   },
//   {
//     id: "2",
//     date: "2024-12-04",
//     type: "supervised",
//     description:
//       "Examen clinique complet d'un nourrisson de 6 mois avec fièvre. Auscultation cardio-pulmonaire, palpation abdominale, examen ORL sous supervision.",
//     competencies: ["Examen clinique", "Pédiatrie", "Diagnostic"],
//     supervisor: "Dr. Paul Kamga",
//     patientCount: 1,
//     createdAt: "2024-12-04T10:15:00",
//   },
//   {
//     id: "3",
//     date: "2024-12-03",
//     type: "participation",
//     description:
//       "Participation à une consultation de suivi vaccinal. Observation du calendrier vaccinal camerounais et des techniques d'injection intramusculaire.",
//     competencies: ["Prévention", "Vaccination", "Pédiatrie"],
//     supervisor: "Inf. Marie Ngo",
//     patientCount: 8,
//     createdAt: "2024-12-03T16:45:00",
//   },
//   {
//     id: "4",
//     date: "2024-12-03",
//     type: "observation",
//     description:
//       "Observation d'une ponction lombaire sur un enfant de 2 ans suspect de méningite. Discussion sur les indications, contre-indications et technique.",
//     competencies: ["Gestes techniques", "Urgences", "Pédiatrie"],
//     supervisor: "Dr. Paul Kamga",
//     patientCount: 1,
//     createdAt: "2024-12-03T09:00:00",
//   },
//   {
//     id: "5",
//     date: "2024-12-02",
//     type: "autonomous",
//     description:
//       "Réalisation d'une oxygénothérapie au masque facial chez un enfant en détresse respiratoire. Surveillance des paramètres vitaux et adaptation du débit.",
//     competencies: ["Soins d'urgence", "Surveillance", "Pédiatrie"],
//     supervisor: "Dr. Paul Kamga",
//     patientCount: 1,
//     createdAt: "2024-12-02T11:20:00",
//   },
// ];

// const COMPETENCIES_POOL = [
//   "Soins infirmiers",
//   "Pédiatrie",
//   "Gestes techniques",
//   "Examen clinique",
//   "Diagnostic",
//   "Prévention",
//   "Vaccination",
//   "Urgences",
//   "Soins d'urgence",
//   "Surveillance",
//   "Communication",
//   "Éducation thérapeutique",
//   "Anatomie",
//   "Pharmacologie",
// ];

// // ============================================================================
// // HELPER FUNCTIONS
// // ============================================================================

// const getActTypeConfig = (type: ActType) => {
//   switch (type) {
//     case "observation":
//       return {
//         label: "Observation",
//         icon: Eye,
//         color: "text-gray-600 dark:text-gray-400",
//         bg: "bg-gray-100 dark:bg-gray-800",
//         badge: "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300",
//       };
//     case "participation":
//       return {
//         label: "Participation",
//         icon: Users,
//         color: "text-blue-600 dark:text-blue-400",
//         bg: "bg-blue-100 dark:bg-blue-900/30",
//         badge:
//           "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
//       };
//     case "supervised":
//       return {
//         label: "Réalisation supervisée",
//         icon: Stethoscope,
//         color: "text-indigo-600 dark:text-indigo-400",
//         bg: "bg-indigo-100 dark:bg-indigo-900/30",
//         badge:
//           "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300",
//       };
//     case "autonomous":
//       return {
//         label: "Réalisation autonome",
//         icon: CheckCircle,
//         color: "text-green-600 dark:text-green-400",
//         bg: "bg-green-100 dark:bg-green-900/30",
//         badge:
//           "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
//       };
//   }
// };

// const formatDate = (dateString: string) => {
//   const date = new Date(dateString);
//   return date.toLocaleDateString("fr-FR", {
//     day: "numeric",
//     month: "long",
//     year: "numeric",
//   });
// };

// const formatShortDate = (dateString: string) => {
//   const date = new Date(dateString);
//   return date.toLocaleDateString("fr-FR", {
//     day: "numeric",
//     month: "short",
//   });
// };

// // ============================================================================
// // COMPOSANT PRINCIPAL
// // ============================================================================

// export default function InternshipLogbook() {
//   const router = useRouter();
//    const handleBack = () => {
//     router.push('/dashboard/admin/users');
//   };
//   // Using the new unified hook
//   const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
//       </div>
//     );
//   }
//   // }else if (!isLoading) {
//   //   return (
//   //     <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
//   //       <div className="text-center">
//   //         <h2 className="text-xl font-semibold text-gray-900">Utilisateur introuvable</h2>
//   //         <p className="text-gray-600 mt-2">L&apos;utilisateur demandé n&apos;existe pas ou a été supprimé.</p>
//   //         <Button onClick={handleBack} className="mt-4">
//   //           <ArrowLeft className="h-4 w-4 mr-2" />
//   //           Retour à la liste
//   //         </Button>
//   //       </div>
//   //     </div>
//   //   );
//   // }

//   if (error || !data) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
//         <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
//         <h3 className="text-lg font-semibold text-slate-900">Oups !</h3>
//         <p className="text-slate-500 mb-4">{error || "Nous n'avons pas pu trouver les détails de ce stage."}</p>
//         <Button onClick={refresh} variant="outline">Réessayer</Button>
//       </div>
//     );
//   }

//   // Destructuring data for easier access
//   const { internship, curriculum, academic_year, ue, evaluator, stats } = data;

//   const duration =
//     Math.ceil(
//       (new Date(internship.end_date).getTime() -
//         new Date(internship.start_date).getTime()) /
//       (1000 * 60 * 60 * 24)
//     ) + " jours";


//   return (
//     <div className="min-h-screen bg-gray-50/50">
//       <div className="space-y-6">
        
//         <PageHeader
//           title={internship.title}
//           backLabel='Retour'
//           backUrl='/dashboard/student/internship/'
//           description="Consultez les informations détaillées de votre stage"
//           Icon={GraduationCap}
//           status={
//             <Badge
//               size="sm"
//               variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
//               label={internship.is_mandatory === 1 ? "Obligatoire" : "Optionnel"}
//             />
//           }
//         />

//         <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6">

//           {/* LEFT COLUMN: General Info */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Briefcase size={18} className="text-indigo-600" />
//                 Détails du Stage
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-6 text-sm">
//               <div className="space-y-3">
//                 <h4 className="flex items-center gap-2 font-semibold text-gray-700">
//                   <Calendar size={16} />
//                   Période et Identification
//                 </h4>
//                 <div>
//                   <span className="text-gray-500">Code :</span>{" "}
//                   <strong className="text-indigo-600">{internship.internship_code}</strong>
//                 </div>
//                 <div>
//                   <span className="text-gray-500">Durée :</span> {duration}
//                 </div>

//                 <div className="grid grid-cols-2 gap-4">
//                   <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
//                     <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Début</span>
//                     <span className="text-sm font-semibold text-slate-700">
//                       {new Date(internship.start_date).toLocaleDateString("fr-FR")}
//                     </span>
//                   </div>
//                   <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
//                     <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fin</span>
//                     <span className="text-sm font-semibold text-slate-700">
//                       {new Date(internship.end_date).toLocaleDateString("fr-FR")}
//                     </span>
//                   </div>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
//                     <Sparkles className="h-3 w-3" /> Année Académique : {academic_year.label}
//                   </span>
//                 </div>
//               </div>

//               <div className="space-y-3">
//                 <h4 className="flex items-center gap-2 font-semibold text-gray-700">
//                   <UserCheck size={16} />
//                   Encadreur / Évaluateur
//                 </h4>
//                 {evaluator ? (
//                   <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
//                     <p className="font-medium text-indigo-900">
//                       {evaluator.first_name} {evaluator.last_name}
//                     </p>
//                     <p className="text-indigo-600 text-xs">{evaluator.email}</p>
//                   </div>
//                 ) : (
//                   <p className="text-gray-500 italic">Aucun évaluateur assigné pour le moment.</p>
//                 )}
//               </div>
//             </CardContent>
//           </Card>

//           {/* RIGHT COLUMN: Curriculum & Stats */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <BookOpen size={18} className="text-emerald-600" />
//                 Formation & Disponibilité
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-6 text-sm">
//               <div className="space-y-3">
//                 <h4 className="flex items-center gap-2 font-semibold text-gray-700">
//                   <GraduationCap size={16} />
//                   Parcours Académique
//                 </h4>
//                 <div>
//                   <span className="text-gray-500">Programme :</span> {curriculum.curriculum_name}
//                 </div>
//                 <div>
//                   <span className="text-gray-500">Niveau :</span> {curriculum.study_level}
//                 </div>
//                 <div>
//                   <span className="text-gray-500">Unité d'Enseignement :</span> {ue.course_unit_name}
//                 </div>

//                 <div className="pt-4 grid grid-cols-2 gap-4">
//                   <Badge
//                     variant="info"
//                     label={`${stats.locations_count}`}
//                     description="Lieux de stage"
//                     icon={MapPin}
//                   />
//                   <Badge
//                     variant="purple"
//                     label={`${stats.placements_count}`}
//                     description="Affectations"
//                     icon={Briefcase}
//                   />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* FULL WIDTH: Objectives */}
//           <Card className="xl:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Target size={18} className="text-orange-600" />
//                 Objectifs & Compétences
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-6 text-sm">
//               <section>
//                 <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
//                   Objectifs du Stage
//                 </h4>
//                 <div className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg italic border-l-4 border-indigo-400">
//                   "{internship.objectives || "Aucun objectif spécifique défini."}"
//                 </div>
//               </section>

//               <section>
//                 <h4 className="text-sm font-bold text-slate-900 mb-2">Compétences à Acquérir</h4>
//                 <p className="text-sm text-slate-600 leading-relaxed">
//                   {internship.skills_to_acquire || "Les compétences n'ont pas encore été renseignées."}
//                 </p>
//               </section>

//               {internship.notes && (
//                 <section className="bg-amber-50 p-4 rounded-lg border border-amber-100">
//                   <h4 className="text-xs font-bold text-amber-800 uppercase mb-1">Notes administratives</h4>
//                   <p className="text-xs text-amber-700">{internship.notes}</p>
//                 </section>
//               )}
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }