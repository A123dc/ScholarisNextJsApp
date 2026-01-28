"use client";

import React, { useState } from "react";
import ContentLayout from "@/layout/ContentLayout";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { 
  Building2, MoreHorizontal, Edit, Eye, 
  Mail, MapPin, CheckCircle2, UserCog, Phone,
  Trash2,
  Plus,
  UserCheck
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IAddContactPayload, IAddExistingContact, IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogAddContactModal } from "./modals/DialogAddContactModal";
import { addExistingInternshipContact, addInternshipContact } from "@/actions/internshipAreasAction";
import { showToast } from "@/components/ui/showToast";
import { DialogAddExistingContactModal } from "./modals/DialogAddExistingContactModal";
import { useRouter } from "next/navigation";

interface InternshipAreasTabProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  isLoading?: boolean;
  onEdit: (data: IUpdateInternshipAreas, id: string) => void;
  onView: (site: IGetInternshipAreas) => void;
  // onToggleStatus: (site: IGetInternshipAreas) => void;
  onDelete: (id: string) => Promise<void>; 
}

export function InternshipAreasTab({
  sites,
  setSites,
  isLoading = false,
  onEdit,
  onView,
  onDelete,
}: InternshipAreasTabProps) {
  const router = useRouter();

  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isAddExistingContactModalOpen, setIsAddExistingContactModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<{person_code: string, name: string} | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const handleEditClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsUpdateModalOpen(true);
  };

 const handleAddContactClick = (site: IGetInternshipAreas) => {
  setSelectedSite(site);
  setIsAddContactModalOpen(true); // Open the correct modal
};
const handleAddContactSave = async (code: string, data: IAddContactPayload) => {
  const result = await addInternshipContact(code, data);
  if (result.code === "success") {
   showToast({ variant: "success-solid", message: 'Succès', description: 'Contact ajouté.', position: 'top-center' });
    // Optional: refresh the site details or the list here
    return true;
  } else {
 showToast({ variant: "error-solid", message: 'echec', description: 'echec de la creation du Contact.', position: 'top-center' });
    return false;
  }
};

// const handleAddExistingContactClick = (site: IGetInternshipAreas) => {
//   setSelectedSite(site);
//   setIsAddExistingContactModalOpen(true); // Open the correct modal
// };
const handleAddExistingContactClick = (site: IGetInternshipAreas) => {
  setSelectedSite(site);

  // Check if a primary person exists to prefill the modal
  if (site.primary_person) {
    setSelectedPerson({
      person_code: site.primary_person.person_code,
      name: `${site.primary_person.first_name} ${site.primary_person.last_name}`,
    });
  } else {
    // Optional: If there's no supervisor, you might want to show a toast 
    // or allow manual entry if the field wasn't read-only
    console.warn("No primary person found for this site.");
  }

  setIsAddExistingContactModalOpen(true);
};
const handleAddExistingContactSave = async (code: string, data: IAddExistingContact) => {
  const result = await addExistingInternshipContact(code, data);
  if (result.code === "success") {
    showToast({ variant: "success-solid", message: 'Succès', description: 'Contact lié avec succès.' });
    return true;
  } else {
    showToast({ variant: "error-solid", message: 'Erreur', description: 'Impossible de lier ce contact.' });
    return false;
  }
};

  const handleDeleteClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsDeleteDialogOpen(true);
  };
