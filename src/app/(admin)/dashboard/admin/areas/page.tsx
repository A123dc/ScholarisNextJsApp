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
  const [filterHospital, setFilterHospital] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

  const { factorizedPrograms, fetchPrograms, loading: programsLoading } = useFactorizedProgramStore();

  // Debugging nested data
  useEffect(() => {
    if (sites.length > 0) {
      console.log("FRONTEND SITES DATA:", sites);
    }
  }, [sites]);

  useEffect(() => {
    if (factorizedPrograms.length === 0) {
      fetchPrograms();
    }
  }, [factorizedPrograms.length, fetchPrograms]);

  // 1. Specialty Options from Store
  const specialtyOptions = useMemo(() => {
    const options = factorizedPrograms.map((p) => ({
      value: p.program.program_code, 
      label: p.program.program_name, 
    }));
    return [{ value: "Tous", label: "Toutes spécialités" }, ...options];
  }, [factorizedPrograms]);
  
  // 2. Hospital Filter List (Accessing location.location_name)
  const uniqueHospitals = useMemo(() => {
    const names = Array.from(new Set(sites.map((s) => s.location.location_name)));
    return [
      { value: "Tous", label: "Tous les terrains" },
      ...names.map(name => ({ value: name, label: name }))
    ];
  }, [sites]);

  // 3. Filtering Logic (Nested properties)
  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      // Access nested location_name
      const matchHospital = filterHospital === "Tous" || site.location.location_name === filterHospital;
      
      const selectedProgram = factorizedPrograms.find(p => p.program.program_code === filterSpecialty);
      // Checking if the location name or notes contain the specialty name as a fallback
      const matchSpecialty = filterSpecialty === "Tous" || 
        site.location.location_name.toLowerCase().includes(selectedProgram?.program.program_name.toLowerCase() || ""); 
      
      return matchHospital && matchSpecialty;
    });
  }, [sites, filterHospital, filterSpecialty, factorizedPrograms]);

  // 4. Stats Logic (Nested properties)
  const stats = useMemo(() => {
    return {
      total: sites.length,
      active: sites.filter((s) => Number(s.location.is_active) === 1).length, 
      totalCapacity: sites.reduce((acc, s) => acc + (Number(s.location.default_capacity) || 0), 0)
    };
  }, [sites]);

  const handleSave = async (formData: Partial<ICreateInternshipAreas>): Promise<boolean> => {
    const result = await createInternshipSites(formData);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: 'Succès', description: 'Terrain créé.', position: 'top-center' });
      refresh();
      return true;
    }
    return false;
  };

  const handleUpdateInternshipArea = async (data: IUpdateInternshipAreas, id: string) => {
    const result = await updateInternshipSites(data, id);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: 'Mis à jour', description: 'Le terrain a été modifié.', position: 'top-center' });
      await refresh(); 
    } else {
      await refresh(); 
    }
  };

  const handleDeleteInternshipArea = async (id: string) => {
    const result = await deleteInternshipSie(id);
    if (result.code === 'success') {
      showToast({ variant: "success-solid", message: 'Supprimé', description: "Terrain supprimé.", position: 'top-center' });
    }
  };

  return (
    <div className="min-h-screen">
      <PageHeader title="Gestion des Terrains" description="Suivi des sites de stage" Icon={Building2}>
        <Button size="lg" className="gap-2 w-full sm:w-auto" variant="info" onClick={() => setCreateDialog(true)}>
          <Plus className="h-5 w-5" /> Nouveau terrain
        </Button>
      </PageHeader>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total" value={stats.total} icon={Building2} variant="info" compact />
          <StatCard title="Actifs" value={stats.active} icon={Stethoscope} variant="success" compact />
          <StatCard title="Capacité" value={stats.totalCapacity} icon={Users} variant="purple" compact />
        </div>

        <ContentLayout
          title="Filtres"
          icon={<FilterIcon className="h-6 w-6" />}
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
            <Combobox options={uniqueHospitals} value={filterHospital} onChange={setFilterHospital} />
            {/* <Combobox options={specialtyOptions} value={filterSpecialty} onChange={setFilterSpecialty} disabled={programsLoading} /> */}
          </div>
        </ContentLayout>

        {viewMode === "grid" ? (
          <InternshipAreasBodyCards
            sites={filteredSites} 
            setSites={setSites}
            onViewAssignments={(s) => console.log(s)}
            onEdit={handleUpdateInternshipArea}
            // onToggleStatus={handleToggleStatus}
            isLoading={isLoading}
            onDelete={handleDeleteInternshipArea}
          />
        ) : (
          <InternshipAreasTab
            sites={filteredSites}
            setSites={setSites}
            isLoading={isLoading}
            onEdit={handleUpdateInternshipArea}
            onView={(site) => console.log("Viewing site:", site)}
            // onToggleStatus={handleToggleStatus}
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













