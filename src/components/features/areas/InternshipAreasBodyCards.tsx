"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
import { InternshipAreaCard } from "./InternshipAreasCards";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

interface InternshipAreasCardsProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  onToggleStatus: (site: IGetInternshipAreas) => void;
  onEdit: (data: IUpdateInternshipAreas, id: string) => void;
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export function InternshipAreasBodyCards({
  sites,
  setSites,
  onViewAssignments,
  onToggleStatus,
  onEdit,
  onDelete,
  isLoading = false,
}: InternshipAreasCardsProps) {
  // We store the specific site being edited
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEditClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsUpdateModalOpen(true);
  };

  const handleDeleteClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsDeleteDialogOpen(true);
  };

 // Inside InternshipAreasBodyCards.tsx
  const handleUpdateSubmit = (updatedData: IUpdateInternshipAreas) => {
    // Pass BOTH the data and the specific ID (location_id)
    onEdit(updatedData, updatedData.location_id); 
    
    // Optimistic update (already correct)
    setSites((prevSites) =>
      prevSites.map((s) =>
        s.location_id === updatedData.location_id ? { ...s, ...updatedData } : s
      )
    );

    setIsUpdateModalOpen(false);
  };

  const confirmDelete = async () => {
      if (!selectedSite) return;
      setIsDeleting(true);
      try {
        await onDelete(selectedSite.location_id);
        setSites((prev) => prev.filter(s => s.location_id !== selectedSite.location_id));
        setIsDeleteDialogOpen(false);
      } catch (error) {
        // Error is handled by parent/toast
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
            <Card key={i} className="shadow-lg border-gray-200 animate-pulse h-[200px]">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : (
          sites.map((site) => (
            <InternshipAreaCard
              key={site.location_id}
              site={site}
              onEditClick={() => handleEditClick(site)}
              onViewAssignments={onViewAssignments}
              onToggleStatus={onToggleStatus}
              onDeleteClick={() => handleDeleteClick(site)}
            />
          ))
        )}
      </div>

      {/* The Update Modal */}
      <DialogUpdateInternshipAreasModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedSite(null); // Clear selection on close
        }}
        site={selectedSite} 
        onUpdate={handleUpdateSubmit}
      />

      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        variant="danger"
        title="Supprimer le terrain de stage"
        description={`Êtes-vous sûr de vouloir supprimer "${selectedSite?.hospital_name}" ? Cette action est irréversible et supprimera toutes les données associées.`}
        confirmLabel="Supprimer"
        loading={isDeleting}
        loadingText="Suppression..."
      />
    </div>
  );
}