const handleUpdateSubmit = (updatedData: IUpdateInternshipAreas) => {
  // 1. Identify the record code
  // We use updatedData.location_code (or site.location.location_code)
  const targetId = updatedData.location_code;

  if (!targetId) return;

  // 2. Trigger the API action (Parent call)
  onEdit(updatedData, targetId);

  // 3. Perform Optimistic UI Update
  setSites((prevSites) =>
    prevSites.map((s) => {
      if (s.location.location_code === targetId) {
        // We merge the location updates and the primary_person updates
        return {
          ...s,
          location: {
            ...s.location,
            ...updatedData, // Merges name, capacity, availability, etc.
          },
          primary_person: {
            ...s.primary_person,
            ...(updatedData.primary_person || {}), // Merges supervisor details
          },
        };
      }
      return s;
    })
  );

  setIsUpdateModalOpen(false);
};

  const confirmDelete = async () => {
    if (!selectedSite) return;
    setIsDeleting(true);
    try {
      await onDelete(selectedSite.location.location_code); 
      setSites((prev) => prev.filter(s => s.location.location_code !== selectedSite.location.location_code));
      setIsDeleteDialogOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(false);
    }
  };

  const tableColumns: TableColumn<IGetInternshipAreas>[] = [
  {
    key: "location",
    label: "Terrain de Stage",
    priority: "high",
    render: (_, row: IGetInternshipAreas) => (
      <div className="flex flex-col gap-1 py-1">
        <div className="font-bold text-indigo-700 flex items-center gap-1">
          <Building2 className="w-3.5 h-3.5" />
          {row.location.location_name}
        </div>
        <div className="text-xs flex items-center gap-1 text-muted-foreground">
          <MapPin className="w-3 h-3" />
          {row.location.address}
        </div>
      </div>
    ),
  },
  {
    key: "primary_person",
    label: "Contact Principal (Superviseur)",
    priority: "medium",
    render: (_, row: IGetInternshipAreas) => (
      <div className="flex flex-col gap-0.5">
        <div className="text-sm font-medium flex items-center gap-1">
          <UserCog className="w-3.5 h-3.5 text-slate-400" />
          {row.primary_person
            ? `${row.primary_person.first_name} ${row.primary_person.last_name}`
            : "Non assigné"}
        </div>
        {row.primary_person?.email && (
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Mail className="w-3 h-3" />
            {row.primary_person.email}
          </div>
        )}
        {row.primary_person?.phone_number && (
          <div className="text-[11px] flex items-center gap-1 text-indigo-500">
            <Phone className="w-3 h-3" /> {row.primary_person.phone_number}
          </div>
        )}
      </div>
    ),
  },
  {
    key: "location_capacity",
    label: "Capacité",
    priority: "low",
    render: (_, row: IGetInternshipAreas) => (
      <div className="flex items-center gap-1.5 font-semibold text-slate-700">
        <Badge
          variant={"info"}
          value="SUCCESS"
          label={`${row.location.default_capacity} Étudiants`}
          size="sm"
        />
      </div>
    ),
  },
  {
    key: "location_status",
    label: "Statut",
    priority: "high",
    render: (_, row: IGetInternshipAreas) => {
      const activeState = Number(row.location.is_active);
      return (
        <Badge
          size="sm"
          variant={activeState === 1 ? "success" : "warning"}
          label={activeState === 1 ? "ACTIVE" : "INACTIVE"}
          icon={activeState === 1 ? CheckCircle2 : null}
        />
      );
    },
  },
  {
    key: "location_actions",
    label: "Actions",
    priority: "high",
    render: (_, row: IGetInternshipAreas) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => handleEditClick(row)}>
            <Edit className="mr-2 h-4 w-4" /> Modifier
          </DropdownMenuItem>
         <DropdownMenuItem 
              onClick={() => router.push(`/dashboard/admin/areas/${row.location.location_code}`)}
            >
              <Eye className="mr-2 h-4 w-4" /> Voir Détail
          </DropdownMenuItem>
           <DropdownMenuItem onClick={() => handleAddContactClick(row)}>
            <Plus className="mr-2 h-4 w-4" /> Ajouter un contact
          </DropdownMenuItem>
           <DropdownMenuItem onClick={() => handleAddExistingContactClick(row)}>
            <UserCheck className="mr-2 h-4 w-4" /> Ajouter contact Existant
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => handleDeleteClick(row)}
            className="text-red-600 focus:text-red-600 focus:bg-red-50"
          >
            <Trash2 className="mr-2 h-4 w-4" /> Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];


  return (
    <>
      <ContentLayout
        title="Liste des terrains de stage"
        description="Visualisation tabulaire des sites et capacités"
        icon={<Building2 className="w-6 h-6 text-indigo-600" />}
        actions={<Badge value="INFO" label={`${sites.length} sites configurés`} size="sm" />}
      >
        <ResponsiveTable
          columns={tableColumns}
          data={sites}
          searchKey={["location.location_name", "primary_person.first_name", "location.address"]}
          paginate={10}
          isLoading={isLoading}
          locale="fr"
          keyField="location.location_code"
        />
      </ContentLayout>

      <DialogUpdateInternshipAreasModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedSite(null);
        }}
        site={selectedSite}
        onUpdate={handleUpdateSubmit}
      />

       <DialogAddContactModal
        isOpen={isAddContactModalOpen}
        onClose={() => {
          setIsAddContactModalOpen(false);
          setSelectedSite(null);
        }}
        locationCode={selectedSite?.location.location_code || ""}
        locationName={selectedSite?.location.location_name || ""}
        onSave={handleAddContactSave}
       />
       
      <DialogAddExistingContactModal
        isOpen={isAddExistingContactModalOpen}
        onClose={() => {
          setIsAddExistingContactModalOpen(false);
          setSelectedSite(null);
          setSelectedPerson(null); // Clear person state on close
        }}
        locationCode={selectedSite?.location.location_code || ""}
        locationName={selectedSite?.location.location_name || ""}
        // Pass the pre-filled read-only values here
        personCode={selectedPerson?.person_code || ""}
        onSave={handleAddExistingContactSave}
      />
       

      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        variant="danger"
        title="Supprimer le terrain de stage"
        description={`Êtes-vous sûr de vouloir supprimer "${selectedSite?.location.location_name}" ?`}
        confirmLabel="Supprimer"
        loading={isDeleting}
        loadingText="Suppression..."
      />
    </>
  );
}









