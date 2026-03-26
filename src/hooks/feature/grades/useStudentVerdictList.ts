"use client";

import { useCallback, useEffect, useState } from "react";
import { getUserList } from "@/actions/programsAction";
import type { IGetStudentList } from "@/types/staffType";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

interface Params {
  curriculumCode: string;
}

export function useStudentVerdictList({ curriculumCode }: Params) {
  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();

  const [studentList, setStudentList] = useState<IGetStudentList | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [keyword, setKeyword] = useState("");

  const academicYearCode =
    selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined;

  const load = useCallback(async () => {
    if (!academicYearCode || !curriculumCode) {
      setStudentList(undefined);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await getUserList({
      limit: pageSize,
      offset: (page - 1) * pageSize,
      keyword: keyword || undefined,
      academic_year_code: academicYearCode,
      curriculum_code: curriculumCode,
    });

    if (result.code === "success") {
      setStudentList(result.data.body as IGetStudentList);
    } else {
      setError(result.error ?? "Impossible de charger la liste des étudiants.");
    }

    setLoading(false);
  }, [academicYearCode, curriculumCode, page, pageSize, keyword]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePageChange = (p: number) => setPage(p);

  const handlePageSizeChange = (s: number) => {
    setPageSize(s);
    setPage(1);
  };

  const handleSearchChange = (term: string) => {
    setKeyword(term);
    setPage(1);
  };

  return {
    studentList,
    loading,
    error,
    academicYearCode,
    page,
    pageSize,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    refresh: load,
  };
}
