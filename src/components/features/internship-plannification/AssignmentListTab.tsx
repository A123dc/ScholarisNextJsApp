// "use client";

// import React, { useMemo } from "react";
// import { 
//   FileText, Filter, LayoutList, Search, GraduationCap, 
//   ClipboardCheck, MoreHorizontal, Eye, Edit, Trash2, 
//   Clock, AlertCircle, CheckCircle2, Loader2, RefreshCw 
// } from "lucide-react";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { TabsContent } from "@/components/ui/tabs";
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { 
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
//   DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
// } from "@/components/ui/dropdown-menu";
// import ContentLayout from "@/layout/ContentLayout";
// import { format } from "date-fns";
// import { fr } from "date-fns/locale";
// import { IAffectationPlannificationInternshipArea, IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes";
// import { useAssignmentData } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
// import { IGetInternshipAreas } from "@/types/internshipAreaType";

// interface AssignmentListTabProps {
//   listFilterLevel: string;
//   setListFilterLevel: (value: string) => void;
//   listFilterSpecialty: string;
//   setListFilterSpecialty: (value: string) => void;
//   listFilterStatus: string;
//   setListFilterStatus: (value: string) => void;
//   LEVELS: string[];
//   SPECIALTIES: string[];
//   students: IPlannificationStudent[]; 
//   sites: IGetInternshipAreas[];
//   onViewDetail: (assignment: IAffectationPlannificationInternshipArea) => void;
//   onEdit: (assignment: IAffectationPlannificationInternshipArea) => void;
//   onDelete: (id: string) => void;
// }

// export const AssignmentListTab = ({
//   listFilterLevel,
//   setListFilterLevel,
//   listFilterSpecialty,
//   setListFilterSpecialty,
//   listFilterStatus,
//   setListFilterStatus,
//   LEVELS,
//   SPECIALTIES,
//   onViewDetail,
//   onEdit,
//   onDelete
// }: AssignmentListTabProps) => {

//   const { assignments, loading, error, refresh } = useAssignmentData();

//   // 2. Client-side filtering logic
// const filteredData = useMemo(() => {
//   return assignments.filter((item) => {
//     // Case-insensitive status check
//     const matchStatus = 
//       listFilterStatus === "Tous" || 
//       item.status?.toLowerCase() === listFilterStatus.toLowerCase();

//     // Ensure these are "Tous" because the API data doesn't contain level/specialty yet
//     const matchLevel = listFilterLevel === "Tous";
//     const matchSpecialty = listFilterSpecialty === "Tous";

//     return matchStatus && matchLevel && matchSpecialty;
//   });
// }, [assignments, listFilterStatus, listFilterLevel, listFilterSpecialty]);

//   const assignmentColumns: TableColumn<IAffectationPlannificationInternshipArea>[] = [
//     {
//       key: "student_user_code",
//       label: "Étudiant",
//       priority: "medium",
//       render: (_, value) => (
//         <div>
//           <div className="font-semibold text-gray-900 dark:text-gray-100">{value.student_user_code}</div>
//           <div className="text-xs text-gray-500">Code Étudiant</div>
//         </div>
//       ),
//     },
//     {
//       key: "location_id",
//       label: "Lieu / Terrain",
//       priority: "high",
//       render: (_, value) => <span className="font-medium text-blue-600">{value.location_id}</span>,
//     },
//     {
//       key: "start_date",
//       label: "Période",
//       priority: "medium",
//       render: (_, value) => (
//         <div className="text-sm">
//           <div className="font-medium">
//             {value.start_date && format(new Date(value.start_date), "dd MMM yyyy", { locale: fr })}
//           </div>
//           <div className="text-gray-500 text-xs italic">
//             jusqu'au {value.end_date && format(new Date(value.end_date), "dd MMM yyyy", { locale: fr })}
//           </div>
//         </div>
//       ),
//     },
//     {
//       key: "status",
//       label: "Statut",
//       priority: "high",
//       render: (_, value) => {
//         const statusMap: Record<string, any> = {
//           planned: { label: "Planifié", color: "bg-blue-100 text-blue-700", icon: Clock },
//           PLANNED: { label: "Planifié", color: "bg-blue-100 text-blue-700", icon: Clock },
//           ongoing: { label: "En cours", color: "bg-amber-100 text-amber-700", icon: AlertCircle },
//           ONGOING: { label: "En cours", color: "bg-amber-100 text-amber-700", icon: AlertCircle },
//           completed: { label: "Terminé", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
//           validated: { label: "Validé", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
//         };
//         const current = statusMap[value.status] || { label: value, color: "bg-gray-100 text-gray-700", icon: AlertCircle };
//         const Icon = current.icon;
//         return (
//           <Badge className={`${current.color} flex items-center gap-1 w-fit border-none shadow-sm`}>
//             <Icon className="w-3.5 h-3.5" />
//             {current.label}
//           </Badge>
//         );
//       },
//     },
//     {
//       key: "placement_id",
//       label: "Actions",
//       priority: "high",
//       render: (value, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="h-8 w-8 p-0">
//               <MoreHorizontal className="h-4 w-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-48">
//             <DropdownMenuLabel>Options</DropdownMenuLabel>
//             <DropdownMenuItem onClick={() => onViewDetail(row)}>
//               <Eye className="mr-2 h-4 w-4" /> Détails
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => onEdit(row)}>
//               <Edit className="mr-2 h-4 w-4" /> Modifier
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem 
//               onClick={() => onDelete(value)} 
//               className="text-red-600 focus:text-red-600"
//             >
//               <Trash2 className="mr-2 h-4 w-4" /> Annuler l'affectation
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       ),
//     },
//   ];

