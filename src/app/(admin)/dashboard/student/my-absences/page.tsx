'use client'

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Plus, CalendarX } from "lucide-react"; // Added CalendarX for icon consistency
import { Absence } from "@/types/studentmyabsencesTypes";
import MyAbsencesListSection from "@/components/features/student-my-absences/MyAbsencesListSection";
import DialogMyAbsencesViewDetail from "@/components/features/student-my-absences/modal/DialogMyAbsencesViewDetail";
import DialogCreateSubmitJustification from "@/components/features/student-my-absences/modal/DialogCreateSubmitJustification";
import { useStudentAbsenceDataQuery } from "@/hooks/feature/student-my-absences/useStudentMyAbsenceDataQuery";
import { PageSuspense, TableSuspense } from "@/components/common/PageSuspense";
import PageHeader from "@/layout/PageHeader";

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
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg m-4">
        <p className="text-red-800">Erreur: {error.message}</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Mes Absences"
        description="Tableau de bord d'assiduité et gestion de vos justificatifs"
        Icon={CalendarX}
      >
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>

          <Button 
            onClick={handleSubmitJustification} 
            variant="info" 
          >
            <Plus className="h-4 w-4 mr-2" />
            Soumettre un justificatif
          </Button>
        </div>
      </PageHeader>

        <MyAbsencesListSection
          filteredAbsences={absences}
          handleViewDetails={handleViewDetails}
          handleSubmitJustification={handleSubmitJustification}
          loading={loading}
        />
      

      {/* Modals */}
      <DialogMyAbsencesViewDetail
        isDetailsDialogOpen={isDetailsDialogOpen}
        setIsDetailsDialogOpen={setIsDetailsDialogOpen}
        selectedAbsence={selectedAbsence}
        handleSubmitJustification={handleSubmitJustification}
      />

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
    <PageSuspense fallback={<TableSuspense />}>
      <MyAbsencesContent />
    </PageSuspense>
  );
}