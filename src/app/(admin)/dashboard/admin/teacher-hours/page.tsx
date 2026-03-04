"use client";

import React, { useMemo } from "react";
import { Clock, Calendar, ShieldCheck, RefreshCcw, FileText, Send } from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import { Button } from "@/components/ui/button";
import UserTimesheetListSection from "@/components/features/admin-teacherTimesheet/UserTimesheetListSection";
import { useAdminTeacherTimesheet } from "@/hooks/feature/teacher-timesheet/useTeacherTimesheetData";

export default function TeacherAuditPage() {
  // 1. Initialize the Admin Hook
  const { timesheets, isLoading, refresh } = useAdminTeacherTimesheet();

  // 2. Calculate Statistics dynamically from timesheets
  const stats = useMemo(() => {
    const totalMinutes = timesheets.reduce((acc, curr) => acc + curr.total_minutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);
    const weekCount = timesheets.length;
    
    // Status Tracking Logic
    // Adjust strings "DRAFT" or "SUBMITTED" to match your exact backend API values
    const draftCount = timesheets.filter(ts => ts.status_code === "DRAFT").length;
    const submittedCount = timesheets.filter(ts => ts.status_code === "SUBMITTED").length;
    const Approvecount = timesheets.filter(ts => ts.status_code === "APPROVED").length;

    return { totalHours, weekCount, draftCount, submittedCount, Approvecount };
  }, [timesheets]);

  return (
    <>
      <PageHeader
        title="Audit des Heures"
        description={"Consultation des feuilles de temps"}
        Icon={ShieldCheck}
      >
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => refresh()} 
          disabled={isLoading}
        >
          <RefreshCcw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </PageHeader>

      <div className="space-y-4 p-2 md:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Total Cumulé"
            value={`${stats.totalHours}h`}
            icon={Clock}
            variant="info"
            compact
          />
          <StatCard
            title="Semaines Enregistrées"
            value={stats.weekCount}
            icon={Calendar}
            variant="purple"
            compact
          />
          <StatCard
            title="Heur Approver"
            // title="Brouillons / Soumis"
            // value={`${stats.draftCount} / ${stats.submittedCount}`}
            value = {`${stats.Approvecount}`}
            icon={FileText}
            variant="success"
            compact
          />
        </div>

        <UserTimesheetListSection 
          items={timesheets} 
          isLoading={isLoading} 
          refresh={refresh}
        />
      </div>
    </>
  );
}







// "use client";

// import React, { useState } from "react";
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { Badge } from "@/components/ui/badge";
// import { Checkbox } from "@/components/ui/checkbox";
// import {
//   Calendar,
//   CheckCircle2,
//   XCircle,
//   Clock,
//   AlertTriangle,
//   Users,
//   FileCheck,
//   TrendingUp,
//   Eye,
// } from "lucide-react";
// import { Alert, AlertDescription } from "@/components/ui/alert";

// // Types
// interface Teacher {
//   id: string;
//   name: string;
//   email: string;
//   department: string;
//   declaredHours: number;
//   status: "pending" | "validated" | "rejected";
//   hasAnomaly: boolean;
//   coursesCount: number;
// }

// // Mock data avec détection d'anomalies
// const generateMockData = (): Teacher[] => [
//   {
//     id: "1",
//     name: "Dr. Marie Dupont",
//     email: "marie.dupont@example.com",
//     department: "Soins Infirmiers",
//     declaredHours: 42,
//     status: "pending",
//     hasAnomaly: false,
//     coursesCount: 8,
//   },
//   {
//     id: "2",
//     name: "Prof. Jean Martin",
//     email: "jean.martin@example.com",
//     department: "Radiologie",
//     declaredHours: 28,
//     status: "validated",
//     hasAnomaly: false,
//     coursesCount: 6,
//   },
//   {
//     id: "3",
//     name: "Dr. Sophie Bernard",
//     email: "sophie.bernard@example.com",
//     department: "Pharmacologie",
//     declaredHours: 65,
//     status: "pending",
//     hasAnomaly: true,
//     coursesCount: 12,
//   },
//   {
//     id: "4",
//     name: "Dr. Pierre Lefebvre",
//     email: "pierre.lefebvre@example.com",
//     department: "Kinésithérapie",
//     declaredHours: 8,
//     status: "pending",
//     hasAnomaly: true,
//     coursesCount: 2,
//   },
//   {
//     id: "5",
//     name: "Prof. Isabelle Rousseau",
//     email: "isabelle.rousseau@example.com",
//     department: "Nutrition",
//     declaredHours: 35,
//     status: "pending",
//     hasAnomaly: false,
//     coursesCount: 7,
//   },
//   {
//     id: "6",
//     name: "Dr. Laurent Mercier",
//     email: "laurent.mercier@example.com",
//     department: "Cardiologie",
//     declaredHours: 40,
//     status: "validated",
//     hasAnomaly: false,
//     coursesCount: 9,
//   },
//   {
//     id: "7",
//     name: "Dr. Claire Dubois",
//     email: "claire.dubois@example.com",
//     department: "Pédiatrie",
//     declaredHours: 32,
//     status: "pending",
//     hasAnomaly: false,
//     coursesCount: 7,
//   },
//   {
//     id: "8",
//     name: "Prof. Antoine Blanc",
//     email: "antoine.blanc@example.com",
//     department: "Chirurgie",
//     declaredHours: 45,
//     status: "pending",
//     hasAnomaly: false,
//     coursesCount: 10,
//   },
// ];

