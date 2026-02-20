"use client";

import React from "react";
import {
  GraduationCap,
  MapPin,
  Users,
  CheckCircle,
  Calendar
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import {
  useStudentInternships,
  useInternshipLocations,
  useInternshipCandidates
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import StudentInternshipListSection from "@/components/features/student-my-internship/StudentInternshipListSection";
import StatCard from "@/components/cards/StatCard";

export default function StudentInternshipPage() {
  const { internships, isLoading } = useStudentInternships();

  // Load context for the first internship
  const internshipCode = internships?.[0]?.internship.internship_code || "";
  const { locations } = useInternshipLocations(internshipCode);

  const stats = {
    locations_count: locations?.length || 0,
    placements_count: internships?.length || 0,
  };

  const handleViewDetails = (row: any) => {
    console.log("Viewing details for:", row.internship.title);
  };

  return (
    <>
      <PageHeader
        title="Mes Stages"
        description="Consultez la liste de vos stages et vos affectations"
        Icon={GraduationCap}
      />
      <div className="space-y-6 p-6 md:px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Lieux de Stage"
            value={stats.locations_count}
            icon={MapPin}
            variant="info"
            compact
          />
          <StatCard
            title="Total Affectations"
            value={stats.placements_count}
            icon={Users}
            variant="purple"
            compact
          />
          <StatCard
          title="Année Universitaire"
          value="2025-2026"
          icon={Calendar}
          variant="neutral"
          compact
        />
        </div>
      </div>
      {/* The Table Section */}
      <StudentInternshipListSection
        internships={internships || []}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
      />

    </>
  );
}















// "use client";

// import React, { useState } from "react";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
// import {
//   Calendar,
//   MapPin,
//   User,
//   Mail,
//   Phone,
//   FileText,
//   Download,
//   ChevronDown,
//   ChevronUp,
//   CheckCircle2,
//   Clock,
//   BookOpen,
//   Target,
//   Star,
//   Award,
//   Building2,
//   ArrowRight,
//   CalendarDays,
//   TrendingUp,
//   Loader2,
//   GraduationCap,
//   Sparkles,
// } from "lucide-react";
// import { cn } from "@/lib/utils";

// // ============================================================================
// // TYPES
// // ============================================================================

// interface Supervisor {
//   name: string;
//   email: string;
//   phone: string;
// }

// interface Site {
//   hospital: string;
//   service: string;
//   location: string;
// }

// interface Document {
//   id: string;
//   name: string;
//   type: "convention" | "mission_order";
//   url: string;
// }

// interface Evaluation {
//   finalGrade: number;
//   comment: string;
//   validatedDate: string;
//   validatedBy: string;
// }

// interface Internship {
//   id: string;
//   name: string;
//   type: string;
//   startDate: string;
//   endDate: string;
//   status: "completed" | "in_progress" | "upcoming";
//   site: Site;
//   supervisor: Supervisor;
//   objectives: string[];
//   documents: Document[];
//   evaluation?: Evaluation;
//   hasNotebook: boolean;
// }

// // ============================================================================
// // MOCK DATA
// // ============================================================================

// const INTERNSHIPS: Internship[] = [
//   {
//     id: "1",
//     name: "Stage de Cardiologie Clinique",
//     type: "Stage pratique",
//     startDate: "2024-09-01",
//     endDate: "2024-10-26",
//     status: "completed",
//     site: {
//       hospital: "CHU de Yaoundé",
//       service: "Service de Cardiologie",
//       location: "Yaoundé, Centre",
//     },
//     supervisor: {
//       name: "Dr. Marie Dubois",
//       email: "marie.dubois@chu-yaounde.cm",
//       phone: "+237 6 77 88 99 00",
//     },
//     objectives: [
//       "Maîtriser les techniques d'auscultation cardiaque avancées",
//       "Interpréter les électrocardiogrammes (ECG) complexes",
//       "Réaliser des échographies cardiaques sous supervision",
//       "Participer à la prise en charge des pathologies cardiovasculaires",
//     ],
//     documents: [
//       {
//         id: "doc1",
//         name: "Convention de stage",
//         type: "convention",
//         url: "/documents/convention-cardio.pdf",
//       },
//       {
//         id: "doc2",
//         name: "Ordre de mission",
//         type: "mission_order",
//         url: "/documents/ordre-mission-cardio.pdf",
//       },
//     ],
//     evaluation: {
//       finalGrade: 16.5,
//       comment:
//         "Excellent travail durant ce stage. L'étudiant a fait preuve d'une grande autonomie et d'un excellent sens clinique.",
//       validatedDate: "2024-11-05",
//       validatedBy: "Dr. Jean Martin",
//     },
//     hasNotebook: true,
//   },
//   {
//     id: "2",
//     name: "Stage de Pédiatrie Générale",
//     type: "Stage clinique",
//     startDate: "2024-11-15",
//     endDate: "2025-01-10",
//     status: "in_progress",
//     site: {
//       hospital: "Hôpital Général de Douala",
//       service: "Service de Pédiatrie",
//       location: "Douala, Littoral",
//     },
//     supervisor: {
//       name: "Dr. Paul Kamga",
//       email: "paul.kamga@hopital-douala.cm",
//       phone: "+237 6 99 11 22 33",
//     },
//     objectives: [
//       "Maîtriser l'examen clinique pédiatrique complet",
//       "Développer les compétences en communication avec les enfants",
//       "Participer à la prise en charge des pathologies courantes",
//       "Acquérir les bases de la prise en charge néonatale",
//     ],
//     documents: [
//       {
//         id: "doc3",
//         name: "Convention de stage",
//         type: "convention",
//         url: "/documents/convention-pediatrie.pdf",
//       },
//     ],
//     hasNotebook: true,
//   },
//   {
//     id: "3",
//     name: "Stage de Chirurgie Générale",
//     type: "Stage interventionnel",
//     startDate: "2025-02-01",
//     endDate: "2025-04-12",
//     status: "upcoming",
//     site: {
//       hospital: "Centre Hospitalier de Bafoussam",
//       service: "Service de Chirurgie Générale",
//       location: "Bafoussam, Ouest",
//     },
//     supervisor: {
//       name: "Pr. Thomas Nguema",
//       email: "thomas.nguema@ch-bafoussam.cm",
//       phone: "+237 6 88 22 33 44",
//     },
//     objectives: [
//       "Maîtriser les techniques de suture",
//       "Assister aux interventions chirurgicales majeures",
//       "Développer les compétences en asepsie",
//       "Participer à la prise en charge pré et post-opératoire",
//     ],
//     documents: [
//       {
//         id: "doc5",
//         name: "Convention de stage",
//         type: "convention",
//         url: "/documents/convention-chirurgie.pdf",
//       },
//     ],
//     hasNotebook: false,
//   },
//   {
//     id: "4",
//     name: "Stage de Médecine Interne",
//     type: "Stage clinique",
//     startDate: "2024-03-15",
//     endDate: "2024-05-10",
//     status: "completed",
//     site: {
//       hospital: "Hôpital Central de Yaoundé",
//       service: "Service de Médecine Interne",
//       location: "Yaoundé, Centre",
//     },
//     supervisor: {
//       name: "Dr. Sophie Ondoa",
//       email: "sophie.ondoa@hcy.cm",
//       phone: "+237 6 44 55 66 77",
//     },
//     objectives: [
//       "Développer le raisonnement clinique et diagnostique",
//       "Maîtriser la prise en charge des pathologies complexes",
//       "Acquérir les compétences en interprétation",
//     ],
//     documents: [
//       {
//         id: "doc7",
//         name: "Convention de stage",
//         type: "convention",
//         url: "/documents/convention-medecine-interne.pdf",
//       },
//     ],
//     evaluation: {
//       finalGrade: 14.0,
//       comment:
//         "Bon stage avec une progression notable. L'étudiant a montré de bonnes capacités d'analyse.",
//       validatedDate: "2024-05-25",
//       validatedBy: "Dr. Antoine Mbarga",
//     },
//     hasNotebook: true,
//   },
// ];

// // ============================================================================
// // HELPER FUNCTIONS
// // ============================================================================

// const getStatusConfig = (status: Internship["status"]) => {
//   switch (status) {
//     case "completed":
//       return {
//         label: "Terminé",
//         icon: CheckCircle2,
//         color: "text-green-600 dark:text-green-400",
//         bg: "bg-green-100 dark:bg-green-900/30",
//         badge: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
//       };
//     case "in_progress":
//       return {
//         label: "En cours",
//         icon: Loader2,
//         color: "text-blue-600 dark:text-blue-400",
//         bg: "bg-blue-100 dark:bg-blue-900/30",
//         badge: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
//       };
//     case "upcoming":
//       return {
//         label: "À venir",
//         icon: Clock,
//         color: "text-purple-600 dark:text-purple-400",
//         bg: "bg-purple-100 dark:bg-purple-900/30",
//         badge: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300",
//       };
//   }
// };

// const formatDate = (dateString: string) => {
//   const date = new Date(dateString);
//   return date.toLocaleDateString("fr-FR", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// };

// const calculateDaysUntil = (dateString: string) => {
//   const today = new Date();
//   const targetDate = new Date(dateString);
//   const diffTime = targetDate.getTime() - today.getTime();
//   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//   return diffDays;
// };

// const getGradeMention = (grade: number) => {
//   if (grade >= 16) return { label: "Très Bien", color: "text-green-600" };
//   if (grade >= 14) return { label: "Bien", color: "text-blue-600" };
//   if (grade >= 12) return { label: "Assez Bien", color: "text-indigo-600" };
//   if (grade >= 10) return { label: "Passable", color: "text-amber-600" };
//   return { label: "Insuffisant", color: "text-red-600" };
// };

// // ============================================================================
// // COMPOSANT PRINCIPAL
// // ============================================================================

// export default function StudentInternshipsView() {
//   const [expandedStages, setExpandedStages] = useState<string[]>(["2"]);
//   const [expandedGroups, setExpandedGroups] = useState({
//     completed: false,
//     in_progress: true,
//     upcoming: true,
//   });

//   const groupedInternships = {
//     completed: INTERNSHIPS.filter((s) => s.status === "completed"),
//     in_progress: INTERNSHIPS.filter((s) => s.status === "in_progress"),
//     upcoming: INTERNSHIPS.filter((s) => s.status === "upcoming"),
//   };

//   const totalRequired = 10;
//   const completedCount = groupedInternships.completed.length;
//   const inProgressCount = groupedInternships.in_progress.length;
//   const nextInternship =
//     groupedInternships.in_progress[0] || groupedInternships.upcoming[0];

//   const toggleStage = (id: string) => {
//     setExpandedStages((prev) =>
//       prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
//     );
//   };

//   const toggleGroup = (group: keyof typeof expandedGroups) => {
//     setExpandedGroups((prev) => ({ ...prev, [group]: !prev[group] }));
//   };

//   const handleDownload = (doc: Document) => {
//     window.open(doc.url, "_blank");
//   };

//   const handleAccessNotebook = (internshipId: string) => {
//     console.log(`/etudiant/stages/${internshipId}/carnet`);
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-4 md:p-8">
//       <div className="max-w-[1800px] mx-auto space-y-6">
//         {/* Header */}
//         <div className="flex flex-col gap-4">
//           <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
//             <div className="flex-1">
//               <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
//                 <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
//                   <GraduationCap className="w-6 h-6 text-white" />
//                 </div>
//                 Mes Stages
//               </h1>
//               <p className="text-gray-600 dark:text-gray-400 mt-2">
//                 Suivi complet de votre parcours de formation pratique
//               </p>
//             </div>
//           </div>

//           {/* Stats Cards */}
//           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//             <Card className="border-l-4 border-l-indigo-500 shadow-md hover:shadow-lg transition-all">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between mb-2">
//                   <TrendingUp className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
//                 </div>
//                 <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
//                   Progression
//                 </p>
//                 <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
//                   {completedCount}/{totalRequired}
//                 </p>
//                 <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2 overflow-hidden">
//                   <div
//                     className="h-full bg-indigo-600 rounded-full transition-all duration-500"
//                     style={{
//                       width: `${(completedCount / totalRequired) * 100}%`,
//                     }}
//                   />
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-all">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between mb-2">
//                   <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
//                 </div>
//                 <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
//                   En cours
//                 </p>
//                 <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
//                   {inProgressCount}
//                 </p>
//               </CardContent>
//             </Card>

//             <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-all">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between mb-2">
//                   <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
//                 </div>
//                 <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
//                   Validés
//                 </p>
//                 <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
//                   {completedCount}
//                 </p>
//               </CardContent>
//             </Card>

//             {nextInternship && (
//               <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-all">
//                 <CardContent className="p-4">
//                   <div className="flex items-center justify-between mb-2">
//                     <CalendarDays className="w-8 h-8 text-purple-600 dark:text-purple-400" />
//                   </div>
//                   <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
//                     {nextInternship.status === "in_progress" ? "Actuel" : "Prochain"}
//                   </p>
//                   <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-1 line-clamp-2">
//                     {nextInternship.name}
//                   </p>
//                 </CardContent>
//               </Card>
//             )}
//           </div>
//         </div>

//         {/* Content */}
//         <Card className="shadow-xl border-gray-200 dark:border-gray-700">
//           <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
//             <CardTitle className="flex items-center gap-2 text-xl">
//               <BookOpen className="w-6 h-6 text-indigo-600" />
//               Historique des Stages
//             </CardTitle>
//             <CardDescription className="text-base">
//               Parcours chronologique de vos stages de formation
//             </CardDescription>
//           </CardHeader>
//           <CardContent className="p-6 space-y-4">
//             {/* GROUPE: EN COURS */}
//             {groupedInternships.in_progress.length > 0 && (
//               <div className="space-y-3">
//                 <button
//                   onClick={() => toggleGroup("in_progress")}
//                   className="w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 hover:shadow-md transition-all"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
//                       <Loader2 className="w-5 h-5 text-white animate-spin" />
//                     </div>
//                     <div className="text-left">
//                       <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
//                         Stages en cours
//                       </h3>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">
//                         {groupedInternships.in_progress.length} stage(s) actif(s)
//                       </p>
//                     </div>
//                   </div>
//                   {expandedGroups.in_progress ? (
//                     <ChevronUp className="w-5 h-5 text-gray-600" />
//                   ) : (
//                     <ChevronDown className="w-5 h-5 text-gray-600" />
//                   )}
//                 </button>

//                 {expandedGroups.in_progress && (
//                   <div className="space-y-3">
//                     {groupedInternships.in_progress.map((internship) => (
//                       <InternshipCard
//                         key={internship.id}
//                         internship={internship}
//                         isExpanded={expandedStages.includes(internship.id)}
//                         onToggle={() => toggleStage(internship.id)}
//                         onDownload={handleDownload}
//                         onAccessNotebook={handleAccessNotebook}
//                       />
//                     ))}
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* GROUPE: À VENIR */}
//             {groupedInternships.upcoming.length > 0 && (
//               <div className="space-y-3">
//                 <button
//                   onClick={() => toggleGroup("upcoming")}
//                   className="w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 hover:shadow-md transition-all"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-md">
//                       <Clock className="w-5 h-5 text-white" />
//                     </div>
//                     <div className="text-left">
//                       <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
//                         Stages à venir
//                       </h3>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">
//                         {groupedInternships.upcoming.length} stage(s) planifié(s)
//                       </p>
//                     </div>
//                   </div>
//                   {expandedGroups.upcoming ? (
//                     <ChevronUp className="w-5 h-5 text-gray-600" />
//                   ) : (
//                     <ChevronDown className="w-5 h-5 text-gray-600" />
//                   )}
//                 </button>

//                 {expandedGroups.upcoming && (
//                   <div className="space-y-3">
//                     {groupedInternships.upcoming.map((internship) => (
//                       <InternshipCard
//                         key={internship.id}
//                         internship={internship}
//                         isExpanded={expandedStages.includes(internship.id)}
//                         onToggle={() => toggleStage(internship.id)}
//                         onDownload={handleDownload}
//                         onAccessNotebook={handleAccessNotebook}
//                       />
//                     ))}
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* GROUPE: TERMINÉS */}
//             {groupedInternships.completed.length > 0 && (
//               <div className="space-y-3">
//                 <button
//                   onClick={() => toggleGroup("completed")}
//                   className="w-full flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 hover:shadow-md transition-all"
//                 >
//                   <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
//                       <CheckCircle2 className="w-5 h-5 text-white" />
//                     </div>
//                     <div className="text-left">
//                       <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
//                         Stages terminés
//                       </h3>
//                       <p className="text-sm text-gray-600 dark:text-gray-400">
//                         {groupedInternships.completed.length} stage(s) validé(s)
//                       </p>
//                     </div>
//                   </div>
//                   {expandedGroups.completed ? (
//                     <ChevronUp className="w-5 h-5 text-gray-600" />
//                   ) : (
//                     <ChevronDown className="w-5 h-5 text-gray-600" />
//                   )}
//                 </button>

