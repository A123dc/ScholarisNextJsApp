"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, MoreHorizontal, Edit, Eye, Power, Mail, MapPin, CheckCircle2, Users } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import Badge from "@/components/custom-ui/Badge";
import { Skeleton } from "@/components/ui/skeleton";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";

interface InternshipAreasCardsProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  onToggleStatus: (site: IGetInternshipAreas) => void;
  onEdit: (site: IUpdateInternshipAreas) => void;
  isLoading?: boolean;
}

export function InternshipAreasCards({
  sites,
  setSites,
  onViewAssignments,
  onToggleStatus,
  onEdit, // Destructured onEdit
  isLoading = false,
}: InternshipAreasCardsProps) {
  const [selectedSite, setSelectedSite] = useState<IUpdateInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const handleEditClick = (site: IGetInternshipAreas) => {
    // We pass the full site, the Modal will pick the fields it needs
    setSelectedSite(site); 
    setIsUpdateModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          [1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="shadow-lg border-gray-200 animate-pulse">
               <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
               <CardContent className="space-y-4">
                 <Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" />
               </CardContent>
            </Card>
          ))
        ) : (
          sites.map((site) => (
            <Card
              key={site.location_id}
              className="shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-bold text-blue-700 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
                      <Building2 className="w-5 h-5" />
                      {site.displayTerrain || site.name}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Mail className="w-3 h-3" />
                        {site.contact || "Non renseigné"}
                    </div>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <DropdownMenuItem onClick={() => handleEditClick(site)}>
                          <Edit className="mr-2 h-4 w-4" /> Éditer
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewAssignments(site)}>
                          <Eye className="mr-2 h-4 w-4" /> Voir affectations
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onToggleStatus(site)}>
                          <Power className={`mr-2 h-4 w-4 ${site.status === "inactive" ? "text-green-600" : "text-orange-600"}`} />
                          {site.status === "inactive" ? "Activer" : "Désactiver"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                   {/* <CardContent className="space-y-4"> */}
                {/* 1. Availability & Capacity (Now at the top) */}
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-slate-600"> Disponibilité : {site.availability}</span>
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                    <Users className="w-3 h-3 mr-1" />
                    {site.capacity} Étudiant{site.capacity > 1 ? 's' : ''}
                  </div>
                </div>

                {/* 2. Service Field (Now at the bottom with Truncate) */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className=" font-medium" title={site.service || "Général"}>
                    {site.service || "Général"}
                  </span>
                </div>
              {/* </CardContent> */}
              </CardHeader>
          
            </Card>
          ))
        )}
      </div>
{/* Logic to render the Modal when a site is selected for editing */}
      <DialogUpdateInternshipAreasModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        site={selectedSite}
        onUpdate={(updatedData) => {
          onEdit(updatedData); // Pass the updated data back to the parent page.tsx
          setIsUpdateModalOpen(false);
        }}
      />
     
    </div>
  );
}



// "use client";

// import React, { useState } from "react";
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Building2, Stethoscope, MoreHorizontal, Edit, Eye, Users, Mail, Power } from "lucide-react";
// import {
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
//   DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
// } from "@/components/ui/dropdown-menu";
// import { Progress } from "@/components/ui/progress";
// import { Badge } from "@/components/ui/badge";
// import { Skeleton } from "@/components/ui/skeleton";
// import { InternshipSite } from "@/types/internshipAreaType";
// import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";

// interface InternshipAreasCardsProps {
//   sites: InternshipSite[];
//   setSites: React.Dispatch<React.SetStateAction<InternshipSite[]>>;
//   onViewAssignments: (site: InternshipSite) => void;
//   onToggleStatus: (site: InternshipSite) => void;
//   isLoading?: boolean;
// }

// export function InternshipAreasCards({
//   sites,
//   setSites,
//   onViewAssignments,
//   onToggleStatus,
//   isLoading = false,
// }: InternshipAreasCardsProps) {
//   const [editDialog, setEditDialog] = useState(false);
//   const [selectedSite, setSelectedSite] = useState<InternshipSite | null>(null);

