// "use client";

// import React from "react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Progress } from "@/components/ui/progress";
// import { Badge } from "@/components/ui/badge";
// import { 
//   Calendar as CalendarIcon, 
//   TrendingUp, 
//   Award,
//   Users
// } from "lucide-react";

// // Real Types from your page.tsx
// import { 
//   IPlannificationStudent, 
//   TimelineBlock 
// } from "@/types/plannificationInternshipAreasTypes";
// import { IGetInternshipAreas } from "@/types/internshipAreaType";

// interface OverviewTabProps {
//   selectedYear: string;
//   setSelectedYear: (year: string) => void;
//   overviewLevel: string;
//   setOverviewLevel: (level: string) => void;
//   levels: string[];
//   months: string[];
//   timelineBlocks: TimelineBlock[];
//   sites: IGetInternshipAreas[];      // Updated to real type
//   students: IPlannificationStudent[]; // Updated to real type
// }

// export default function PlannificationInternshipAreasOverviewTab({
//   selectedYear,
//   setSelectedYear,
//   overviewLevel,
//   setOverviewLevel,
//   levels,
//   months,
//   timelineBlocks,
//   sites,
//   students,
// }: OverviewTabProps) {

//   return (
//     <div className="mt-6 space-y-6">
//       {/* Filters Section */}
//       <Card className="shadow-md border-gray-200 dark:border-gray-700">
//         <CardContent className="p-4">
//           <div className="flex flex-col sm:flex-row gap-3">
//             <Select value={selectedYear} onValueChange={setSelectedYear}>
//               <SelectTrigger className="w-full sm:w-[200px]">
//                 <SelectValue placeholder="Choisir l'année" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="2024-2025">Année 2024-2025</SelectItem>
//                 <SelectItem value="2023-2024">Année 2023-2024</SelectItem>
//               </SelectContent>
//             </Select>

//             <Select value={overviewLevel} onValueChange={setOverviewLevel}>
//               <SelectTrigger className="w-full sm:w-[200px]">
//                 <SelectValue placeholder="Choisir le niveau" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Tous les niveaux</SelectItem>
//                 {levels.map((level) => (
//                   <SelectItem key={level} value={level}>{level}</SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//         </CardContent>
//       </Card>

//       {/* Main Timeline Card */}
//       <Card className="shadow-xl border-gray-200 dark:border-gray-700">
//         <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
//           <CardTitle className="flex items-center gap-2">
//             <CalendarIcon className="w-5 h-5 text-blue-600" />
//             Calendrier Annuel des Stages
//           </CardTitle>
//           <CardDescription>Visualisation chronologique des périodes de stage</CardDescription>
//         </CardHeader>
//         <CardContent className="p-6">
//           <div className="space-y-6 overflow-x-auto">
//             {/* Months Header */}
//             <div className="flex min-w-[800px]">
//               <div className="w-40 flex-shrink-0" />
//               <div className="flex-1 grid grid-cols-12 gap-1">
//                 {months.map((month) => (
//                   <div key={month} className="text-xs font-semibold text-gray-600 dark:text-gray-400 text-center">
//                     {month}
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Level Timelines */}
//             {levels
//               .filter((level) => overviewLevel === "Tous" || level === overviewLevel)
//               .map((level) => (
//                 <div key={level} className="space-y-2 min-w-[800px]">
//                   <div className="flex items-center gap-4">
//                     <div className="w-40 flex-shrink-0">
//                       <div className="flex items-center gap-2">
//                         <div className="w-2 h-2 rounded-full bg-blue-600" />
//                         <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{level}</p>
//                       </div>
//                     </div>
//                     <div className="flex-1 relative h-16 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
//                       {timelineBlocks
//                         .filter((block) => block.level === level)
//                         .map((block) => {
//                           const left = (block.startMonth / 12) * 100;
//                           const width = ((block.endMonth - block.startMonth) / 12) * 100;
//                           return (
//                             <div
//                               key={block.id}
//                               className="absolute top-2 bottom-2 rounded-lg cursor-pointer hover:scale-105 transition-transform group shadow-md"
//                               style={{ left: `${left}%`, width: `${width}%`, backgroundColor: block.color }}
//                             >
//                               <div className="h-full flex flex-col justify-center px-3">
//                                 <p className="text-white text-xs font-bold truncate">{block.internshipType}</p>
//                                 <p className="text-white/90 text-[10px] font-medium">{block.studentsCount} étud.</p>
//                               </div>
//                             </div>
//                           );
//                         })}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//           </div>
//         </CardContent>
//       </Card>