//                 {expandedGroups.completed && (
//                   <div className="space-y-3">
//                     {groupedInternships.completed.map((internship) => (
//                       <InternshipCard
//                         key={internship.id}
//                         internship={internship}
//                         isExpanded={expandedStages.includes(internship.id)}
//                         onToggle={() => toggleStage(internship.id)}
//                         onDownload={handleDownload}
//                         onAccessNotebook={handleAccessNotebook}
//                       />
//                     ))}
//                   </div>
//                 )}
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

// // ============================================================================
// // COMPOSANT: INTERNSHIP CARD
// // ============================================================================

// interface InternshipCardProps {
//   internship: Internship;
//   isExpanded: boolean;
//   onToggle: () => void;
//   onDownload: (doc: Document) => void;
//   onAccessNotebook: (id: string) => void;
// }

// function InternshipCard({
//   internship,
//   isExpanded,
//   onToggle,
//   onDownload,
//   onAccessNotebook,
// }: InternshipCardProps) {
//   const statusConfig = getStatusConfig(internship.status);
//   const StatusIcon = statusConfig.icon;

//   return (
//     <Card className="shadow-lg hover:shadow-xl transition-all border-gray-200 dark:border-gray-700">
//       {/* HEADER */}
//       <button
//         onClick={onToggle}
//         className="w-full text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
//       >
//         <CardHeader className="p-4">
//           <div className="flex items-start gap-3">
//             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", statusConfig.bg)}>
//               <StatusIcon
//                 className={cn("w-5 h-5", statusConfig.color, internship.status === "in_progress" && "animate-spin")}
//               />
//             </div>

