"use client";

import React, { useRef, useState, useMemo } from "react";
import { Award, BookOpen, Save, Send } from "lucide-react";
import { useFactorizedProgramStore } from "@/store/programStore";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import {
  StudentsVerdictTable,
  type StudentsVerdictTableRef,
} from "@/components/features/grade-management/StudentsVerdictTable";
import {
  useStudentVerdictList,
  useInvalidateDeliberation,
} from "@/hooks/feature/grades/useStudentVerdictList";
import { publishFinalResults } from "@/actions/gradesAction";
import { showToast } from "@/components/ui/showToast";
import type { IAcademicCurriculumVerdicts, IVerdict } from "@/types/gradeTypes";
import type { PV_STATUS, VERDICT_CODE } from "@/constant";
import { formatDateToText, getStatusColor, translatePVStatus } from "@/lib/utils";

const Page = () => {
  const { factorizedPrograms } = useFactorizedProgramStore();
  const curriculumList = useMemo(
    () => factorizedPrograms.flatMap((fp) => fp.curriculums),
    [factorizedPrograms],
  );

  const [selectedCurriculum, setSelectedCurriculum] = useState("");
  const [hasVerdictChanges, setHasVerdictChanges] = useState(false);
  const [allVerdictsAssigned, setAllVerdictsAssigned] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const tableRef = useRef<StudentsVerdictTableRef | null>(null);

  const { publishResult, items, loading, error, academicYearCode } = useStudentVerdictList({
    curriculumCode: selectedCurriculum,
  });

  const invalidateDeliberation = useInvalidateDeliberation();

  const handleCurriculumChange = (value: string) => {
    setSelectedCurriculum(value);
    setHasVerdictChanges(false);
  };

  const handleSaveVerdicts = async () => {
    const pending = tableRef.current?.getPendingChanges() ?? [];

    if (!academicYearCode || !selectedCurriculum || pending.length === 0) {
      return;
    }

    setIsSaving(true);

    const verdicts: IVerdict[] = pending.map((c) => ({
      enrollment_code: c.enrollment_code,
      verdict_code: c.verdict_code as VERDICT_CODE,
    }));

    const payload: IAcademicCurriculumVerdicts = {
      academic_year_code: academicYearCode,
      curriculum_code: selectedCurriculum,
      status: "SUBMITTED",
      verdicts,
    };

    const result = await publishFinalResults(payload);

    if (result.code === "success") {
      invalidateDeliberation(selectedCurriculum, academicYearCode);
      showToast({
        variant: "success-solid",
        message: "Verdicts enregistrés",
        description: "Les verdicts ont été enregistrés avec succès.",
        position: "top-center",
      });
    } else {
      showToast({
        variant: "error-solid",
        message: "Échec de l'enregistrement",
        description: result.error ?? "Une erreur est survenue.",
        position: "top-center",
      });
    }

    setIsSaving(false);
  };

  const handlePublishVerdicts = async () => {
    if (!academicYearCode || !selectedCurriculum) {
      setConfirmPublishOpen(false);
      return;
    }

    setIsSaving(true);

    const allVerdicts = tableRef.current?.getAllVerdicts() ?? [];
    const verdicts: IVerdict[] = allVerdicts.map((c) => ({
      enrollment_code: c.enrollment_code,
      verdict_code: c.verdict_code as VERDICT_CODE,
    }));

    const payload: IAcademicCurriculumVerdicts = {
      academic_year_code: academicYearCode,
      curriculum_code: selectedCurriculum,
      verdicts,
      status: "PUBLISHED",
    };

    const result = await publishFinalResults(payload);

    if (result.code === "success") {
      invalidateDeliberation(selectedCurriculum, academicYearCode);
      showToast({
        variant: "success-solid",
        message: "Résultats publiés",
        description: "Les verdicts ont été publiés avec succès.",
        position: "top-center",
      });
      setConfirmPublishOpen(false);
    } else {
      showToast({
        variant: "error-solid",
        message: "Échec de la publication",
        description: result.error ?? "Une erreur est survenue.",
        position: "top-center",
      });
    }

    setIsSaving(false);
  };

  return (
    <>
      <PageHeader
        title="Procès-verbaux"
        description="Publier les verdicts finaux des étudiants"
        Icon={Award}
      >
        <span>
          <Button
            variant="info"
            disabled={
              !selectedCurriculum ||
              loading ||
              isSaving ||
              !allVerdictsAssigned ||
              publishResult?.status_code === "ENTRY_COMPLETE"
            }
            onClick={() => setConfirmPublishOpen(true)}
          >
            <Send className="size-4" />
            Publier
          </Button>
        </span>
        <span>
          <Button
            variant="info"
            disabled={
              !selectedCurriculum ||
              loading ||
              !hasVerdictChanges ||
              isSaving ||
              publishResult?.status_code === "ENTRY_COMPLETE"
            }
            onClick={handleSaveVerdicts}
          >
            <Save className="size-4" />
            Enregistrer
          </Button>
        </span>
      </PageHeader>

      <div className="px-2 mt-4 md:px-4 md:pb-4 md:pt-0 mx-auto space-y-4">
        <ContentLayout title="Curriculum">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2 md:px-0">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <BookOpen className="w-4 h-4 mr-2" />
                Curriculum
              </label>
              <Combobox
                options={curriculumList.map((c) => ({
                  value: c.curriculum_code,
                  label: c.curriculum_name,
                }))}
                value={selectedCurriculum}
                onChange={handleCurriculumChange}
                placeholder="Sélectionner un curriculum"
                disabled={curriculumList.length === 0}
              />
            </div>
          </div>
        </ContentLayout>

        {!selectedCurriculum && (
          <div className="flex flex-col items-center justify-center text-center py-16 px-4 rounded-xl border-2 border-dashed border-slate-200 bg-white dark:bg-gray-900 dark:border-gray-700">
            <div className="rounded-full bg-blue-50 dark:bg-blue-900/20 p-5 mb-4">
              <Award className="h-10 w-10 text-blue-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
              Module de publication des procès-verbaux
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
              Sélectionnez un curriculum ci-dessus pour commencer la délibération et gérer les verdicts des étudiants.
            </p>
          </div>
        )}

        {selectedCurriculum && publishResult && (
          <ContentLayout title="Résultat de délibération">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm px-2 md:px-0">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Statut</p>
                <Badge className={getStatusColor(publishResult.status_code)} variant="secondary">
                  {translatePVStatus(publishResult.status_code as PV_STATUS)}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Année académique</p>
                <p className="font-medium">{publishResult.academic_year_code}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Créé le</p>
                <p className="font-medium">{formatDateToText(publishResult.created_at)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Publié le</p>
                <p className="font-medium">
                  {publishResult.published_at
                    ? formatDateToText(publishResult.published_at)
                    : "—"}
                </p>
              </div>
            </div>
          </ContentLayout>
        )}

        {selectedCurriculum && (
          <StudentsVerdictTable
            key={selectedCurriculum}
            ref={tableRef}
            students={items}
            loading={loading}
            error={error}
            disabled={publishResult?.status_code === "ENTRY_COMPLETE"}
            onDirtyChange={setHasVerdictChanges}
            onAllAssignedChange={setAllVerdictsAssigned}
          />
        )}
      </div>

      <ConfirmActionDialog
        open={confirmPublishOpen}
        onOpenChange={setConfirmPublishOpen}
        onConfirm={handlePublishVerdicts}
        title="Confirmer la publication"
        description="Voulez-vous publier les verdicts des étudiants ? Cette action est définitive."
        variant="warning"
        confirmLabel="Confirmer"
        loading={isSaving}
        loadingText="Publication..."
      />
    </>
  );
};

export default Page;