//       {/* Stats and Rankings Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
//         {/* Fill Rate Card (Sites Occupancy) */}
//         <Card className="shadow-lg border-gray-200 dark:border-gray-700">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2 text-lg">
//               <TrendingUp className="w-5 h-5 text-green-600" />
//               Taux d'Occupation des Terrains
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-4">
//             {sites.length > 0 ? sites.slice(0, 5).map((site) => {
//                 // Use a safe type cast to access the properties
//                 const avail = site.availability as any;
                
//                 const total = typeof avail === 'object' ? Number(avail?.total || 1) : 1; 
//                 const occupied = typeof avail === 'object' ? Number(avail?.occupied || 0) : 0;
                
//                 const percentage = (occupied / total) * 100;
//                 return (
//                   <div key={site.location_id} className="space-y-2">
//                     <div className="flex justify-between text-sm">
//                       <span className="font-medium text-gray-700 dark:text-gray-300">
//                         {site.name}
//                       </span>
//                       <span className="font-semibold text-gray-900 dark:text-gray-100">
//                         {occupied}/{total}
//                       </span>
//                     </div>
//                     <Progress value={percentage} className="h-2" />
//                   </div>
//                 );
//               }) : (
//                 <p className="text-sm text-muted-foreground text-center py-4">Aucune donnée de terrain disponible</p>
//               )}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Top Performances Card (Students) */}
//         <Card className="shadow-lg border-gray-200 dark:border-gray-700">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2 text-lg">
//               <Award className="w-5 h-5 text-amber-600" />
//               Étudiants par Excellence
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-3">
//               {students.length > 0 ? students
//                 .slice(0, 4) // Taking top 4 from the list
//                 .map((student, index) => (
//                   <div
//                     key={student.user_code}
//                     className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-800 dark:to-blue-900/10 border border-gray-200 dark:border-gray-700"
//                   >
//                     <div className="flex items-center gap-3">
//                       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
//                         <Users className="w-4 h-4" />
//                       </div>
//                       <div>
//                         <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
//                           {student.first_name} {student.last_name}
//                         </p>
//                         <p className="text-xs text-gray-500 dark:text-gray-400">
//                           {student.cirriculum?.study_level || "N/A"}
//                         </p>
//                       </div>
//                     </div>
//                     <Badge variant="outline" className="border-blue-200 text-blue-700">
//                       {student.user_code}
//                     </Badge>
//                   </div>
//                 )) : (
//                 <p className="text-sm text-muted-foreground text-center py-4">Aucun étudiant chargé</p>
//               )}
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }





// import React from "react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Progress } from "@/components/ui/progress";
// import { Badge } from "@/components/ui/badge";
// import { 
//   Calendar as CalendarIcon, 
//   TrendingUp, 
//   Award 
// } from "lucide-react";

// // Types based on your original structure
// interface InternshipSite {
//   id: string;
//   hospital: string;
//   name: string;
//   capacity: number;
//   currentOccupancy: number;
//   specialty: string;
//   assignedStudents: string[];
// }

// interface Student {
//   id: string;
//   name: string;
//   level: string;
//   isAssigned: boolean;
//   gpa?: number;
// }

// interface TimelineBlock {
//   id: string;
//   level: string;
//   internshipType: string;
//   startMonth: number;
//   endMonth: number;
//   color: string;
//   studentsCount: number;
// }

// interface OverviewTabProps {
//   selectedYear: string;
//   setSelectedYear: (year: string) => void;
//   overviewLevel: string;
//   setOverviewLevel: (level: string) => void;
//   levels: string[];
//   months: string[];
//   timelineBlocks: TimelineBlock[];
//   sites: InternshipSite[];
//   students: Student[];
// }

// export default function PlannificationInternshipAreasOverviewTab({
//   selectedYear,
//   setSelectedYear,
//   overviewLevel,
//   setOverviewLevel,
//   levels,
//   months,
//   timelineBlocks,
//   sites,
//   students,
// }: OverviewTabProps) {
//   return (
//     <div className="mt-6 space-y-6">
//       {/* Filters Section */}
//       <Card className="shadow-md border-gray-200 dark:border-gray-700">
//         <CardContent className="p-4">
//           <div className="flex flex-col sm:flex-row gap-3">
//             <Select value={selectedYear} onValueChange={setSelectedYear}>
//               <SelectTrigger className="w-full sm:w-[200px]">
//                 <SelectValue placeholder="Choisir l'année" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="2024-2025">Année 2024-2025</SelectItem>
//                 <SelectItem value="2023-2024">Année 2023-2024</SelectItem>
//               </SelectContent>
//             </Select>

