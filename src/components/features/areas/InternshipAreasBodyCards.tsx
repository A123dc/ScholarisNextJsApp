"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { IAddContactPayload, IAddExistingContact, IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { showToast } from "@/components/ui/showToast";
import { addExistingInternshipContact, addInternshipContact } from "@/actions/internshipAreasAction";
import { DialogAddContactModal } from "./modals/DialogAddContactModal";
import { DialogAddExistingContactModal } from "./modals/DialogAddExistingContactModal";
import { InternshipAreaCard } from "./InternshipAreasCards";

interface InternshipAreasCardsProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  // onToggleStatus: (site: IGetInternshipAreas) => void;
  onEdit: (data: IUpdateInternshipAreas, id: string) => void;
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export function InternshipAreasBodyCards({
  sites,
  setSites,
  onViewAssignments,
  // onToggleStatus,
  onEdit,
  onDelete,
  isLoading = false,
}: InternshipAreasCardsProps) {
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isAddExistingContactModalOpen, setIsAddExistingContactModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<{person_code: string, name: string} | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
        // Use the location_code from the nested object
        await onDelete(selectedSite.location.location_code);
        setSites((prev) => prev.filter(s => s.location.location_code !== selectedSite.location.location_code));
        setIsDeleteDialogOpen(false);
      } catch (error) {
        console.error("Delete error:", error);
      } finally {
        setIsDeleting(false);
        setSelectedSite(null);
      }
    };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="shadow-lg border-gray-200 animate-pulse h-[300px]">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full rounded-lg" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : (
          sites.map((site) => (
            <InternshipAreaCard
              key={site.location.location_code}
              site={site}
              onEditClick={() => handleEditClick(site)}
              onViewAssignments={onViewAssignments}
              // onToggleStatus={onToggleStatus}
              onDeleteClick={() => handleDeleteClick(site)}
              onContactClick={() => handleAddContactClick(site) }
              onExistingContactClick={() => handleAddExistingContactClick(site)}
            />
          ))
        )}
      </div>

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
        description={`Êtes-vous sûr de vouloir supprimer "${selectedSite?.location.location_name}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        loading={isDeleting}
        loadingText="Suppression..."
      />
    </div>
  );
}





// "use client";

// import React, { useState } from "react";
// import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import { Skeleton } from "@/components/ui/skeleton";
// import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
// import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
// import { InternshipAreaCard } from "./InternshipAreasCards";
// import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

// interface InternshipAreasCardsProps {
//   sites: IGetInternshipAreas[];
//   setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
//   onViewAssignments: (site: IGetInternshipAreas) => void;
//   onToggleStatus: (site: IGetInternshipAreas) => void;
//   onEdit: (data: IUpdateInternshipAreas, id: string) => void;
//   onDelete: (id: string) => Promise<void>;
//   isLoading?: boolean;
// }

// export function InternshipAreasBodyCards({
//   sites,
//   setSites,
//   onViewAssignments,
//   onToggleStatus,
//   onEdit,
//   onDelete,
//   isLoading = false,
// }: InternshipAreasCardsProps) {
//   // We store the specific site being edited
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

//  // Inside InternshipAreasBodyCards.tsx
//   const handleUpdateSubmit = (updatedData: IUpdateInternshipAreas) => {
//     // Pass BOTH the data and the specific ID (location_id)
//     onEdit(updatedData, updatedData.location_id); 
    
//     // Optimistic update (already correct)
//     setSites((prevSites) =>
//       prevSites.map((s) =>
//         s.location_id === updatedData.location_id ? { ...s, ...updatedData } : s
//       )
//     );

//     setIsUpdateModalOpen(false);
//   };

//   const confirmDelete = async () => {
//       if (!selectedSite) return;
//       setIsDeleting(true);
//       try {
//         await onDelete(selectedSite.location_id);
//         setSites((prev) => prev.filter(s => s.location_id !== selectedSite.location_id));
//         setIsDeleteDialogOpen(false);
//       } catch (error) {
//         // Error is handled by parent/toast
//       } finally {
//         setIsDeleting(false);
//         setSelectedSite(null);
//       }
//     };

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {isLoading ? (
//           Array.from({ length: 6 }).map((_, i) => (
//             <Card key={i} className="shadow-lg border-gray-200 animate-pulse h-[200px]">
//               <CardHeader>
//                 <Skeleton className="h-6 w-3/4 mb-2" />
//                 <Skeleton className="h-4 w-1/2" />
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <Skeleton className="h-4 w-full" />
//                 <Skeleton className="h-4 w-2/3" />
//               </CardContent>
//             </Card>
//           ))
//         ) : (
//           sites.map((site) => (
//             <InternshipAreaCard
//               key={site.location_id}
//               site={site}
//               onEditClick={() => handleEditClick(site)}
//               onViewAssignments={onViewAssignments}
//               onToggleStatus={onToggleStatus}
//               onDeleteClick={() => handleDeleteClick(site)}
//             />
//           ))
//         )}
//       </div>

//       {/* The Update Modal */}
//       <DialogUpdateInternshipAreasModal
//         isOpen={isUpdateModalOpen}
//         onClose={() => {
//           setIsUpdateModalOpen(false);
//           setSelectedSite(null); // Clear selection on close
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
//     </div>
//   );
// }

