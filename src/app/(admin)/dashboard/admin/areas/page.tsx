"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Building2, Plus, Users, Stethoscope, 
  FilterIcon, Grid3x3, List 
} from "lucide-react";
import { InternshipAreasCards } from "@/components/features/areas/InternshipAreasCards";
import { InternshipAreasTab } from "@/components/features/areas/InternshipAreasTab"; 
import { IGetInternshipAreas, ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogCreateInternshipAreasModal } from "@/components/features/areas/modals/DialogCreateInternshipAreasModal";
import { Specialty } from "@/constant";
import { Combobox } from "@/components/ui/Combobox";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import ContentLayout from "@/layout/ContentLayout";
import { createInternshipSites, updateInternshipSites } from "@/actions/internshipAreasAction";
import { showToast } from "@/components/ui/showToast";
import { useInternshipAreaData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";

export default function InternshipSitesManagement() {
  const { internshipAreas, setInternshipAreas, loading, refresh } = useInternshipAreaData();
  
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [createDialog, setCreateDialog] = useState(false);
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);

  const [filterHospital, setFilterHospital] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

  const uniqueHospitals = useMemo(() => {
    const names = Array.from(new Set(internshipAreas.map((s) => s.displayTerrain)));
    return ["Tous", ...names];
  }, [internshipAreas]);

  const filteredSites = useMemo(() => {
    return internshipAreas.filter((site) => {
      const matchHospital = filterHospital === "Tous" || site.displayTerrain === filterHospital;
      const matchSpecialty = filterSpecialty === "Tous" || site.service.includes(filterSpecialty);
      return matchHospital && matchSpecialty;
    });
  }, [internshipAreas, filterHospital, filterSpecialty]);

  const stats = useMemo(() => {
    return {
      total: internshipAreas.length,
      active: internshipAreas.filter((s) => s.status === "active").length, 
      totalCapacity: internshipAreas.reduce((acc, s) => acc + (s.capacity || 0), 0)
    };
  }, [internshipAreas]);

  const handleToggleStatus = (site: IGetInternshipAreas) => {
    setInternshipAreas((prev) =>
      prev.map((s) => 
        s.location_id === site.location_id 
          ? { ...s, status: s.status === "inactive" ? "active" : "inactive" } 
          : s
      )
    );
  };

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
const handleUpdateInternshipArea = async (formData: IUpdateInternshipAreas) => {
  // Extract the ID from the form data to satisfy the second argument
  const id = formData.location_id;

  // Pass both arguments: the data object AND the id string
  const result = await updateInternshipSites(formData, id);

  if (result.code === "success") {
    showToast({
      variant: "success-solid",
      message: 'Mis à jour',
      description: 'Le terrain a été modifié avec succès.',
      position: 'top-center',
    });
    refresh();
  } else {
    showToast({
      variant: "error-solid",
      message: 'Erreur',
      description: result.error || 'Une erreur est survenue.',
      position: 'top-center',
    });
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
              options={uniqueHospitals.map((h) => ({ value: h, label: h === "Tous" ? "Tous les terrain" : h }))} 
              value={filterHospital} 
              onChange={setFilterHospital} 
            />
            <Combobox
              options={[
                { value: "Tous", label: "Toutes spécialités" },
                ...Object.values(Specialty).map((spec) => ({ value: spec, label: spec })),
              ]}
              value={filterSpecialty}
              onChange={setFilterSpecialty}
            />
          </div>
        </ContentLayout>

        {viewMode === "grid" ? (
          <InternshipAreasCards
            sites={filteredSites as any} 
            setSites={setInternshipAreas as any}
            onViewAssignments={(site) => setSelectedSite(site as any)}
            onEdit={handleUpdateInternshipArea}
            onToggleStatus={handleToggleStatus as any}
            isLoading={loading}
          />
        ) : (
          <InternshipAreasTab
            sites={filteredSites as any}
            isLoading={loading}
            onEdit={(site) => { setSelectedSite(site as any); setCreateDialog(true); }} 
            onView={(site) => setSelectedSite(site as any)}
            onToggleStatus={handleToggleStatus as any}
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