//             <div className="flex-1 min-w-0">
//               <div className="flex items-start justify-between gap-2">
//                 <h3 className="font-bold text-base text-gray-900 dark:text-gray-100 line-clamp-2">
//                   {internship.name}
//                 </h3>
//                 {isExpanded ? (
//                   <ChevronUp className="w-5 h-5 text-gray-400 shrink-0" />
//                 ) : (
//                   <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
//                 )}
//               </div>

//               <div className="flex flex-wrap items-center gap-2 mt-2">
//                 <Badge className={statusConfig.badge}>
//                   {statusConfig.label}
//                 </Badge>
//                 {internship.status === "upcoming" && (
//                   <Badge variant="outline" className="text-xs">
//                     <Clock className="w-3 h-3 mr-1" />
//                     {calculateDaysUntil(internship.startDate)}j
//                   </Badge>
//                 )}
//                 {internship.evaluation && (
//                   <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300">
//                     <Award className="w-3 h-3 mr-1" />
//                     {internship.evaluation.finalGrade}/20
//                   </Badge>
//                 )}
//               </div>

//               <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-2">
//                 <Building2 className="w-4 h-4" />
//                 <span className="truncate">{internship.site.hospital}</span>
//               </div>
//             </div>
//           </div>
//         </CardHeader>
//       </button>

