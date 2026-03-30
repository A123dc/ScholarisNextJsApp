"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Building2, MoreHorizontal, Edit, Eye, 
  Mail, MapPin, Users, Phone, UserCog, Calendar,
  Stethoscope, Trash2,
  Plus,
  UserCheck
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { cn } from "@/lib/utils";
import { useRouter } from "@bprogress/next/app"; 

interface InternshipAreaCardProps {
  site: IGetInternshipAreas;
  onEditClick: (site: IGetInternshipAreas) => void;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  // onToggleStatus: (site: IGetInternshipAreas) => void;
  onDeleteClick: (site: IGetInternshipAreas) => void;
  onContactClick: (site: IGetInternshipAreas) => void;
  onExistingContactClick: (site: IGetInternshipAreas) => void;
}

export function InternshipAreaCard({
  site,
  onEditClick,
  onDeleteClick,
  onContactClick,
  onExistingContactClick,
}: InternshipAreaCardProps) {
   const router = useRouter();
  
  // Access data from the nested 'location' object
  const { location, primary_person } = site;
  const isActive = Number(location.is_active) === 1;

  return (
    <Card className="shadow-md border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300 group flex flex-col overflow-hidden h-full">
      <CardHeader className="pb-3 space-y-4">
        {/* Top Row: Title and Actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-bold  dark:text-indigo-400 flex items-center gap-2 transition-colors hover:underline cursor-pointer" onClick={() => router.push(`/dashboard/admin/areas/${site.location.location_code}`)}>
              <Building2 className="w-5 h-5 shrink-0" />
              <span className="truncate">{location.location_name}</span>
            </CardTitle>
            
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{location.address}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-400 px-1 mt-1">
                <Mail className="w-3.5 h-3.5" />
                <span className="italic truncate">{location.emails || "Aucun email"}</span>
            </div>
          </div>

          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEditClick(site)}>
                  <Edit className="mr-2 h-4 w-4" /> Modifier
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => router.push(`/dashboard/admin/areas/${site.location.location_code}`)}
                >
                  <Eye className="mr-2 h-4 w-4" /> Voir Détail
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onContactClick(site)}>
                  <Plus className="mr-2 h-4 w-4" /> Ajouter un contact
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onExistingContactClick(site)}>
                  <UserCheck className="mr-2 h-4 w-4" /> Ajouter contact Existant
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                    onClick={() => onDeleteClick(site)}
                    className="text-red-600 focus:text-red-600 focus:bg-red-50"
                    >
                    <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Status and Capacity Badges */}
        <div className="flex flex-wrap items-center gap-2">
            <div className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                    isActive 
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                    : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                )}>
                {isActive ? "Actif" : "Inactif"}
            </div>
          
          <div className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50  border border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
            <Users className="w-3 h-3 mr-1" />
            {location.default_capacity} Places
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 flex-1 flex flex-col space-y-3">
        {/* Supervisor Info (Primary Person) */}
        <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
              <UserCog className="w-4 h-4 text-indigo-500" />
              <span className="truncate">
                {primary_person.first_name} {primary_person.last_name}
              </span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-slate-500">
                <Phone className="w-3.5 h-3.5 text-indigo-400" />
                <span>{primary_person.phone_number}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span className="truncate">{primary_person.email}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span className="truncate">{primary_person.address}</span>
            </div>
            
            <div className="text-[10px] text-slate-400 font-medium uppercase mt-1">
              {primary_person.occupation}
            </div>
        </div>

        {/* Details & Availability */}
        <div className="space-y-2.5">
          <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
            <Stethoscope className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
            <span className="font-medium">{location.location_name}</span>
          </div>

          <div className="flex items-start gap-2 text-sm text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{location.availability || "Disponibilité non spécifiée"}</span>
          </div>
        </div>

        {/* Footer Notes */}
        {location.notes && (
          <div className="mt-auto pt-3 text-[11px] text-slate-400 italic line-clamp-1 border-t border-slate-100 dark:border-slate-800">
            Note: {location.notes}
          </div>
        )}
      </CardContent>
    </Card>
  );
}














// "use client";

// import React from "react";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { 
//   Building2, MoreHorizontal, Edit, Eye, Power, 
//   Mail, MapPin, Users, Phone, UserCog, Calendar,
//   Stethoscope, Trash2
// } from "lucide-react";
// import {
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem,
//   DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
// } from "@/components/ui/dropdown-menu";
// import { IGetInternshipAreas } from "@/types/internshipAreaType";
// import { cn } from "@/lib/utils";


// interface InternshipAreaCardProps {
//   site: IGetInternshipAreas;
//   onEditClick: (site: any) => void; // Using any to match the parent's handleEditClick
//   onViewAssignments: (site: IGetInternshipAreas) => void;
//   onToggleStatus: (site: IGetInternshipAreas) => void;
//   onDeleteClick: (site: IGetInternshipAreas) => void;
// }