// export default function VacataireHoursValidation() {
//   const [selectedMonth, setSelectedMonth] = useState("2025-12");
//   const [teachers, setTeachers] = useState<Teacher[]>(generateMockData());
//   const [selectedTeachers, setSelectedTeachers] = useState<string[]>([]);
//   const [validationDialog, setValidationDialog] = useState(false);
//   const [anomalyDialog, setAnomalyDialog] = useState(false);
//   const [currentTeacher, setCurrentTeacher] = useState<Teacher | null>(null);
//   const [anomalyMessage, setAnomalyMessage] = useState("");
//   const [bulkValidation, setBulkValidation] = useState(false);

//   // Stats calculées
//   const stats = {
//     total: teachers.length,
//     pending: teachers.filter((t) => t.status === "pending").length,
//     validated: teachers.filter((t) => t.status === "validated").length,
//     anomalies: teachers.filter((t) => t.hasAnomaly && t.status === "pending")
//       .length,
//     totalHours: teachers.reduce((acc, t) => acc + t.declaredHours, 0),
//   };

//   // Gestion de la sélection
//   const toggleTeacherSelection = (id: string) => {
//     setSelectedTeachers((prev) =>
//       prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
//     );
//   };

//   const toggleAllSelection = () => {
//     const pendingTeachers = teachers
//       .filter((t) => t.status === "pending")
//       .map((t) => t.id);
//     setSelectedTeachers((prev) =>
//       prev.length === pendingTeachers.length ? [] : pendingTeachers
//     );
//   };

//   // Validation
//   const handleValidate = (teacherId?: string) => {
//     if (teacherId) {
//       const teacher = teachers.find((t) => t.id === teacherId);
//       setCurrentTeacher(teacher || null);
//       setBulkValidation(false);
//     } else {
//       setBulkValidation(true);
//     }
//     setValidationDialog(true);
//   };

//   const confirmValidation = () => {
//     if (bulkValidation) {
//       setTeachers((prev) =>
//         prev.map((t) =>
//           selectedTeachers.includes(t.id) ? { ...t, status: "validated" } : t
//         )
//       );
//       setSelectedTeachers([]);
//     } else if (currentTeacher) {
//       setTeachers((prev) =>
//         prev.map((t) =>
//           t.id === currentTeacher.id ? { ...t, status: "validated" } : t
//         )
//       );
//     }
//     setValidationDialog(false);
//   };

//   // Anomalie
//   const handleAnomaly = (teacher: Teacher) => {
//     setCurrentTeacher(teacher);
//     setAnomalyDialog(true);
//     setAnomalyMessage("");
//   };

//   const submitAnomaly = () => {
//     // Logique d'envoi du signalement
//     console.log("Anomalie signalée:", {
//       teacher: currentTeacher,
//       message: anomalyMessage,
//     });
//     setAnomalyDialog(false);
//   };

//   // Navigation vers la page de détails
//   const handleViewDetails = (teacher: Teacher) => {
//     // Ici, tu peux naviguer vers ta page de détails
//     // router.push(`/teachers/${teacher.id}/courses`);
//     console.log("Voir détails:", teacher);
//   };