//       {/* BODY */}
//       {isExpanded && (
//         <>
//           <Separator />
//           <CardContent className="p-4 space-y-4 bg-gray-50/50 dark:bg-gray-800/20">
//             {/* Lieu & Dates */}
//             <div className="grid grid-cols-2 gap-3">
//               <div>
//                 <div className="flex items-center gap-1.5 mb-1">
//                   <MapPin className="w-4 h-4 text-gray-400" />
//                   <span className="text-xs font-medium text-gray-500">Lieu</span>
//                 </div>
//                 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
//                   {internship.site.service}
//                 </p>
//                 <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
//                   {internship.site.location}
//                 </p>
//               </div>

//               <div>
//                 <div className="flex items-center gap-1.5 mb-1">
//                   <Calendar className="w-4 h-4 text-gray-400" />
//                   <span className="text-xs font-medium text-gray-500">Période</span>
//                 </div>
//                 <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
//                   {formatDate(internship.startDate)}
//                 </p>
//                 <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
//                   au {formatDate(internship.endDate)}
//                 </p>
//               </div>
//             </div>

//             <Separator />

//             {/* Superviseur */}
//             <div>
//               <div className="flex items-center gap-1.5 mb-2">
//                 <User className="w-4 h-4 text-gray-400" />
//                 <span className="text-xs font-medium text-gray-500">Maître de stage</span>
//               </div>
//               <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
//                 {internship.supervisor.name}
//               </p>
//               <div className="flex gap-2">
//                 <a
//                   href={`tel:${internship.supervisor.phone}`}
//                   className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-950 dark:text-green-300 transition-colors text-sm font-medium"
//                   onClick={(e) => e.stopPropagation()}
//                 >
//                   <Phone className="w-4 h-4" />
//                   Appeler
//                 </a>
//                 <a
//                   href={`mailto:${internship.supervisor.email}`}
//                   className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 transition-colors text-sm font-medium"
//                   onClick={(e) => e.stopPropagation()}
//                 >
//                   <Mail className="w-4 h-4" />
//                   Email
//                 </a>
//               </div>
//             </div>