// export function InternshipAreaCard({
//   site,
//   onEditClick,
//   onViewAssignments,
//   onToggleStatus,
//   onDeleteClick,
// }: InternshipAreaCardProps) {
//   // Force numeric comparison to be 100% safe
//   const isActive = Number(site.is_active) === 1;

//   return (
//     <Card className="shadow-md border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300 group flex flex-col overflow-hidden h-full">
//       <CardHeader className="p-5 pb-3 space-y-4">
//         {/* Top Row: Title and Actions */}
//         <div className="flex items-start justify-between gap-2">
//           <div className="flex-1 min-w-0">
//             <CardTitle className="text-lg font-bold  dark:text-indigo-400 flex items-center gap-2 group-hover:text-indigo-600 transition-colors">
//               <Building2 className="w-5 h-5 shrink-0" />
//               <span className="truncate">{site.location_name}</span>
//             </CardTitle>
            
//             <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-1.5 font-medium">
//               <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
//               <span className="truncate">{site.city}, {site.region}, {site.address}</span>
//             </div>

//             <div className="flex items-center gap-2 text-sm text-slate-400 px-1">
//                 <Mail className="w-3.5 h-3.5" />
//                 <span className="italic">Contact: {site.contact || "N/A"}</span>
//             </div>
//           </div>

//           <div onClick={(e) => e.stopPropagation()} className="shrink-0">
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800">
//                   <MoreHorizontal className="h-4 w-4" />
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-48">
//                 <DropdownMenuLabel>Actions</DropdownMenuLabel>
//                 <DropdownMenuItem onClick={() => onEditClick(site)}>
//                   <Edit className="mr-2 h-4 w-4" /> Modifier
//                 </DropdownMenuItem>
//                 <DropdownMenuItem onClick={() => onViewAssignments(site)}>
//                   <Eye className="mr-2 h-4 w-4" /> Voir affectations
//                 </DropdownMenuItem>
//                 <DropdownMenuSeparator />
//                 {/* <DropdownMenuItem 
//                   onClick={() => onToggleStatus(site)}
//                   className={cn(isActive ? "text-orange-600" : "text-green-600")}
//                 >
//                   <Power className="mr-2 h-4 w-4" />
//                   {isActive ? "Désactiver" : "Activer"}
//                 </DropdownMenuItem> */}
//                 <DropdownMenuItem 
//                     onClick={() => onDeleteClick(site)}
//                     className="text-red-600 focus:text-red-600 focus:bg-red-50"
//                     >
//                     <Trash2 className="mr-2 h-4 w-4" /> Supprimer
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </div>

//         {/* Status and Capacity Badges */}
//         <div className="flex flex-wrap items-center gap-2">
//             <div className={cn(
//                     "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
//                     isActive 
//                     ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
//                     : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
//                 )}>
//                 {isActive ? "Actif" : "Inactif"}
//             </div>
          
//           <div className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50  border border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
//             <Users className="w-3 h-3 mr-1" />
//             {site.default_capacity}Places
//           </div>
//         </div>
//       </CardHeader>

//       <CardContent className="p-5 pt-0 flex-1 flex flex-col space-y-3">
//         {/* Supervisor Info */}
//         <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
//             <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
//             <UserCog className="w-4 h-4 text-indigo-500" />
//             <span className="truncate">{site.supervisor_name || "Superviseur non défini"}</span>
//             </div>
            
//             {/* Supervisor Phone */}
//             {site.supervisor_phone && (
//             <div className="flex items-center gap-2 text-sm text-slate-500">
//                 <Phone className="w-3.5 h-3.5 text-indigo-400" />
//                 <span>{site.supervisor_phone}</span>
//             </div>
//             )}

//             {/* Supervisor Email */}
//             {site.supervisor_email && (
//             <div className="flex items-center gap-2 text-sm text-slate-500">
//                 <Mail className="w-3.5 h-3.5 text-indigo-400" />
//                 <span className="truncate">{site.supervisor_email}</span>
//             </div>
//             )}
//         </div>

//         {/* Service & Availability */}
//         <div className="space-y-2.5">
//           <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
//             <Stethoscope className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
//             <span className="font-medium">{site.service_name}</span>
//           </div>

//           <div className="flex items-start gap-2 text-sm text-slate-500">
//             <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
//             <span>{site.availability || "Horaires non définis"}</span>
//           </div>
//         </div>

//         {/* Footer Notes (Optional) */}
//         {site.notes && (
//           <div className="mt-auto pt-3 text-[11px] text-slate-400 italic line-clamp-1 border-t border-slate-100 dark:border-slate-800">
//             Note: {site.notes}
//           </div>
//         )}
//       </CardContent>
//     </Card>
//   );
// }