//   const handleOpenEdit = (site: InternshipSite) => {
//     setSelectedSite(site);
//     setEditDialog(true);
//   };

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//         {isLoading ? (
//           [1, 2, 3, 4, 5, 6].map((i) => (
//             <Card key={i} className="shadow-lg border-gray-200 animate-pulse">
//                <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
//                <CardContent className="space-y-4">
//                  <Skeleton className="h-4 w-full" /><Skeleton className="h-2 w-full" />
//                </CardContent>
//             </Card>
//           ))
//         ) : (
//           sites.map((site) => (
//             <Card
//               key={site.id}
//               className="shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer group"
//               onClick={() => handleOpenEdit(site)}
//             >
//               <CardHeader className="pb-3">
//                 <div className="flex items-start justify-between">
//                   <div className="flex-1">
//                     <CardTitle className="text-lg flex items-center gap-2 group-hover:text-blue-600 transition-colors">
//                       <Building2 className="w-5 h-5 text-blue-600" />
//                       {site.hospitalName}
//                     </CardTitle>
//                     <CardDescription className="mt-1">{site.service}</CardDescription>
//                   </div>
//                   <div onClick={(e) => e.stopPropagation()}>
//                     <DropdownMenu>
//                       <DropdownMenuTrigger asChild>
//                         <Button variant="ghost" className="h-8 w-8 p-0">
//                           <MoreHorizontal className="h-4 w-4" />
//                         </Button>
//                       </DropdownMenuTrigger>
//                       <DropdownMenuContent align="end">
//                         <DropdownMenuLabel>Actions</DropdownMenuLabel>
//                         <DropdownMenuItem onClick={() => handleOpenEdit(site)}>
//                           <Edit className="mr-2 h-4 w-4" /> Éditer
//                         </DropdownMenuItem>
//                         <DropdownMenuItem onClick={() => onViewAssignments(site)}>
//                           <Eye className="mr-2 h-4 w-4" /> Voir affectations
//                         </DropdownMenuItem>
//                         <DropdownMenuSeparator />
//                         <DropdownMenuItem onClick={() => onToggleStatus(site)}>
//                           <Power className={`mr-2 h-4 w-4 ${site.status === "inactive" ? "text-green-600" : "text-orange-600"}`} />
//                           {site.status === "inactive" ? "Activer" : "Désactiver"}
//                         </DropdownMenuItem>
//                       </DropdownMenuContent>
//                     </DropdownMenu>
//                   </div>
//                 </div>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="flex items-center gap-2">
//                   <Stethoscope className="w-4 h-4 text-gray-400" />
//                   <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300">
//                     {site.specialty}
//                   </Badge>
//                 </div>
//                 <div className="space-y-2">
//                   <div className="flex items-center justify-between text-sm">
//                     <span className="font-medium text-gray-700 dark:text-gray-300">Occupation</span>
//                     <span className="font-semibold text-gray-900 dark:text-gray-100">{site.currentOccupancy}/{site.capacity}</span>
//                   </div>
//                   <Progress value={(site.currentOccupancy / site.capacity) * 100} className="h-2" />
//                 </div>
//                 <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
//                   <p className="text-xs font-medium text-gray-500 mb-2">Maître de stage</p>
//                   <div className="space-y-1 text-sm">
//                     <div className="flex items-center gap-2 font-medium"><Users className="w-3.5 h-3.5" /> {site.supervisor.name}</div>
//                     <div className="flex items-center gap-2 text-gray-600"><Mail className="w-3.5 h-3.5" /> {site.supervisor.email}</div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           ))
//         )}
//       </div>

//       {selectedSite && (
//         <DialogUpdateInternshipAreasModal
//           site={selectedSite}
//           isOpen={editDialog}
//           onClose={() => { setEditDialog(false); setSelectedSite(null); }}
//           onUpdate={(updatedSite) => {
//             setSites((prev) => prev.map((s) => (s.id === updatedSite.id ? updatedSite : s)));
//             setEditDialog(false);
//           }}
//         />
//       )}
//     </div>
//   );
// }
