'use client'

import { useState, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Plus } from "lucide-react";
import { Absence } from "@/types/studentmyabsencesTypes";
import MyAbsencesListSection from "@/components/features/student-my-absences/MyAbsencesListSection";
import DialogMyAbsencesViewDetail from "@/components/features/student-my-absences/modal/DialogMyAbsencesViewDetail";
import DialogCreateSubmitJustification from "@/components/features/student-my-absences/modal/DialogCreateSubmitJustification";
import { useStudentAbsenceDataQuery } from "@/hooks/feature/student-my-absences/useStudentMyAbsenceDataQuery";
import { PageSuspense, TableSuspense } from "@/components/common/PageSuspense";
import PageHeader from "@/layout/PageHeader";

// Composant qui utilise le hook TanStack Query
function MyAbsencesContent() {
  const { data: absences = [], isLoading: loading, error, refetch } = useStudentAbsenceDataQuery();
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isSubmitJustificationOpen, setIsSubmitJustificationOpen] = useState(false);
  const [selectedAbsences, setSelectedAbsences] = useState<number[]>([]);

  const handleViewDetails = (absence: Absence) => {
    setSelectedAbsence(absence);
    setIsDetailsDialogOpen(true);
  };

  const handleSubmitJustification = () => {
    setIsSubmitJustificationOpen(true);
  };

  const handleAbsenceSelection = (absenceId: number, checked: boolean) => {
    if (checked) {
      setSelectedAbsences([...selectedAbsences, absenceId]);
    } else {
      setSelectedAbsences(selectedAbsences.filter(id => id !== absenceId));
    }
  };

  const handleJustificationSuccess = async () => {
    setSelectedAbsences([]);
    await refetch();
  };

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">Erreur: {error.message}</p>
      </div>
    );
  }

  return (
    <>
      {/* Header Actions */}
      <div className="px-2 md:px-6 pb-4">
        <Button onClick={handleSubmitJustification} variant={"info"} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Soumettre un justificatif
        </Button>
      </div>

      {/* MyAbsencesListprops */}
      <MyAbsencesListSection
        filteredAbsences={absences}
        handleViewDetails={handleViewDetails}
        handleSubmitJustification={handleSubmitJustification}
        loading={loading}
      />

      {/* ViewDetailprops */}
      <DialogMyAbsencesViewDetail
        isDetailsDialogOpen={isDetailsDialogOpen}
        setIsDetailsDialogOpen={setIsDetailsDialogOpen}
        selectedAbsence={selectedAbsence}
        handleSubmitJustification={handleSubmitJustification}
      />

      {/* SubmitJustificationprops */}
      <DialogCreateSubmitJustification
        isSubmitJustificationOpen={isSubmitJustificationOpen}
        setIsSubmitJustificationOpen={setIsSubmitJustificationOpen}
        absencesData={absences} 
        selectedAbsences={selectedAbsences}
        handleAbsenceSelection={handleAbsenceSelection}
        onJustificationSubmitted={handleJustificationSuccess}
      />
    </>
  );
}

export default function MyAbsencesPage() {
  return (
    <>
      {/* Header */}
      <PageHeader
        title="Mes Absences"
        description="Tableau de bord d&apos;assiduité et gestion de vos justificatifs"
      >
        <div className="flex items-center space-x-3 w-full">
          <Button
            variant="outline"
            onClick={() => {
              // Le refetch sera géré par TanStack Query automatiquement via le cache
              window.location.reload();
            }}
            className="flex-1"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
        </div>
      </PageHeader>

      <PageSuspense fallback={<TableSuspense />}>
        <MyAbsencesContent />
      </PageSuspense>
    </>
  );
}