// "use client";

// import React, { useState } from "react";
// import ContentLayout from "@/layout/ContentLayout";
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { Button } from "@/components/ui/button";
// import Badge from "@/components/custom-ui/Badge";
// import { 
//   Building2, MoreHorizontal, Edit, Eye, 
//   Power, Mail, MapPin, CheckCircle2, UserCog, Phone,
//   Trash2
// } from "lucide-react";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
// import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
// import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

// interface InternshipAreasTabProps {
//   sites: IGetInternshipAreas[];
//   setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
//   isLoading?: boolean;
//   onEdit: (data: IUpdateInternshipAreas, id: string) => void;
//   onView: (site: IGetInternshipAreas) => void;
//   onToggleStatus: (site: IGetInternshipAreas) => void;
//   onDelete: (id: string) => Promise<void>; 
// }

// export function InternshipAreasTab({
//   sites,
//   setSites,
//   isLoading = false,
//   onEdit,
//   onView,
//   onToggleStatus,
//   onDelete,
// }: InternshipAreasTabProps) {

//   const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
//   const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//   const [isDeleting, setIsDeleting] = useState(false);
  
//   const handleEditClick = (site: IGetInternshipAreas) => {
//     setSelectedSite(site);
//     setIsUpdateModalOpen(true);
//   };

//   const handleDeleteClick = (site: IGetInternshipAreas) => {
//     setSelectedSite(site);
//     setIsDeleteDialogOpen(true);
//   };

//   const handleUpdateSubmit = (updatedData: IUpdateInternshipAreas) => {
//     onEdit(updatedData, updatedData.location_id);
//     setSites((prev) =>
//       prev.map((s) => (s.location_id === updatedData.location_id ? { ...s, ...updatedData } : s))
//     );
//     setIsUpdateModalOpen(false);
//   };

//   const confirmDelete = async () => {
//   if (!selectedSite) return;
//   setIsDeleting(true);
//   try {
//     // This calls the parent's handleDeleteInternshipArea
//     await onDelete(selectedSite.location_id); 
    
//     // Only if the line above doesn't throw, we update local state
//     setSites((prev) => prev.filter(s => s.location_id !== selectedSite.location_id));
//     setIsDeleteDialogOpen(false);
//   } catch (e) {
//     // Modal stays open if delete fails
//   } finally {
//     setIsDeleting(false);
//   }
// };

