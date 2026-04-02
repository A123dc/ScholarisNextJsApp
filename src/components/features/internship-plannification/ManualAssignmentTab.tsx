"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users, Building2, Search, Loader2,
  GraduationCap, Briefcase,
  Plus
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useInternshipCandidates,
  useInternships,
  useInternshipLocations,
  invalidateInternshipAssignmentQueries,
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { useQueryClient } from "@tanstack/react-query";
import { StudentCards } from "./StudentCards";
import { PlanningInternshipAreasCard } from "./PlanningInternshipAreasCards";
import { useFactorizedProgramStore } from "@/store/programStore";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/showToast";

import CompactContentLayout from "@/layout/CompactContentLayout";
import { DialogCreateMultipleAffectationModal } from "./modal/DialogCreateMultipleAffectationModal";
import {
  createMultipleAffectationInternshipLocation,
  updatePlacementLocation
} from "@/actions/plannificationInternshipAreaAction";
import { ICreateMultipleAffectation, InternshipCandidate, IUpdateAffectation } from "@/types/plannificationInternshipAreasTypes";
import DialogUpdateStudentPlacementModal from "./modal/DialogUpdateStudentPlacementModal";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

interface ManualAssignmentTabProps {
  selectedStudents: string[];
  searchStudent: string;
  setSearchStudent: (val: string) => void;
  filterSpecialty: string;
  setFilterSpecialty: (val: string) => void;
  handleSelectStudent: (id: string) => void;
  internship_code: string;
  setInternshipCode: (code: string) => void;
  activeCurriculum: string;
  setActiveCurriculum: (val: string) => void;
}