//   // Colonnes pour le tableau principal
//   const columns: TableColumn<Teacher>[] = [
//     {
//       key: "select",
//       label: "",
//       priority: "high",
//       render: (_, row) => (
//         <div onClick={(e) => e.stopPropagation()}>
//           <Checkbox
//             checked={selectedTeachers.includes(row.id)}
//             onCheckedChange={() => toggleTeacherSelection(row.id)}
//             disabled={row.status !== "pending"}
//             className="border-2"
//           />
//         </div>
//       ),
//     },
//     {
//       key: "name",
//       label: "Enseignant",
//       priority: "high",
//       render: (_, row) => (
//         <div className="flex items-center gap-3">
//           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm">
//             {row.name
//               .split(" ")
//               .map((n) => n[0])
//               .join("")}
//           </div>
//           <div>
//             <div className="font-semibold text-gray-900 dark:text-gray-100">
//               {row.name}
//             </div>
//             <div className="text-xs text-gray-500 dark:text-gray-400">
//               {row.department}
//             </div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       key: "declaredHours",
//       label: "Heures",
//       priority: "high",
//       render: (value, row) => (
//         <div className="flex items-center gap-2">
//           <div className="flex items-center gap-1.5">
//             <Clock className="w-4 h-4 text-blue-500" />
//             <span className="font-semibold text-gray-900 dark:text-gray-100">
//               {value}h
//             </span>
//           </div>
//           {row.hasAnomaly && (
//             <Badge
//               variant="destructive"
//               className="text-xs flex items-center gap-1"
//             >
//               <AlertTriangle className="w-3 h-3" />
//               Anomalie
//             </Badge>
//           )}
//         </div>
//       ),
//     },
//     {
//       key: "coursesCount",
//       label: "Cours",
//       priority: "medium",
//       render: (value) => (
//         <span className="text-sm text-gray-600 dark:text-gray-400">
//           {value} cours
//         </span>
//       ),
//     },
//     {
//       key: "status",
//       label: "Statut",
//       priority: "medium",
//       render: (value) => {
//         const statusConfig = {
//           pending: {
//             label: "En attente",
//             color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
//             icon: Clock,
//           },
//           validated: {
//             label: "Validé",
//             color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
//             icon: CheckCircle2,
//           },
//           rejected: {
//             label: "Rejeté",
//             color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
//             icon: XCircle,
//           },
//         };
//         const config = statusConfig[value as keyof typeof statusConfig];
//         const Icon = config.icon;

//         return (
//           <Badge
//             className={`${config.color} border font-medium flex items-center gap-1.5 w-fit`}
//           >
//             <Icon className="w-3.5 h-3.5" />
//             {config.label}
//           </Badge>
//         );
//       },
//     },
//     {
//       key: "actions",
//       label: "Actions",
//       priority: "high",
//       render: (_, row) => (
//         <div
//           className="flex items-center gap-2"
//           onClick={(e) => e.stopPropagation()}
//         >
//           <Button
//             size="sm"
//             variant="outline"
//             onClick={() => handleViewDetails(row)}
//             className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:hover:bg-blue-900/20"
//           >
//             <Eye className="w-4 h-4 mr-1" />
//             Détails
//           </Button>
//           {row.status === "pending" && (
//             <>
//               <Button
//                 size="sm"
//                 variant="default"
//                 onClick={() => handleValidate(row.id)}
//                 className="bg-green-600 hover:bg-green-700"
//               >
//                 <CheckCircle2 className="w-4 h-4 mr-1" />
//                 Valider
//               </Button>
//               {row.hasAnomaly && (
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   onClick={() => handleAnomaly(row)}
//                   className="border-orange-300 text-orange-700 hover:bg-orange-50 dark:border-orange-700 dark:text-orange-400 dark:hover:bg-orange-900/20"
//                 >
//                   <AlertTriangle className="w-4 h-4 mr-1" />
//                   Signaler
//                 </Button>
//               )}
//             </>
//           )}
//           {row.status === "validated" && (
//             <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700">
//               <CheckCircle2 className="w-3 h-3 mr-1" />
//               Validé
//             </Badge>
//           )}
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto space-y-6">
//         {/* Header avec sélecteur de mois intégré */}
//         <div className="space-y-4">
//           <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
//             <div className="flex-1">
//               <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
//                 <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
//                   <FileCheck className="w-6 h-6 text-white" />
//                 </div>
//                 Validation Heures Vacataires
//               </h1>
//               <p className="text-gray-600 dark:text-gray-400 mt-2">
//                 Département Ressources Humaines - Formation Sanitaire
//               </p>
//             </div>

