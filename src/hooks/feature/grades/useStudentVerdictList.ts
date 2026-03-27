"use client";

import { useCallback, useEffect, useState } from "react";
import { getDeliberationDashboardData } from "@/actions/studentAction";
import type {
  IGetAcademicPublishResponse,
  IPublishResultHeader,
  IStudentEnrollmentItem,
} from "@/types/staffType";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

interface Params {
  curriculumCode: string;
}

interface UseStudentVerdictListResult {
  publishResult: IPublishResultHeader | null;
  items: IStudentEnrollmentItem[];
  loading: boolean;
  error: string | null;
  academicYearCode: string | undefined;
  refresh: () => void;
}

export function useStudentVerdictList({ curriculumCode }: Params): UseStudentVerdictListResult {
  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();

  const [publishResult, setPublishResult] = useState<IPublishResultHeader | null>(null);
  const [items, setItems] = useState<IStudentEnrollmentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const academicYearCode =
    selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined;

  const load = useCallback(async () => {
    if (!academicYearCode || !curriculumCode) {
      setPublishResult(null);
      setItems([]);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await getDeliberationDashboardData({
      curriculum_code: curriculumCode,
      academic_year_code: academicYearCode,
    });

    if (result.code === "success") {
      const body = result.data.body as IGetAcademicPublishResponse;
      console.log('-->body', body);
      setPublishResult(body.publishResult ?? null);
      setItems(body.items ?? []);
    } else {
      setError(result.error ?? "Impossible de charger les données de délibération.");
      setPublishResult(null);
      setItems([]);
    }

    setLoading(false);
  }, [academicYearCode, curriculumCode]);

  useEffect(() => {
    load();
  }, [load]);

  return { publishResult, items, loading, error, academicYearCode, refresh: load };
}