//             <Separator />

//             {/* Objectifs */}
//             <div>
//               <div className="flex items-center gap-1.5 mb-2">
//                 <Target className="w-4 h-4 text-gray-400" />
//                 <span className="text-xs font-medium text-gray-500">Objectifs pédagogiques</span>
//               </div>
//               <ul className="space-y-1.5">
//                 {internship.objectives.map((obj, i) => (
//                   <li key={i} className="flex gap-2 text-sm text-gray-700 dark:text-gray-300">
//                     <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
//                     <span>{obj}</span>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Documents */}
//             {internship.documents.length > 0 && (
//               <>
//                 <Separator />
//                 <div>
//                   <div className="flex items-center gap-1.5 mb-2">
//                     <FileText className="w-4 h-4 text-gray-400" />
//                     <span className="text-xs font-medium text-gray-500">Documents</span>
//                   </div>
//                   <div className="grid grid-cols-2 gap-2">
//                     {internship.documents.map((doc) => (
//                       <button
//                         key={doc.id}
//                         onClick={(e) => {
//                           e.stopPropagation();
//                           onDownload(doc);
//                         }}
//                         className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
//                       >
//                         <Download className="w-4 h-4 text-indigo-600" />
//                         <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
//                           {doc.name}
//                         </span>
//                       </button>
//                     ))}
//                   </div>
//                 </div>
//               </>
//             )}