//             {/* Sélecteur de mois responsive */}
//             <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-xl px-4 py-3 shadow-sm border border-gray-200 dark:border-gray-700">
//               <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
//               <Select value={selectedMonth} onValueChange={setSelectedMonth}>
//                 <SelectTrigger className="w-[180px] border-0 focus:ring-0 focus:ring-offset-0 h-auto p-0 font-semibold text-gray-900 dark:text-gray-100">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="2025-12">Décembre 2025</SelectItem>
//                   <SelectItem value="2025-11">Novembre 2025</SelectItem>
//                   <SelectItem value="2025-10">Octobre 2025</SelectItem>
//                   <SelectItem value="2025-09">Septembre 2025</SelectItem>
//                   <SelectItem value="2025-08">Août 2025</SelectItem>
//                   <SelectItem value="2025-07">Juillet 2025</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
//           <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
//             <CardContent className="p-4 md:p-5">
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
//                     Total Enseignants
//                   </p>
//                   <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
//                     <Users className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
//                   </div>
//                 </div>
//                 <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
//                   {stats.total}
//                 </p>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-l-4 border-l-amber-500 shadow-md hover:shadow-lg transition-shadow">
//             <CardContent className="p-4 md:p-5">
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
//                     En Attente
//                   </p>
//                   <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
//                     <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-600 dark:text-amber-400" />
//                   </div>
//                 </div>
//                 <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
//                   {stats.pending}
//                 </p>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
//             <CardContent className="p-4 md:p-5">
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
//                     Validés
//                   </p>
//                   <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
//                     <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-green-600 dark:text-green-400" />
//                   </div>
//                 </div>
//                 <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
//                   {stats.validated}
//                 </p>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-l-4 border-l-orange-500 shadow-md hover:shadow-lg transition-shadow">
//             <CardContent className="p-4 md:p-5">
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
//                     Anomalies
//                   </p>
//                   <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
//                     <AlertTriangle className="w-4 h-4 md:w-5 md:h-5 text-orange-600 dark:text-orange-400" />
//                   </div>
//                 </div>
//                 <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
//                   {stats.anomalies}
//                 </p>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-l-4 border-l-indigo-500 shadow-md hover:shadow-lg transition-shadow col-span-2 md:col-span-1">
//             <CardContent className="p-4 md:p-5">
//               <div className="flex flex-col gap-2">
//                 <div className="flex items-center justify-between">
//                   <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400">
//                     Total Heures
//                   </p>
//                   <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
//                     <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-indigo-600 dark:text-indigo-400" />
//                   </div>
//                 </div>
//                 <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
//                   {stats.totalHours}h
//                 </p>
//               </div>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Alerte anomalies */}
//         {stats.anomalies > 0 && (
//           <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
//             <AlertTriangle className="h-5 w-5 text-orange-600" />
//             <AlertDescription className="text-orange-800 dark:text-orange-200 font-medium">
//               {stats.anomalies} enseignant(s) avec des heures inhabituelles
//               nécessitent votre attention
//             </AlertDescription>
//           </Alert>
//         )}

//         {/* Actions en masse */}
//         {selectedTeachers.length > 0 && (
//           <Card className="shadow-lg border-blue-200 dark:border-blue-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
//             <CardContent className="p-4">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
//                 <div className="flex items-center gap-3">
//                   <Checkbox
//                     checked={
//                       selectedTeachers.length ===
//                       teachers.filter((t) => t.status === "pending").length
//                     }
//                     onCheckedChange={toggleAllSelection}
//                     className="border-2"
//                   />
//                   <span className="font-semibold text-gray-900 dark:text-gray-100">
//                     {selectedTeachers.length} enseignant(s) sélectionné(s)
//                   </span>
//                 </div>
//                 <Button
//                   onClick={() => handleValidate()}
//                   className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
//                 >
//                   <CheckCircle2 className="w-4 h-4 mr-2" />
//                   Valider la sélection
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>
//         )}

