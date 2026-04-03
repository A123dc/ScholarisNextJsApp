'use client';

import { useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import {
  AlertCircle,
  CalendarDays,
  MoreHorizontal,
  Plus,
  Power,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { showToast } from "@/components/ui/showToast";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogCreateAcademicYearSchedule } from "@/components/features/planification/Modal/DialogCreateAcademicYearSchedule";
import { DialogCreateValidationRule } from "@/components/features/planification/DialogCreateValidationRule";
import DialogExportByCurriculum from "@/components/features/financial/DialogExportByCurriculumViewerModal";
import { CurriculumInfoSection } from "@/components/features/programs/CurriculumInfoSection";
import { AcademicSchedulesSection } from "@/components/features/programs/AcademicSchedulesSection";
import { EnrolledStudentsSection } from "@/components/features/programs/EnrolledStudentsSection";
import PageHeader from "@/layout/PageHeader";
import { getStatusColor } from "@/lib/utils";
import { createAcademicYearSchedule, createValidationRule } from "@/actions/planificationAction";
import { PrepareSequentialExamReport, PrepareFinalExamReport } from "@/actions/programsAction";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { useCurriculumDetailData } from "@/hooks/feature/programs/useCurriculumDetailData";
import type { ICreateAcademicYearSchedules, ICreateValidationRule } from "@/types/planificationType";

export default function CurriculumDetailPage() {
  const params = useParams();
  const router = useRouter();
  const curriculumCode = params.programId as string;

  const { academicYears, selectedAcademicYear } = useAcademicYearStore();

  const {
    curriculum,
    curriculumLoading,
    curriculumError,
    schedules,
    schedulesLoading,
    schedulesError,
    enrolledStudents,
    studentsLoading,
    studentsError,
    refresh,

  } = useCurriculumDetailData(curriculumCode);

  // Dialog open states
  const [planScheduleOpen, setPlanScheduleOpen] = useState(false);
  const [validationRuleOpen, setValidationRuleOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [seqReportOpen, setSeqReportOpen] = useState(false);
  const [finalReportOpen, setFinalReportOpen] = useState(false);

  // Action loading states
  const [seqReportLoading, setSeqReportLoading] = useState(false);
  const [finalReportLoading, setFinalReportLoading] = useState(false);

  const [currentAcademicYearCode, setCurrentAcademicYearCode] = useState("");

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handlePlanSequences = async (aysList: ICreateAcademicYearSchedules[]) => {
    const results = await Promise.all(aysList.map((ays) => createAcademicYearSchedule(ays)));
    const allSuccess = results.every((r) => r.code === "success");

    if (allSuccess) {
      setPlanScheduleOpen(false);
      showToast({
        variant: "success-solid",
        message: "Semestre(s) planifié(s) avec succès",
        description: `Les ${aysList.length} semestre(s) ont été planifiés.`,
        position: "top-center",
      });
      refresh();
    } else {
      showToast({
        variant: "error-solid",
        message: "Planification partielle",
        description: "Au moins un semestre n'a pas pu être créé.",
        position: "top-center",
      });
      refresh();
    }

    return !allSuccess;
  };

  const handleCreateValidationRule = async (data: ICreateValidationRule) => {
    const result = await createValidationRule(data);

    if (result.code === "success") {
      setValidationRuleOpen(false);
      showToast({
        variant: "success-solid",
        message: "Règle de calcul enregistrée",
        description: `Règle de calcul pour la filière ${curriculum?.curriculum_name} enregistrée avec succès.`,
        position: "top-center",
      });
      refresh();
    } else {
      showToast({
        variant: "error-solid",
        message: "Impossible de créer la règle de calcul",
        description: result.error ?? "Une erreur est survenue.",
        position: "top-center",
      });
    }

    return result.code !== "success";
  };

  const handlePrepareSequentialReport = async () => {
    if (!curriculum || !selectedAcademicYear) {
      showToast({ variant: "error-solid", message: "Paramètres manquants", description: "Curriculum ou année académique non définis.", position: "top-center" });
      setSeqReportOpen(false);
      return;
    }

    const currentSchedule = schedules.find((s) => s.academic_year_code === selectedAcademicYear);
    if (!currentSchedule) {
      showToast({ variant: "error-solid", message: "Horaire introuvable", description: "Aucun horaire associé à cette année académique.", position: "top-center" });
      setSeqReportOpen(false);
      return;
    }

    setSeqReportLoading(true);
    const result = await PrepareSequentialExamReport({
      academic_year_code: selectedAcademicYear,
      curriculum_code: curriculum.curriculum_code,
      schedule_code: currentSchedule.schedule_code,
      type: "PREPARE_SEQUENTIAL_MODULE",
    });
    setSeqReportLoading(false);

    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Rapport séquentiel prêt", description: `Le rapport pour ${curriculum.curriculum_name} est prêt.`, position: "top-center" });
      setSeqReportOpen(false);
    } else {
      showToast({ variant: "error-solid", message: "Échec de la préparation", description: result.error ?? "Une erreur est survenue.", position: "top-center" });
    }
  };

  const handlePrepareFinalReport = async () => {
    if (!curriculum || !selectedAcademicYear) {
      showToast({ variant: "error-solid", message: "Paramètres manquants", description: "Curriculum ou année académique non définis.", position: "top-center" });
      setFinalReportOpen(false);
      return;
    }

    setFinalReportLoading(true);
    const result = await PrepareFinalExamReport({
      academic_year_code: selectedAcademicYear,
      curriculum_code: curriculum.curriculum_code,
      type: "DOMAIN",
    });
    setFinalReportLoading(false);

    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Rapport final prêt", description: `Le rapport final pour ${curriculum.curriculum_name} est prêt.`, position: "top-center" });
      setFinalReportOpen(false);
    } else {
      showToast({ variant: "error-solid", message: "Échec de la préparation", description: result.error ?? "Une erreur est survenue.", position: "top-center" });
    }
  };

  // ── Loading / Error states ───────────────────────────────────────────────────

  if (curriculumLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (curriculumError || !curriculum) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Données non disponibles</h3>
            <p className="text-muted-foreground mb-4">
              {curriculumError ?? "Aucune donnée de curriculum disponible pour ce programme."}
            </p>
            <Button onClick={() => router.push("/dashboard/admin/programs")} variant="outline">
              Retour à la liste des programmes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Resolve validation rule dialog's academic year ───────────────────────────
  const selectedYear = academicYears.find((ay) => ay.academic_year_code === currentAcademicYearCode);

  return (
    <>
      <PageHeader
        title={curriculum.curriculum_name}
        backLabel="Maquettes"
        backUrl="/dashboard/admin/programs"
      >
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(curriculum.status_code)} variant="secondary">
            {curriculum.status_code}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setPlanScheduleOpen(true)}>
                <CalendarDays className="mr-2 h-4 w-4" />
                Planifier les séquences
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Power className="mr-2 h-4 w-4" />
                Désactiver
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setSeqReportOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Préparer le rapport d&apos;examen séquentiel
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFinalReportOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Préparer le rapport d&apos;examen final
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PageHeader>

      <main className="p-4 space-y-4">
        <CurriculumInfoSection curriculum={curriculum} />

        <AcademicSchedulesSection
          schedules={schedules}
          loading={schedulesLoading}
          error={schedulesError}
          onPlanClick={() => setPlanScheduleOpen(true)}
          onPlanRulesClick={(code) => {
            setCurrentAcademicYearCode(code);
            setValidationRuleOpen(true);
          }}
        />

        <EnrolledStudentsSection
          students={enrolledStudents}
          loading={studentsLoading}
          error={studentsError}
          selectedAcademicYear={selectedAcademicYear ?? ""}
          onExportClick={() => setExportOpen(true)}
        />
      </main>

      {/* Dialogs */}
      <DialogCreateAcademicYearSchedule
        open={planScheduleOpen}
        onSave={handlePlanSequences}
        onOpenChange={setPlanScheduleOpen}
        curriculumCode={curriculumCode}
      />

      {selectedYear && (
        <DialogCreateValidationRule
          open={validationRuleOpen}
          onOpenChange={setValidationRuleOpen}
          onSave={handleCreateValidationRule}
          academicYear={{
            code: selectedYear.academic_year_code,
            name: `${selectedYear.start_date} / ${selectedYear.end_date}`,
          }}
          curriculum={{
            name: curriculum.curriculum_name,
            code: curriculum.curriculum_code,
          }}
        />
      )}

      <ConfirmActionDialog
        open={seqReportOpen}
        onOpenChange={setSeqReportOpen}
        onConfirm={handlePrepareSequentialReport}
        title="Rapport d'examen séquentiel"
        description={`Lancer la préparation du rapport séquentiel pour la filière ${curriculum.curriculum_name} ?`}
        confirmLabel="Lancer la génération"
        cancelLabel="Annuler"
        variant="info"
        loading={seqReportLoading}
        loadingText="Génération en cours..."
      />

      <ConfirmActionDialog
        open={finalReportOpen}
        onOpenChange={setFinalReportOpen}
        onConfirm={handlePrepareFinalReport}
        title="Rapport d'examen final"
        description={`Lancer la préparation du rapport final pour la filière ${curriculum.curriculum_name} ? Cela inclut tous les modules.`}
        confirmLabel="Lancer la génération"
        cancelLabel="Annuler"
        variant="warning"
        loading={finalReportLoading}
        loadingText="Génération en cours..."
      />

      <DialogExportByCurriculum
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        curriculumCode={curriculum.curriculum_code}
        curriculumName={curriculum.curriculum_name}
      />
    </>
  );
}