//             <Select value={overviewLevel} onValueChange={setOverviewLevel}>
//               <SelectTrigger className="w-full sm:w-[200px]">
//                 <SelectValue placeholder="Choisir le niveau" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Tous les niveaux</SelectItem>
//                 {levels.map((level) => (
//                   <SelectItem key={level} value={level}>
//                     {level}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>
//         </CardContent>
//       </Card>

//       {/* Main Timeline Card */}
//       <Card className="shadow-xl border-gray-200 dark:border-gray-700">
//         <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
//           <CardTitle className="flex items-center gap-2">
//             <CalendarIcon className="w-5 h-5 text-blue-600" />
//             Calendrier Annuel des Stages
//           </CardTitle>
//           <CardDescription>
//             Visualisation chronologique des périodes de stage
//           </CardDescription>
//         </CardHeader>
//         <CardContent className="p-6">
//           <div className="space-y-6 overflow-x-auto">
//             {/* Months Header */}
//             <div className="flex min-w-[800px]">
//               <div className="w-40 flex-shrink-0" />
//               <div className="flex-1 grid grid-cols-12 gap-1">
//                 {months.map((month) => (
//                   <div
//                     key={month}
//                     className="text-xs font-semibold text-gray-600 dark:text-gray-400 text-center"
//                   >
//                     {month}
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Level Timelines */}
//             {levels
//               .filter((level) => overviewLevel === "Tous" || level === overviewLevel)
//               .map((level) => (
//                 <div key={level} className="space-y-2 min-w-[800px]">
//                   <div className="flex items-center gap-4">
//                     <div className="w-40 flex-shrink-0">
//                       <div className="flex items-center gap-2">
//                         <div className="w-2 h-2 rounded-full bg-blue-600" />
//                         <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
//                           {level}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="flex-1 relative h-16 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
//                       {timelineBlocks
//                         .filter((block) => block.level === level)
//                         .map((block) => {
//                           const left = (block.startMonth / 12) * 100;
//                           const width = ((block.endMonth - block.startMonth) / 12) * 100;

//                           return (
//                             <div
//                               key={block.id}
//                               className="absolute top-2 bottom-2 rounded-lg cursor-pointer hover:scale-105 transition-transform group shadow-md"
//                               style={{
//                                 left: `${left}%`,
//                                 width: `${width}%`,
//                                 backgroundColor: block.color,
//                               }}
//                             >
//                               <div className="h-full flex flex-col justify-center px-3">
//                                 <p className="text-white text-xs font-bold truncate">
//                                   {block.internshipType}
//                                 </p>
//                                 <p className="text-white/90 text-[10px] font-medium">
//                                   {block.studentsCount} étud.
//                                 </p>
//                               </div>
//                             </div>
//                           );
//                         })}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//           </div>
//         </CardContent>
//       </Card>

//       {/* Stats and Rankings Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Fill Rate Card */}
//         <Card className="shadow-lg border-gray-200 dark:border-gray-700">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2 text-lg">
//               <TrendingUp className="w-5 h-5 text-green-600" />
//               Taux de Remplissage
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-4">
//               {sites.slice(0, 4).map((site) => {
//                 const percentage = (site.currentOccupancy / site.capacity) * 100;
//                 return (
//                   <div key={site.id} className="space-y-2">
//                     <div className="flex justify-between text-sm">
//                       <span className="font-medium text-gray-700 dark:text-gray-300">
//                         {site.hospital} - {site.name}
//                       </span>
//                       <span className="font-semibold text-gray-900 dark:text-gray-100">
//                         {site.currentOccupancy}/{site.capacity}
//                       </span>
//                     </div>
//                     <Progress value={percentage} className="h-2" />
//                   </div>
//                 );
//               })}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Top Performances Card */}
//         <Card className="shadow-lg border-gray-200 dark:border-gray-700">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2 text-lg">
//               <Award className="w-5 h-5 text-amber-600" />
//               Top Performances
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-3">
//               {students
//                 .filter((s) => s.gpa)
//                 .sort((a, b) => (b.gpa || 0) - (a.gpa || 0))
//                 .slice(0, 4)
//                 .map((student, index) => (
//                   <div
//                     key={student.id}
//                     className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-800 dark:to-blue-900/10 border border-gray-200 dark:border-gray-700"
//                   >
//                     <div className="flex items-center gap-3">
//                       <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold text-xs">
//                         #{index + 1}
//                       </div>
//                       <div>
//                         <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
//                           {student.name}
//                         </p>
//                         <p className="text-xs text-gray-500 dark:text-gray-400">
//                           {student.level}
//                         </p>
//                       </div>
//                     </div>
//                     <Badge className="bg-amber-100 text-amber-700 border-amber-200 font-bold">
//                       {student.gpa?.toFixed(1)}
//                     </Badge>
//                   </div>
//                 ))}
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }