"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Building2, Plus, Users, Stethoscope, 
  Grid3x3, List 
} from "lucide-react";
import { IGetInternshipAreas, ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogCreateInternshipAreasModal } from "@/components/features/areas/modals/DialogCreateInternshipAreasModal";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import ContentLayout from "@/layout/ContentLayout";
import { createInternshipSites, deleteInternshipSie, updateInternshipSites } from "@/actions/internshipAction";
import { showToast } from "@/components/ui/showToast";
import { useInternshipAreasData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
import { InternshipAreasCardsView } from "@/components/features/areas/InternshipAreasCardsView";
import { InternshipAreasTableView } from "@/components/features/areas/InternshipAreasTableView";
import { IAddContactPayload, IAddExistingContact } from "@/types/internshipAreaType";
import { addExistingInternshipContact, addInternshipContact } from "@/actions/internshipAction";
import { DialogAddContactModal } from "@/components/features/areas/modals/DialogAddContactModal";
import { DialogAddExistingContactModal } from "@/components/features/areas/modals/DialogAddExistingContactModal";
import { DialogUpdateInternshipAreasModal } from "@/components/features/areas/modals/DialogUpdateInternshipAreasModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

export default function InternshipSitesManagement() {
  const { sites, setSites, isLoading, refresh, refreshSilent } = useInternshipAreasData();
  
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");
  const [createDialog, setCreateDialog] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Modals state
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isAddExistingContactModalOpen, setIsAddExistingContactModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<{person_code: string, name: string} | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [siteToDelete, setSiteToDelete] = useState<IGetInternshipAreas | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Stats Logic (Nested properties)
  const stats = useMemo(() => {
    return {
      total: sites.length,
      active: sites.filter((s) => Number(s.location.is_active) === 1).length, 
      totalCapacity: sites.reduce((acc, s) => acc + (Number(s.location.default_capacity) || 0), 0)
    };
  }, [sites]);

  const handleSave = async (formData: Partial<ICreateInternshipAreas>): Promise<boolean> => {
    setIsCreating(true);
    try {
    const result = await createInternshipSites(formData);
    if (result.code === "success") {
        showToast({ variant: "success-solid", message: 'Succès', description: 'Terrain créé.', position: 'top-center' });
        // Refresh silencieux sans afficher le loading
        await refreshSilent();
        setIsCreating(false);
      return true;
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
          description: result.error || 'Impossible de créer le terrain.', 
          position: 'top-center' 
        });
        setIsCreating(false);
        return false;
      }
    } catch {
      showToast({ 
        variant: "error-solid", 
        message: 'Erreur', 
        description: 'Une erreur est survenue lors de la création.', 
        position: 'top-center' 
      });
      setIsCreating(false);
      return false;
    }
  };

  const handleUpdateInternshipArea = async (data: IUpdateInternshipAreas, id: string) => {
    setIsUpdating(true);
    try {
      const result = await updateInternshipSites(data, id);
      if (result.code === "success") {
        showToast({ variant: "success-solid", message: 'Mis à jour', description: 'Le terrain a été modifié.', position: 'top-center' });
        // Refresh silencieux sans afficher le loading
        await refreshSilent();
        setIsUpdating(false);
        return true;
      } else {
        showToast({
          variant: "error-solid", 
          message: 'Erreur', 
          description: result.error || 'Impossible de mettre à jour le terrain.', 
          position: 'top-center' 
        });
        setIsUpdating(false);
        return false;
      }
    } catch {
    showToast({
      variant: "error-solid",
      message: 'Erreur',
        description: 'Une erreur est survenue lors de la mise à jour.', 
        position: 'top-center' 
      });
      setIsUpdating(false);
      return false;
    }
  };

  const handleDeleteInternshipArea = async (id: string) => {
    const result = await deleteInternshipSie(id);
    if (result.code === 'success') {
      showToast({ variant: "success-solid", message: 'Supprimé', description: "Terrain supprimé.", position: 'top-center' });
      await refresh();
      setDeleteDialogOpen(false);
      setSiteToDelete(null);
    } else {
      showToast({ variant: "error-solid", message: 'Erreur', description: result.error || "Impossible de supprimer le terrain.", position: 'top-center' });
    }
  };

  const handleAddContactSave = async (code: string, data: IAddContactPayload) => {
    const result = await addInternshipContact(code, data);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: 'Succès', description: 'Contact ajouté.', position: 'top-center' });
      refresh();
    return true;
    } else {
      showToast({ variant: "error-solid", message: 'Échec', description: 'Échec de la création du Contact.', position: 'top-center' });
      return false;
    }
  };

  const handleAddExistingContactSave = async (code: string, data: IAddExistingContact) => {
    const result = await addExistingInternshipContact(code, data);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: 'Succès', description: 'Contact lié avec succès.' });
      refresh();
      return true;
    } else {
      showToast({ variant: "error-solid", message: 'Erreur', description: 'Impossible de lier ce contact.' });
      return false;
    }
  };

  const handleUpdateSubmit = async (updatedData: IUpdateInternshipAreas) => {
    const targetId = updatedData.location_code;
    if (!targetId) return;
    const success = await handleUpdateInternshipArea(updatedData, targetId);
    console.log('-->handleUpdateSubmit.success', success)
    if (success) {
      setIsUpdateModalOpen(false);
      setSelectedSite(null);
    }
  };

        return (
    <>
      <PageHeader title="Gestion des Terrains" description="Suivi des sites de stage" Icon={Building2}>
        <Button variant="info" onClick={() => setCreateDialog(true)}>
          <Plus className="h-5 w-5" /> Nouveau terrain
        </Button>
      </PageHeader>

      <div className="mx-auto p-4 md:p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total" value={stats.total} icon={Building2} variant="info" compact />
          <StatCard title="Actifs" value={stats.active} icon={Stethoscope} variant="success" compact />
          <StatCard title="Capacité" value={stats.totalCapacity} icon={Users} variant="neutral" compact />
        </div>

        {/* Single ContentLayout with view toggle */}
        <ContentLayout
          title="Terrains de Stage"
          description="Gérez et visualisez tous les terrains de stage"
          actions={
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 border rounded-lg p-1 bg-white">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="h-8 w-10 p-0"
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "table" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                  className="h-8 w-10 p-0"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          }
        >
          {/* Content: Cards or Table */}
          {viewMode === "grid" ? (
            <InternshipAreasCardsView
              sites={sites}
              setSites={setSites}
              onViewAssignments={(s) => console.log(s)}
              onEdit={handleUpdateInternshipArea}
              onDelete={handleDeleteInternshipArea}
              isLoading={isLoading}
            />
          ) : (
            <InternshipAreasTableView
              sites={sites}
              onEdit={(site) => {
                setSelectedSite(site);
                setIsUpdateModalOpen(true);
              }}
              onView={(site) => console.log("Viewing site:", site)}
              onDelete={(site) => {
                setSiteToDelete(site);
                setDeleteDialogOpen(true);
              }}
              onAddContact={(site) => {
                setSelectedSite(site);
                setIsAddContactModalOpen(true);
              }}
              onAddExistingContact={(site) => {
                setSelectedSite(site);
                if (site.primary_person) {
                  setSelectedPerson({
                    person_code: site.primary_person.person_code,
                    name: `${site.primary_person.first_name} ${site.primary_person.last_name}`,
                  });
                }
                setIsAddExistingContactModalOpen(true);
              }}
              isLoading={isLoading}
            />
          )}
        </ContentLayout>

        {/* Modals */}
        <DialogCreateInternshipAreasModal 
          isOpen={createDialog} 
          onClose={() => {
            if (!isCreating) {
              setCreateDialog(false);
            }
          }} 
          onSave={handleSave}
          isCreating={isCreating}
        />

        <DialogUpdateInternshipAreasModal
          isOpen={isUpdateModalOpen}
          onClose={() => {
            if (!isUpdating) {
              setIsUpdateModalOpen(false);
              setSelectedSite(null);
            }
          }}
          site={selectedSite}
          onUpdate={handleUpdateSubmit}
          isUpdating={isUpdating}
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
            setSelectedPerson(null);
          }}
          locationCode={selectedSite?.location.location_code || ""}
          locationName={selectedSite?.location.location_name || ""}
          personCode={selectedPerson?.person_code || ""}
          onSave={handleAddExistingContactSave}
        />

        <ConfirmActionDialog
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            if (!isDeleting) {
              setDeleteDialogOpen(open);
              if (!open) setSiteToDelete(null);
            }
          }}
          onConfirm={async () => {
            if (siteToDelete) {
              setIsDeleting(true);
              await handleDeleteInternshipArea(siteToDelete.location.location_code);
              setIsDeleting(false);
            }
          }}
          title="Supprimer le terrain de stage"
          description={
            siteToDelete
              ? `Êtes-vous sûr de vouloir supprimer "${siteToDelete.location.location_name}" ? Cette action est irréversible.`
              : ""
          }
          confirmLabel="Supprimer"
          cancelLabel="Annuler"
          variant="danger"
          loading={isDeleting}
          loadingText="Suppression..."
        />
      </div>
    </>
  );
}