//         {/* Tableau principal */}
//         <Card className="shadow-xl border-gray-200 dark:border-gray-700">
//           <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
//             <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
//               <Users className="w-5 h-5 text-blue-600" />
//               Liste des Enseignants Vacataires
//             </CardTitle>
//             <CardDescription>
//               Gérez les validations des heures déclarées par les enseignants
//             </CardDescription>
//           </CardHeader>
//           <CardContent className="p-0">
//             <ResponsiveTable
//               columns={columns}
//               data={teachers}
//               searchKey={["name", "email", "department"]}
//               paginate={10}
//               locale="fr"
//               keyField="id"
//             />
//           </CardContent>
//         </Card>

//         {/* Dialog Validation */}
//         <Dialog open={validationDialog} onOpenChange={setValidationDialog}>
//           <DialogContent className="sm:max-w-md">
//             <DialogHeader>
//               <DialogTitle className="flex items-center gap-2 text-xl">
//                 <CheckCircle2 className="w-6 h-6 text-green-600" />
//                 Confirmer la validation
//               </DialogTitle>
//               <DialogDescription>
//                 {bulkValidation ? (
//                   <>
//                     Vous êtes sur le point de valider les heures de{" "}
//                     <strong>{selectedTeachers.length}</strong> enseignant(s).
//                   </>
//                 ) : (
//                   <>
//                     Vous êtes sur le point de valider les heures de{" "}
//                     <strong>{currentTeacher?.name}</strong> (
//                     {currentTeacher?.declaredHours}h).
//                   </>
//                 )}
//               </DialogDescription>
//             </DialogHeader>
//             <div className="py-4">
//               <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
//                 <AlertDescription className="text-sm text-gray-700 dark:text-gray-300">
//                   Cette action déclenchera le processus de paiement pour les
//                   heures validées. Cette opération est irréversible.
//                 </AlertDescription>
//               </Alert>
//             </div>
//             <DialogFooter className="gap-2 sm:gap-0">
//               <Button
//                 variant="outline"
//                 onClick={() => setValidationDialog(false)}
//                 className="w-full sm:w-auto"
//               >
//                 Annuler
//               </Button>
//               <Button
//                 onClick={confirmValidation}
//                 className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
//               >
//                 <CheckCircle2 className="w-4 h-4 mr-2" />
//                 Confirmer
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* Dialog Anomalie */}
//         <Dialog open={anomalyDialog} onOpenChange={setAnomalyDialog}>
//           <DialogContent className="sm:max-w-lg">
//             <DialogHeader>
//               <DialogTitle className="flex items-center gap-2 text-xl">
//                 <AlertTriangle className="w-6 h-6 text-orange-600" />
//                 Signaler une anomalie
//               </DialogTitle>
//               <DialogDescription>
//                 Enseignant: <strong>{currentTeacher?.name}</strong> (
//                 {currentTeacher?.declaredHours}h déclarées)
//               </DialogDescription>
//             </DialogHeader>
//             <div className="py-4 space-y-4">
//               <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
//                 <AlertDescription className="text-sm text-gray-700 dark:text-gray-300">
//                   {currentTeacher && currentTeacher.declaredHours > 50 ? (
//                     <>
//                       <strong>Heures élevées détectées:</strong> Ce montant
//                       dépasse significativement la moyenne habituelle (35h).
//                     </>
//                   ) : (
//                     <>
//                       <strong>Heures faibles détectées:</strong> Ce montant est
//                       inférieur à la moyenne habituelle.
//                     </>
//                   )}
//                 </AlertDescription>
//               </Alert>

//               <div className="space-y-2">
//                 <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
//                   Message au département RH
//                 </label>
//                 <Textarea
//                   placeholder="Décrivez l'anomalie constatée et les vérifications nécessaires..."
//                   value={anomalyMessage}
//                   onChange={(e) => setAnomalyMessage(e.target.value)}
//                   rows={4}
//                   className="resize-none"
//                 />
//               </div>
//             </div>
//             <DialogFooter className="gap-2 sm:gap-0">
//               <Button
//                 variant="outline"
//                 onClick={() => setAnomalyDialog(false)}
//                 className="w-full sm:w-auto"
//               >
//                 Annuler
//               </Button>
//               <Button
//                 onClick={submitAnomaly}
//                 disabled={!anomalyMessage.trim()}
//                 className="bg-orange-600 hover:bg-orange-700 w-full sm:w-auto"
//               >
//                 <AlertTriangle className="w-4 h-4 mr-2" />
//                 Envoyer
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>
//       </div>
//     </div>
//   );
// }