//   const tableColumns: TableColumn<IGetInternshipAreas>[] = [
//     {
//       key: "hospital_name",
//       label: "Terrain de Stage",
//       priority: "high",
//       render: (_, row) => (
//         <div className="flex flex-col gap-1 py-1">
//           <div className="font-bold text-indigo-700 flex items-center gap-1">
//             <Building2 className="w-3.5 h-3.5" />
//             {row.hospital_name}
//           </div>
//           <div className="text-xs flex items-center gap-1 text-muted-foreground">
//             <MapPin className="w-3 h-3" />
//             {row.city}, {row.region}, {row.address}
//           </div>
//           {row.contact && (
//           <span className="flex items-center gap-1">
//             <Mail className="w-3 h-3 text-indigo-500" /> {row.contact}
//           </span>
//         )}
//         </div>
//       ),
//     },
//     {
//       key: "service_name",
//       label: "Service / Spécialité",
//       priority: "medium",
//       render: (value) => (
//         <div className="flex items-center gap-2">
//           <Badge 
//             value="INFO" 
//             label={String(value || "Général")} 
//             size="sm" 
//             className="bg-slate-100 text-slate-700 border-none"
//           />
//         </div>
//       ),
//     },
//     {
//       key: "supervisor_name",
//       label: "Superviseur",
//       priority: "medium",
//       render: (_, row) => (
//         <div className="flex flex-col gap-0.5">
//           <div className="text-sm font-medium flex items-center gap-1">
//             <UserCog className="w-3.5 h-3.5 text-slate-400" />
//             {row.supervisor_name || "Non assigné"}
//           </div>
//           {row.supervisor_email && (
//             <div className="text-[11px] text-muted-foreground flex items-center gap-1">
//               <Mail className="w-3 h-3" />
//               {row.supervisor_email}
//             </div>
//           )}
//           {row.supervisor_phone && (
//           <span className="flex items-center gap-1">
//             <Phone className="w-3 h-3 text-indigo-500" /> {row.supervisor_phone}
//           </span>
//         )}
//         </div>
//       ),
//     },
//     //  {
//     //   key: "availability",
//     //   label: "Disponibilité",
//     //   priority: "medium",
//     //   render: (value) => (
//     //     <Badge 
//     //       size="sm"
//     //       value={value === "disponible" ? "AVAILABLE" : "ACTIVE"}
//     //       label={String(value || "N/A")}
//     //       icon={value === "disponible" ? CheckCircle2: null}
//     //     />
//     //   ),
//     // },
//     {
//       key: "capacity",
//       label: "Capacité",
//       priority: "low",
//       render: (value) => (
//         <div className="flex items-center gap-1.5 font-semibold text-slate-700">
//           <Badge variant={"info"} value="SUCCESS" label={`${value} Étudiants`} size="sm" />
//         </div>
//       ),
//     },
//    {
//   key: "is_active",
//   label: "Statut",
//   priority: "high",
//   render: (value) => {
//     // Force conversion to number in case API returns it as a string "1"
//     const activeState = Number(value);
//     return (
//       <Badge 
//         size="sm"
//         variant={activeState === 1 ? "success" : "warning"}
//         label={activeState === 1 ? "ACTIVE" : "INACTIVE"}
//         icon={activeState === 1 ? CheckCircle2 : null}
//       />
//     );
//   },
// },
//     {
//       key: "location_id",
//       label: "Actions",
//       priority: "high",
//       render: (_, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800">
//               <MoreHorizontal className="h-4 w-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-48">
//           <DropdownMenuItem onClick={() => handleEditClick(row)}> {/* Change this call */}
//             <Edit className="mr-2 h-4 w-4" /> Modifier
//           </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => onView(row)}>
//               <Eye className="mr-2 h-4 w-4" /> Voir affectations
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             {/* <DropdownMenuItem 
//               onClick={() => onToggleStatus(row)} 
//               className={cn(row.is_active === 0 ? "text-green-600 font-medium" : "text-orange-600 font-medium")}
//             >
//               <Power className="mr-2 h-4 w-4" /> 
//               {row.is_active === 0 ? "Activer" : "Désactiver"}
//             </DropdownMenuItem> */}
//             <DropdownMenuItem 
//               onClick={() => handleDeleteClick(row)}
//               className="text-red-600 focus:text-red-600 focus:bg-red-50"
//             >
//               <Trash2 className="mr-2 h-4 w-4" /> Supprimer
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       )
//     }
//   ];

//   return (
//     <>
//     <ContentLayout
//       title="Liste des terrains de stage"
//       description="Visualisation tabulaire des sites et capacités"
//       icon={<Building2 className="w-6 h-6 text-indigo-600" />}
//       actions={
//         <div className="flex items-center gap-2">
//            <Badge value="INFO" label={`${sites.length} sites configurés`} size="sm" />
//         </div>
//       }
//     >
//       <ResponsiveTable
//         columns={tableColumns}
//         data={sites}
//         // Updated search keys to match the new interface
//         searchKey={["hospital_name", "service_name", "supervisor_name", "city"]}
//         paginate={10}
//         isLoading={isLoading}
//         locale="fr"
//         keyField="location_id"
//       />
//     </ContentLayout>

//       <DialogUpdateInternshipAreasModal
//         isOpen={isUpdateModalOpen}
//         onClose={() => {
//           setIsUpdateModalOpen(false);
//           setSelectedSite(null);
//         }}
//         site={selectedSite}
//         onUpdate={handleUpdateSubmit}
//       />

//       <ConfirmActionDialog
//         open={isDeleteDialogOpen}
//         onOpenChange={setIsDeleteDialogOpen}
//         onConfirm={confirmDelete}
//         variant="danger"
//         title="Supprimer le terrain de stage"
//         description={`Êtes-vous sûr de vouloir supprimer "${selectedSite?.hospital_name}" ? Cette action est irréversible et supprimera toutes les données associées.`}
//         confirmLabel="Supprimer"
//         loading={isDeleting}
//         loadingText="Suppression..."
//       />
//     </>
//   );
// }







