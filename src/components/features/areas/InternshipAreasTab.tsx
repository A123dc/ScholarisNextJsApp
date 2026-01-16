"use client";

import React from "react";
import ContentLayout from "@/layout/ContentLayout"; // Adjust path as needed
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { 
  Building2, MoreHorizontal, Edit, Eye, 
  Power, Mail, MapPin, CheckCircle2, List 
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IGetInternshipAreas } from "@/types/internshipAreaType";

interface InternshipAreasTabProps {
  sites: IGetInternshipAreas[];
  isLoading?: boolean;
  onEdit: (site: IGetInternshipAreas) => void;
  onView: (site: IGetInternshipAreas) => void;
  onToggleStatus: (site: IGetInternshipAreas) => void;
}

export function InternshipAreasTab({
  sites,
  isLoading = false,
  onEdit,
  onView,
  onToggleStatus,
}: InternshipAreasTabProps) {
  
  const tableColumns: TableColumn<IGetInternshipAreas>[] = [
    {
      key: "name",
      label: "Terrain",
      priority: "high",
      render: (_, row) => (
        <div className="flex flex-col gap-1 py-1">
          <div className="font-bold text-blue-700 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            {row.displayTerrain || row.name}
          </div>
          <div className="text-xs flex items-center gap-1 text-muted-foreground">
            <Mail className="w-3 h-3" />
            {row.contact || "Non renseigné"}
          </div>
        </div>
      ),
    },
    {
      key: "name",
      label: "Service",
      priority: "medium",
      render: (_, row) => (
        <div className="flex flex-col gap-1 py-1">
          <div className="text-sm flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-3 h-3" />
            {row.service || "Général"}
          </div>
        </div>
      ),
    },
    {
      key: "availability",
      label: "Disponibilité",
      priority: "medium",
      render: (value) => (
        <Badge 
          size="xs"
          value={value === "disponible" ? "AVAILABLE" : "ACTIVE"}
          label={String(value || "N/A")}
          icon={value === "disponible" ? CheckCircle2: null}
        />
      ),
    },
    {
      key: "capacity",
      label: "Capacité",
      priority: "medium",
      render: (value) => <span className="font-medium text-sm">{String(value)} Étudiant</span>,
    },
    {
      key: "location_id",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(row)}>
              <Edit className="mr-2 h-4 w-4" /> Modifier
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onView(row)}>
              <Eye className="mr-2 h-4 w-4" /> Voir
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onToggleStatus(row)} 
              className={row.status === "inactive" ? "text-green-600" : "text-orange-600"}
            >
              <Power className="mr-2 h-4 w-4" /> 
              {row.status === "inactive" ? "Activer" : "Désactiver"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <ContentLayout
      title="Liste des terrains de stage"
      description="Visualisation tabulaire des sites disponibles"
      icon={<Building2 className="w-6 h-6 text-blue-600" />}
      // Example of adding an action button specifically for this table
      actions={
        <div className="flex items-center gap-2">
           <Badge value="INFO" label={`${sites.length} sites au total`} size="sm" />
        </div>
      }
    >
      <ResponsiveTable
        columns={tableColumns}
        data={sites}
        searchKey={["name", "service", "contact"]}
        paginate={10}
        isLoading={isLoading}
        locale="fr"
        keyField="location_id"
      />
    </ContentLayout>
  );
}










// "use client";

// import React from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import { Building2, MoreHorizontal, Edit, Eye, Power } from "lucide-react";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { InternshipSite } from "@/types/internshipAreaType";

// interface InternshipAreasTabProps {
//   sites: InternshipSite[];
//   isLoading?: boolean;
//   onEdit: (site: InternshipSite) => void;
//   onView: (site: InternshipSite) => void;
//   onToggleStatus: (site: InternshipSite) => void;
// }

// export function InternshipAreasTab({
//   sites,
//   isLoading = false,
//   onEdit,
//   onView,
//   onToggleStatus,
// }: InternshipAreasTabProps) {
  
//   const tableColumns: TableColumn<InternshipSite>[] = [
//     {
//       key: "hospitalName",
//       label: "Hôpital",
//       priority: "medium",
//       render: (_, row) => (
//         <div>
//           <div className="font-semibold">{row.hospitalName}</div>
//           <div className="text-xs text-muted-foreground">{row.service}</div>
//         </div>
//       ),
//     },
//     {
//       key: "specialty",
//       label: "Spécialité",
//       priority: "medium",
//       render: (value) => <Badge variant="secondary">{String(value)}</Badge>,
//     },
//     {
//       key: "capacity",
//       label: "Occupation",
//       priority: "medium",
//       render: (_, row) => (
//         <div className="w-32">
//           <div className="flex justify-between text-xs mb-1">
//             <span>{row.currentOccupancy}/{row.capacity}</span>
//           </div>
//           <Progress value={(row.currentOccupancy / row.capacity) * 100} className="h-1.5" />
//         </div>
//       ),
//     },
//     {
//       key: "status",
//       label: "Statut",
//       priority: "low",
//       render: (val) => (
//         <Badge className={
//             val === "active" 
//             ? "bg-green-100 text-green-700 hover:bg-green-100" 
//             : "bg-gray-100 text-gray-700 hover:bg-gray-100"
//         }>
//           {val === "active" ? "Actif" : val === "full" ? "Complet" : "Inactif"}
//         </Badge>
//       ),
//     },
//     {
//       key: "id",
//       label: "Actions",
//       priority: "high",
//       render: (_, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4"/></Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end">
//             <DropdownMenuItem onClick={() => onEdit(row)}><Edit className="mr-2 h-4 w-4"/> Modifier</DropdownMenuItem>
//             <DropdownMenuItem onClick={() => onView(row)}><Eye className="mr-2 h-4 w-4"/> Voir</DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={() => onToggleStatus(row)} className="text-orange-600">
//                <Power className="mr-2 h-4 w-4"/> {row.status === "inactive" ? "Activer" : "Désactiver"}
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       )
//     }
//   ];

//   return (
//     <Card className="shadow-xl border-gray-200 dark:border-gray-700 overflow-hidden">
//       <CardHeader className="border-b bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
//         <CardTitle className="flex items-center gap-2 text-xl">
//           <Building2 className="w-5 h-5 text-blue-600" /> Liste des terrains
//         </CardTitle>
//       </CardHeader>
//       <CardContent className="p-0">
//         <ResponsiveTable
//           columns={tableColumns}
//           data={sites}
//           searchKey={["hospitalName", "service", "specialty"]}
//           paginate={10}
//           isLoading={isLoading}
//           locale="fr"
//           keyField="id"
//         />
//       </CardContent>
//     </Card>
//   );
// }