//             {/* Évaluation */}
//             {internship.evaluation && (
//               <>
//                 <Separator />
//                 <Card className="border-l-4 border-l-green-500 bg-green-50 dark:bg-green-950">
//                   <CardContent className="p-4 space-y-3">
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-3">
//                         <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
//                           <span className="text-xl font-bold text-white">
//                             {internship.evaluation.finalGrade}
//                           </span>
//                         </div>
//                         <div>
//                           <p className={cn("text-sm font-bold", getGradeMention(internship.evaluation.finalGrade).color)}>
//                             {getGradeMention(internship.evaluation.finalGrade).label}
//                           </p>
//                           <p className="text-xs text-gray-600 dark:text-gray-400">
//                             {formatDate(internship.evaluation.validatedDate)}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex gap-0.5">
//                         {[...Array(5)].map((_, i) => (
//                           <Star
//                             key={i}
//                             className={cn(
//                               "w-4 h-4",
//                               i < Math.round((internship.evaluation!.finalGrade / 20) * 5)
//                                 ? "fill-amber-400 text-amber-400"
//                                 : "text-gray-300"
//                             )}
//                           />
//                         ))}
//                       </div>
//                     </div>
//                     <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
//                       {internship.evaluation.comment}
//                     </p>
//                     <p className="text-xs text-gray-500 italic">
//                       — {internship.evaluation.validatedBy}
//                     </p>
//                   </CardContent>
//                 </Card>
//               </>
//             )}

//             {/* Action CTA */}
//             {internship.status === "in_progress" && internship.hasNotebook && (
//               <>
//                 <Separator />
//                 <Button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onAccessNotebook(internship.id);
//                   }}
//                   className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all"
//                   size="lg"
//                 >
//                   <BookOpen className="w-5 h-5 mr-2" />
//                   Accéder au carnet de stage
//                   <ArrowRight className="w-5 h-5 ml-2" />
//                 </Button>
//               </>
//             )}
//           </CardContent>
//         </>
//       )}
//     </Card>
//   );
// }