//   return (
//     <TabsContent value="list" className="mt-0 space-y-6 outline-none">
//       {/* SECTION: Filters */}
//       <ContentLayout
//         title="Filtres de recherche"
//         icon={<Filter className="h-6 w-6 text-blue-600" />}
//         description="Filtrez les affectations en temps réel."
//         actions={
//           <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
//             <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
//             Actualiser
//           </Button>
//         }
//       >
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {/* Level Select */}
//           <div className="space-y-1">
//             <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
//                <GraduationCap className="w-4 h-4" /> Niveau Académique
//             </div>
//             <Select value={listFilterLevel} onValueChange={setListFilterLevel}>
//               <SelectTrigger className="w-full bg-background border shadow-sm"><SelectValue placeholder="Choisir un niveau" /></SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Tous les niveaux</SelectItem>
//                 {LEVELS.map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}
//               </SelectContent>
//             </Select>
//           </div>

//           {/* Specialty Select */}
//           <div className="space-y-1">
//             <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
//                <LayoutList className="w-4 h-4" /> Spécialité
//             </div>
//             <Select value={listFilterSpecialty} onValueChange={setListFilterSpecialty}>
//               <SelectTrigger className="w-full bg-background border shadow-sm"><SelectValue placeholder="Toutes spécialités" /></SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Toutes spécialités</SelectItem>
//                 {SPECIALTIES.map((spec) => <SelectItem key={spec} value={spec}>{spec}</SelectItem>)}
//               </SelectContent>
//             </Select>
//           </div>

//           {/* Status Select */}
//           <div className="space-y-1">
//             <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
//                <ClipboardCheck className="w-4 h-4" /> Statut
//             </div>
//             <Select value={listFilterStatus} onValueChange={setListFilterStatus}>
//               <SelectTrigger className="w-full bg-background border shadow-sm"><SelectValue placeholder="État actuel" /></SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Tous les statuts</SelectItem>
//                 <SelectItem value="planned">Planifié</SelectItem>
//                 <SelectItem value="ongoing">En cours</SelectItem>
//                 <SelectItem value="completed">Terminé</SelectItem>
//                 <SelectItem value="validated">Validé</SelectItem>
//               </SelectContent>
//             </Select>
//           </div>
//         </div>
//       </ContentLayout>

//       {/* SECTION: Data Table / States */}
//       <ContentLayout
//         title="Liste des Affectations"
//         description={`${filteredData.length} affectation(s) trouvée(s)`}
//         icon={<FileText className="w-6 h-6 text-blue-600" />}
//       >
//         <div className="mt-4">
//           {loading ? (
//             <div className="flex flex-col items-center justify-center p-20 space-y-4 border-2 border-dashed rounded-xl">
//               <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
//               <p className="text-sm font-medium text-muted-foreground">Chargement des données...</p>
//             </div>
//           ) : error ? (
//             <Alert variant="destructive">
//               <AlertCircle className="h-4 w-4" />
//               <AlertTitle>Erreur</AlertTitle>
//               <AlertDescription>{error}</AlertDescription>
//               <Button variant="outline" size="sm" className="mt-2" onClick={refresh}>Réessayer</Button>
//             </Alert>
//           ) : filteredData.length === 0 ? (
//             <div className="border-2 border-dashed rounded-xl bg-gray-50/50 p-10 text-center">
//               <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
//               <h3 className="text-lg font-semibold">Aucun résultat</h3>
//               <p className="text-sm text-muted-foreground mt-1">Aucune affectation ne correspond à vos critères.</p>
//             </div>
//           ) : (
//             <div className="border rounded-lg overflow-hidden shadow-sm bg-white">
//               <ResponsiveTable
//                 columns={assignmentColumns}
//                 data={filteredData}
//                 searchKey={["student_user_code", "location_id", "status"]}
//                 paginate={10}
//                 locale="fr"
//                 keyField="placement_id"
//               />
//             </div>
//           )}
//         </div>
//       </ContentLayout>
//     </TabsContent>
//   );
// };

