"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Building2, Mail, MapPin, UserCheck } from "lucide-react";
import { IAssignedLocation } from "@/types/plannificationInternshipAreasTypes";
import { useTeacherStore } from "@/store/useTeacherStore";

interface PlanningInternshipAreasCardProps {
  data: IAssignedLocation;
  internshipTitle?: string;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

export function PlanningInternshipAreasCard({ 
  data, 
  isSelected, 
  onSelect, 
  internshipTitle 
}: PlanningInternshipAreasCardProps) {
  const { location, evaluator_code, default_capacity } = data;
  
  // 1. Get the global teacher list to resolve the evaluator name
  const { teacherList } = useTeacherStore();

  // 2. Match the evaluator_code to a teacher name (matches PlannificationItem logic)
  const displayEvaluatorName = useMemo(() => {
    if (!evaluator_code) return "Non assigné";
    
    const teacher = teacherList.find((t) => t.user_code === evaluator_code);
    
    return teacher 
      ? `${teacher.first_name} ${teacher.last_name}` 
      : evaluator_code; // Fallback to code if teacher not in store yet
  }, [evaluator_code, teacherList]);

  // Occupancy logic
  const currentOccupancy = 0; 
  const progressValue = (currentOccupancy / (default_capacity || 1)) * 100;

  return (
    <Card
      onClick={() => onSelect?.(data.internship_location_code)}
      className={cn(
        "shadow-md border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between",
        isSelected ? "ring-2 ring-indigo-500 border-transparent bg-indigo-50/30" : "bg-white"
      )}
    >
      <CardHeader className="pb-3 space-y-3">
        {internshipTitle && (
          <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 w-fit px-2 py-0.5 rounded">
            {internshipTitle}
          </div>
        )}
        
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base font-bold text-blue-700 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
              <Building2 className="w-4 h-4" />
              {location.name}
            </CardTitle>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Mail className="w-3 h-3" />
              {location.emails || "Aucun email"}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-500 font-medium">Évaluateur:</span>
            <div className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-700">
                <UserCheck className="w-3 h-3 mr-1" />
                {/* Displaying resolved name instead of raw code */}
                {displayEvaluatorName}
            </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span className="truncate">{location.address}</span>
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
            <span>Capacité: {default_capacity}</span>
            <span>{Math.round(progressValue)}%</span>
          </div>
          <Progress value={progressValue} className="h-1.5 bg-gray-100" />
        </div>
      </CardHeader>
    </Card>
  );
}










// "use client";

// import React from "react";
// import { cn } from "@/lib/utils";
// import { Card, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import { Building2, Mail, MapPin, Users } from "lucide-react";
// import { IGetInternshipAreas } from "@/types/internshipAreaType";

// interface PlanningInternshipAreasCardProps {
//   site: IGetInternshipAreas;
//   isSelected: boolean;
//   onSelect: (id: string) => void;
// }


// export function PlanningInternshipAreasCard({
//   site,
//   isSelected,
//   onSelect,
// }: PlanningInternshipAreasCardProps) {
//   const occupancyPercent = Math.round(
//     (site.currentOccupancy / site.capacity) * 100
//   );

//   const isFull = site.currentOccupancy >= site.capacity;

//   return (
//     <Card
//       onClick={() => onSelect(site.location_id)}
//       className={cn(
//         "shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between",
//         isSelected && "ring-2 ring-indigo-500 border-transparent"
//       )}
//     >
//       <CardHeader className="pb-3 space-y-3">
//         {/* Header */}
//         <div className="flex items-start justify-between">
//             <div className="flex-1">
//                 <CardTitle className="text-lg font-bold text-blue-700 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
//                     <Building2 className="w-5 h-5" />
//                     {site.displayTerrain || site.name}
//                 </CardTitle>
//                 <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
//                     <Mail className="w-3 h-3" />
//                     {site.contact || "Non renseigné"}
//                 </div>
//             </div>

//           <Badge
//             variant={isFull ? "destructive" : "secondary"}
//             className={cn(
//               "text-xs font-bold",
//               !isFull && "bg-indigo-50 text-indigo-700 border border-indigo-100"
//             )}
//           >
//             {site.currentOccupancy}/{site.capacity}
//           </Badge>
//         </div>

//         {/* 1. Availability & Capacity (Now at the top) */}
//         <div className="flex flex-wrap gap-2">
//             <span className="text-sm text-slate-600"> Disponibilité : {site.availability}</span>
//             <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
//                 <Users className="w-3 h-3 mr-1" />
//                 {site.capacity} Étudiant{site.capacity > 1 ? 's' : ''}
//             </div>
//         </div>

//         {/* 2. Service Field (Now at the bottom with Truncate) */}
//         <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
//             <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
//             <span className=" font-medium" title={site.service || "Général"}>
//                 {site.service || "Général"}
//             </span>
//         </div>

//         {/* Occupancy Progress */}
//         <div className="space-y-1.5">
//           <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
//             <span>Occupation</span>
//             <span>{occupancyPercent}%</span>
//           </div>
//           <Progress value={occupancyPercent} className="h-2 bg-gray-100" />
//         </div>
//       </CardHeader>
//     </Card>
//   );
// }
