"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Building2, Plus, Users, Stethoscope, 
  FilterIcon, Grid3x3, List 
} from "lucide-react";
import { InternshipAreasBodyCards } from "@/components/features/areas/InternshipAreasBodyCards";
import { InternshipAreasTab } from "@/components/features/areas/InternshipAreasTab"; 
import { IGetInternshipAreas, ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogCreateInternshipAreasModal } from "@/components/features/areas/modals/DialogCreateInternshipAreasModal";
import { Specialty } from "@/constant";
import { Combobox } from "@/components/ui/Combobox";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import ContentLayout from "@/layout/ContentLayout";
import { createInternshipSites, deleteInternshipSie, updateInternshipSites } from "@/actions/internshipAreasAction";
import { showToast } from "@/components/ui/showToast";
import { useInternshipAreasData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
import { useFactorizedProgramStore } from "@/store/programStore";

export default function InternshipSitesManagement() {
  const { sites, setSites, isLoading, refresh } = useInternshipAreasData();

  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [createDialog, setCreateDialog] = useState(false);
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);

  const [filterHospital, setFilterHospital] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

 const { factorizedPrograms, fetchPrograms, loading: programsLoading } = useFactorizedProgramStore();

// Fetch programs on mount
  useEffect(() => {
    if (factorizedPrograms.length === 0) {
      fetchPrograms();
    }
  }, [factorizedPrograms.length, fetchPrograms]);

  // Transform factorizedPrograms into specialty options
 const specialtyOptions = useMemo(() => {
  const options = factorizedPrograms.map((p) => ({
    // Use the unique code for the key/value, but the name for the display
    value: p.program.program_code, 
    label: p.program.program_name, 
  }));

  return [{ value: "Tous", label: "Toutes spécialités" }, ...options];
}, [factorizedPrograms]);
  
 // 1. Updated Hospital Filter List
  const uniqueHospitals = useMemo(() => {
    const names = Array.from(new Set(sites.map((s) => s.hospital_name)));
    return [
    { value: "Tous", label: "Tous les terrains" },
    ...names.map(name => ({ value: name, label: name }))
  ];
  }, [sites]);

 // 2. Updated Filtering Logic
 const filteredSites = useMemo(() => {
  return sites.filter((site) => {
    const matchHospital = filterHospital === "Tous" || site.hospital_name === filterHospital;
    
    // Find the program name associated with the selected code
    const selectedProgram = factorizedPrograms.find(p => p.program.program_code === filterSpecialty);
    const matchSpecialty = filterSpecialty === "Tous" || site.service_name === selectedProgram?.program.program_name; 
;
    
    return matchHospital && matchSpecialty;
  });
}, [sites, filterHospital, filterSpecialty, factorizedPrograms]);
// 3. Updated Stats Logic
  const stats = useMemo(() => {
  return {
    total: sites.length,
    // Strictly check for the number 1
    active: sites.filter((s) => Number(s.is_active) === 1).length, 
    totalCapacity: sites.reduce((acc, s) => acc + (Number(s.capacity) || 0), 0)
  };
}, [sites]);

  const handleSave = async (formData: Partial<ICreateInternshipAreas>): Promise<boolean> => {
    const result = await createInternshipSites(formData);

    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: 'Terrain de Stage créé',
        description: 'Le Terrain de Stage a été créé avec succès.',
        position: 'top-center',
      });
      refresh();
      return true;
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: result.error || 'Une erreur est survenue.',
        position: 'top-center',
      });
      return false;
    }
  };

  // 4. Update the Toggle Logic to use is_active
const handleToggleStatus = async (site: IGetInternshipAreas) => {
  const updated = {
    ...site,
    is_active: site.is_active === 1 ? 0 : 1,
  };

  const result = await updateInternshipSites(updated, site.location_id);

  if (result.code === "success") {
    refresh(); //  IMPORTANT
  }
};


const handleUpdateInternshipArea = async (data: IUpdateInternshipAreas, id: string) => {
  console.log("Updating ID:", id);
  const result = await updateInternshipSites(data, id);

  if (result.code === "success") {
    showToast({
      variant: "success-solid",
      message: 'Mis à jour',
      description: 'Le terrain a été modifié avec succès.',
      position: 'top-center',
    });
    // This fetches the fresh data from the DB to overwrite the optimistic UI
    await refresh(); 
  } else {
    showToast({
      variant: "error-solid",
      message: 'Erreur',
      description: result.error || 'Une erreur est survenue.',
      position: 'top-center',
    });
    // IMPORTANT: If error, refresh anyway to clear the "fake" optimistic update
    await refresh(); 
  }
};

const handleDeleteInternshipArea = async (id: string) => {
  try {
    const result = await deleteInternshipSie(id);

    if (result.code === 'success') {
      showToast({
      variant: "success-solid",
      message: 'Mis à jour',
      description: "Le terrain de stage a été supprimé.",
      position: 'top-center',
    });
    } else {
       showToast({
          variant: "error-solid",
          message: 'Mis à jour',
          description: "Une erreur est survenue lors de la suppression.",
          position: 'top-center',
        });
    }
  } catch (error) {
    console.error("Delete Error:", error);
    throw error; 
  }
};
  return (
    <div className="min-h-screen">
      <PageHeader
        title="Gestion des Terrains de Stage"
        description="Coordination et suivi des sites de stage"
        Icon={Building2}
      >
        <Button
          size="lg"
          className="gap-2 w-full sm:w-auto"
          variant={"info"}
          onClick={() => setCreateDialog(true)}
        >
          <Plus className="h-5 w-5" />
          Nouveau terrain
        </Button>
      </PageHeader>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total Terrains" value={stats.total} icon={Building2} variant="info" compact />
          <StatCard title="Actifs" value={stats.active} icon={Stethoscope} variant="success" compact />
          <StatCard title="Capacité Totale" value={stats.totalCapacity} icon={Users} variant="purple" compact />
        </div>

        <ContentLayout
          title="Filtres de recherche"
          icon={<FilterIcon className="h-6 w-6" />}
          description="Affinez la liste des terrains de stage"
          actions={
            <div className="flex items-center gap-2 border rounded-lg p-1 bg-white">
              <Button variant={viewMode === "grid" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("grid")} className="h-8 w-10 p-0">
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("table")} className="h-8 w-10 p-0">
                <List className="w-4 h-4" />
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Combobox 
              options={uniqueHospitals} // Simplified
              value={filterHospital} 
              onChange={setFilterHospital} 
            />
            <Combobox
              options={specialtyOptions} // Use the dynamic list here
              value={filterSpecialty}
              onChange={setFilterSpecialty}
              // Optional: show a loading state if programs are still fetching
              disabled={programsLoading} 
            />
          </div>
        </ContentLayout>

        {viewMode === "grid" ? (
          <InternshipAreasBodyCards
            sites={filteredSites} 
            setSites={setSites}
            onViewAssignments={(site) => console.log("View", site)}
            onEdit={handleUpdateInternshipArea}
            onToggleStatus={handleToggleStatus}
            isLoading={isLoading}
            onDelete={handleDeleteInternshipArea}
          />
        ) : (
         <InternshipAreasTab
            sites={filteredSites}
            setSites={setSites}
            isLoading={isLoading}
            onView={(site) => {
              setSelectedSite(site);
              console.log("Viewing site:", site);
            }}
            onEdit={handleUpdateInternshipArea}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDeleteInternshipArea}
          />
        )}

        <DialogCreateInternshipAreasModal
          isOpen={createDialog}
          onClose={() => setCreateDialog(false)}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}