export function ManualAssignmentTab({
  selectedStudents,
  searchStudent,
  setSearchStudent,
  handleSelectStudent,
  internship_code,
  setInternshipCode,
  activeCurriculum,
  setActiveCurriculum,
}: ManualAssignmentTabProps) {

  const queryClient = useQueryClient();
  const { factorizedPrograms, fetchPrograms, loading: loadingPrograms } = useFactorizedProgramStore();
  const { selectedAcademicYear } = useAcademicYearStore();
  const { data: allInternships } = useInternships(selectedAcademicYear);
  const { locations, loading: loadingSites } = useInternshipLocations(internship_code);
  const { candidates, isLoading: loadingCandidates } = useInternshipCandidates(internship_code);

  const refreshAssignmentUi = useCallback(() => {
    if (!internship_code) return;
    invalidateInternshipAssignmentQueries(queryClient, internship_code);
  }, [queryClient, internship_code]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");

  const [editingCandidate, setEditingCandidate] = useState<InternshipCandidate | null>(null);
  const [isUpdatingSingle, setIsUpdatingSingle] = useState(false);

  
  const handleUpdateSinglePlacement = async (formData: IUpdateAffectation, placementCode: string) => {
      setIsUpdatingSingle(true);

      try {
          const result = await updatePlacementLocation(formData, placementCode);

          if (result.code === "success") {
              showToast({
                  variant: "success-solid",
                  message: 'Succès',
                  description: 'Le terrain d\'affectation a été mis à jour avec succès.',
                  position: 'top-center'
              });

              setEditingCandidate(null);
              refreshAssignmentUi();
          } else {
              showToast({
                  variant: "error-solid",
                  message: 'Erreur',
                  description: result.error || 'Erreur lors de la mise à jour.',
                  position: 'top-center'
              });
          }
      } catch (err) {
          console.error("handleUpdateSinglePlacement error:", err);
          showToast({
              variant: "error-solid",
              message: 'Erreur',
              description: "Une erreur inattendue est survenue",
              position: 'top-center'
          });
      } finally {
          setIsUpdatingSingle(false);
      }
  };

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const fullName = `${c.student.first_name} ${c.student.last_name}`.toLowerCase();
      const search = searchStudent.toLowerCase();
      const matchesSearch = fullName.includes(search) || c.student.student_number.toLowerCase().includes(search);

      const matchesStatus =
        filterStatus === "ALL" ? true :
          filterStatus === "AFFECTE" ? c.assigned === true :
            filterStatus === "NON_AFFECTE" ? c.assigned === false : true;

      return matchesSearch && matchesStatus;
    });
  }, [candidates, searchStudent, filterStatus]);


  useEffect(() => { fetchPrograms(); }, [fetchPrograms]);


  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentInternship = allInternships.find(i => i.internship.internship_code === internship_code);

  const selectedEnrollmentCodes = useMemo(() => {
    return candidates
      .filter(c => selectedStudents.includes(c.student.user_code))
      .map(c => c.enrollment.enrollment_code);
  }, [selectedStudents, candidates]);

  const handleSaveMultipleAffectation = async (
    locationCode: string,
    payload: ICreateMultipleAffectation
  ) => {
    setIsSubmitting(true);

    const result = await createMultipleAffectationInternshipLocation(locationCode, payload);

    setIsSubmitting(false);

    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Succès",
        description: "L'affectation a été réalisée avec succès.",
      });
      setIsModalOpen(false);
      refreshAssignmentUi();
      return true;
    } else {
      showToast({
        variant: "error-solid",
        message: "Erreur d'affectation",
        description: result.error || "Une erreur est survenue.",
      });
      return false;
    }
  };

  // UI Option Mappings
  const curriculumOptions = useMemo(() => {
    const codesWithInternships = new Set(allInternships.map((item) => item.internship.curriculum_code));
    const options: { label: string; value: string }[] = [];
    factorizedPrograms.forEach((prog) => {
      prog.curriculums.forEach((curr) => {
        if (codesWithInternships.has(curr.curriculum_code)) {
          options.push({
            label: `${curr.curriculum_name} (${prog.program.program_name})`,
            value: curr.curriculum_code,
          });
        }
      });
    });
    return options;
  }, [factorizedPrograms, allInternships]);

  const internshipOptions = useMemo(() => {
    if (!activeCurriculum) return [];
    return allInternships
      .filter((item) => item.internship.curriculum_code === activeCurriculum)
      .map((item) => ({
        label: `${item.internship.title} - (${item.internship.internship_type_code})`,
        value: item.internship.internship_code
      }));
  }, [allInternships, activeCurriculum]);


  const EmptyState = ({ message }: { message: string }) => (
    <div className="py-20 text-center text-sm text-muted-foreground italic bg-gray-50/50 rounded-xl border border-dashed">{message}</div>
  );

  const LoadingState = ({ color }: { color: string }) => (
    <div className="py-20 flex flex-col items-center justify-center"><Loader2 className={`animate-spin ${color}`} /></div>
  );

  const currentInternshipData = useMemo(() => {
    return allInternships.find(i => i.internship.internship_code === internship_code)?.internship;
  }, [allInternships, internship_code]);

  return (
    <div className="space-y-4">
      <CompactContentLayout
        title="Configuration de l'Affectation"
        actions={
          <Button
            disabled={!internship_code || selectedStudents.length === 0}
            onClick={() => setIsModalOpen(true)}
            variant="info"
          >
            <Plus className="w-4 h-4 mr-2" />
            {/* {selectedStudents.length > 1 ? "Affectation Groupée" : "Affectation"} */}
            Affectation
          </Button>
        }
        className="p-0"
      >
        <div className="p-4 md:p-6">
          <div className="flex flex-col md:flex-row md:items-end gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-medium">
                  <GraduationCap className="w-4 h-4 text-blue-500" /> Choisir le Curriculum
                </div>
                <Combobox
                  options={curriculumOptions}
                  value={activeCurriculum}
                  isLoading={loadingPrograms}
                  onChange={(val) => {
                    setActiveCurriculum(val);
                    setInternshipCode("");
                  }}
                  placeholder="Sélectionner un curriculum..."
                />
              </div>

              <div
                className={`space-y-2 transition-all duration-300 ${!activeCurriculum
                  ? "opacity-40 pointer-events-none grayscale-[50%]"
                  : "opacity-100 pointer-events-auto"
                  }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  <Briefcase className={`w-4 h-4 ${!activeCurriculum ? "text-slate-400" : "text-indigo-500"}`} />
                  Session de Stage
                </div>
                <Combobox
                  options={internshipOptions}
                  value={internship_code}
                  onChange={setInternshipCode}
                  disabled={!activeCurriculum}
                  placeholder={
                    activeCurriculum
                      ? "Choisir une session..."
                      : "Veuillez d'abord choisir un curriculum"
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </CompactContentLayout>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <CompactContentLayout
          title="Étudiants"
          icon={<Users className="w-5 h-5 text-blue-600" />}
          actions={
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full max-w-md">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="h-9 w-full sm:w-48 bg-white">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tous les statuts</SelectItem>
                  <SelectItem value="AFFECTE">Affectés</SelectItem>
                  <SelectItem value="NON_AFFECTE">Non affectés</SelectItem>
                </SelectContent>
              </Select>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un étudiant..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="pl-9 h-9 bg-white w-full"
                />
              </div>
            </div>
          }
        >
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {!internship_code ? (
              <EmptyState message="Veuillez sélectionner une session pour charger les candidats." />
            ) : loadingCandidates ? (
              <LoadingState color="text-blue-500" />
            ) : filteredCandidates.length === 0 ? (
              <EmptyState
                message={`Aucun étudiant ${filterStatus === "AFFECTE" ? "affecté" : "non affecté"} trouvé.`}
              />
            ) : (
              filteredCandidates.map((c) => (
                <StudentCards
                  key={c.student.user_code}
                  candidate={c}
                  allLocations={locations}
                  isSelected={selectedStudents.includes(c.student.user_code)}
                  onSelect={handleSelectStudent}
                  onEdit={(candidate) => setEditingCandidate(candidate)} // On passe le candidat à éditer
                />
              ))
            )}
          </div>
        </CompactContentLayout>

        <CompactContentLayout
          title="Terrains d'affectation"
          icon={<Building2 className="w-5 h-5 text-indigo-600" />}
          contentClassName="p-0"
        >
          <div className="space-y-3 max-h-[600px] overflow-y-auto  pb-2 custom-scrollbar">
            {!internship_code ? (
              <EmptyState message="Veuillez sélectionner une session pour charger les terrains." />
            ) : loadingSites ? (
              <LoadingState color="text-indigo-500" />
            ) : locations.length === 0 ? (
              <EmptyState message="Aucun terrain d'affectation trouvé." />
            ) : (
              locations.map((site) => (
                <PlanningInternshipAreasCard
                  key={site.internship_location_code}
                  data={site}
                  internshipTitle={currentInternship?.internship.title}
                  isSelected={selectedSiteId === site.internship_location_code}
                  onSelect={(id) => setSelectedSiteId(id)}
                />
              ))
            )}
          </div>
        </CompactContentLayout>
      </div>

      {/* MODAL UNIQUE POUR TOUS LES CAS (1 OU PLUSIEURS ÉTUDIANTS) */}
      {isModalOpen && selectedStudents.length > 0 && (
        <DialogCreateMultipleAffectationModal
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
          selectedEnrollmentCodes={selectedEnrollmentCodes}
          students={candidates
            .filter(c => selectedStudents.includes(c.student.user_code))
            .map(c => ({
              enrollment_code: c.enrollment.enrollment_code,
              name: `${c.student.first_name} ${c.student.last_name}`
            }))}
          internshipCode={internship_code}
          isSubmitting={isSubmitting}
          onConfirm={handleSaveMultipleAffectation}
          defaultStartDate={currentInternshipData?.start_date}
          defaultEndDate={currentInternshipData?.end_date}
        />
      )}

      {/* MODAL DE MISE À JOUR INDIVIDUELLE */}
      <DialogUpdateStudentPlacementModal
        isOpen={!!editingCandidate}
        onOpenChange={(open) => !open && setEditingCandidate(null)}
        candidate={editingCandidate}
        internshipCode={internship_code}
        isSubmitting={isUpdatingSingle}
        onConfirm={handleUpdateSinglePlacement}
      />
    </div>
  );
}

































































































