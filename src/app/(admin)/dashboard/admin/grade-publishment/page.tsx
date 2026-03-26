"use client";

import React, { useRef, useState } from "react";
import { Award, BookOpen, Save } from "lucide-react";
import { useFactorizedProgramStore } from "@/store/programStore";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  StudentsVerdictTable,
  type StudentsVerdictTableRef,
} from "@/components/features/grade-management/StudentsVerdictTable";
import { useStudentVerdictList } from "@/hooks/feature/grades/useStudentVerdictList";
import { publishFinalResults } from "@/actions/gradesAction";
import { showToast } from "@/components/ui/showToast";
import { useMemo } from "react";
import type { IAcademicCurriculumVerdicts, IVerdict } from "@/types/gradeTypes";
import type { VERDICT_CODE } from "@/constant";

const Page = () => {
  const { factorizedPrograms } = useFactorizedProgramStore();
  const curriculumList = useMemo(
    () => factorizedPrograms.flatMap((fp) => fp.curriculums),
    [factorizedPrograms],
  );

  const [selectedCurriculum, setSelectedCurriculum] = useState("");
  const [hasVerdictChanges, setHasVerdictChanges] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const tableRef = useRef<StudentsVerdictTableRef | null>(null);

  const {
    studentList,
    loading,
    error,
    academicYearCode,
    page,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
  } = useStudentVerdictList({ curriculumCode: selectedCurriculum });

  const handleCurriculumChange = (value: string) => {
    setSelectedCurriculum(value);
    setHasVerdictChanges(false);
  };

  const handleSaveVerdicts = async () => {
    const pending = tableRef.current?.getPendingChanges() ?? [];

    if (!academicYearCode || !selectedCurriculum || pending.length === 0) {
      setConfirmSaveOpen(false);
      return;
    }

    setIsSaving(true);

    const verdicts: IVerdict[] = pending.map((c) => ({
      enrollment_code: c.user_code,
      verdict_code: c.verdict_code as VERDICT_CODE,
    }));

    const payload: IAcademicCurriculumVerdicts = {
      academic_year_code: academicYearCode,
      curriculum_code: selectedCurriculum,
      verdicts,
    };

    const result = await publishFinalResults(payload);

    if (result.code === "success") {
      tableRef.current?.markSaved();
      showToast({
        variant: "success-solid",
        message: "Verdicts publiés",
        description: "Les verdicts ont été enregistrés avec succès.",
        position: "top-center",
      });
      setConfirmSaveOpen(false);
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
        description="Publier les verdicts finales des étudiants"
        Icon={Award}
      >
        <Button
          variant="info"
          disabled={!selectedCurriculum || loading || !hasVerdictChanges || isSaving}
          onClick={() => setConfirmSaveOpen(true)}
        >
          <Save className="size-4" />
          Publier
        </Button>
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

        {selectedCurriculum && (
          <StudentsVerdictTable
            key={selectedCurriculum}
            ref={tableRef}
            students={studentList?.results ?? []}
            loading={loading}
            error={error}
            totalItems={studentList?.search.total ?? 0}
            currentPage={page}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onSearchChange={handleSearchChange}
            onDirtyChange={setHasVerdictChanges}
          />
        )}
      </div>

      <AlertDialog open={confirmSaveOpen} onOpenChange={setConfirmSaveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la publication</AlertDialogTitle>
            <AlertDialogDescription>
              Voulez-vous publier les verdicts des étudiants ? Cette action est définitive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSaving}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleSaveVerdicts} disabled={isSaving}>
              {isSaving ? "Publication..." : "Confirmer"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Page;
