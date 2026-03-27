"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getCurriculumDetail,
  listAcademicYearsSchedulesForCurriculumn,
} from "@/actions/programsAction";
import { getCurriculumnEnrollments } from "@/actions/studentAction";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import type { IAcademicSchedule, IGetCurriculumDetail } from "@/types/programTypes";
import type { IGetEnrolledStudent } from "@/types/userType";

interface UseCurriculumDetailDataResult {
  curriculum: IGetCurriculumDetail | null;
  curriculumLoading: boolean;
  curriculumError: string | null;

  schedules: IAcademicSchedule[];
  schedulesLoading: boolean;
  schedulesError: string | null;

  enrolledStudents: IGetEnrolledStudent[];
  studentsLoading: boolean;
  studentsError: string | null;

  refresh: () => void;
}

export function useCurriculumDetailData(curriculumCode: string): UseCurriculumDetailDataResult {
  const { selectedAcademicYear } = useAcademicYearStore();

  const [curriculum, setCurriculum] = useState<IGetCurriculumDetail | null>(null);
  const [curriculumLoading, setCurriculumLoading] = useState(true);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);

  const [schedules, setSchedules] = useState<IAcademicSchedule[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(true);
  const [schedulesError, setSchedulesError] = useState<string | null>(null);

  const [enrolledStudents, setEnrolledStudents] = useState<IGetEnrolledStudent[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState<string | null>(null);

  const fetchCurriculum = useCallback(async () => {
    setCurriculumLoading(true);
    setCurriculumError(null);
    const result = await getCurriculumDetail(curriculumCode);
    if (result.code === "success") {
      setCurriculum(result.data.body);
    } else {
      setCurriculumError(result.error ?? "Impossible de charger les détails du curriculum.");
    }
    setCurriculumLoading(false);
  }, [curriculumCode]);

  const fetchSchedules = useCallback(async () => {
    setSchedulesLoading(true);
    setSchedulesError(null);
    const result = await listAcademicYearsSchedulesForCurriculumn({
      curriculum_code: curriculumCode,
      academic_year_code: "",
    });
    if (result.code === "success") {
      setSchedules(result.data.body as IAcademicSchedule[]);
    } else {
      setSchedulesError(result.error ?? "Impossible de charger les horaires académiques.");
    }
    setSchedulesLoading(false);
  }, [curriculumCode]);

  const fetchStudents = useCallback(async () => {
    if (!selectedAcademicYear) {
      setEnrolledStudents([]);
      setStudentsLoading(false);
      return;
    }
    setStudentsLoading(true);
    setStudentsError(null);
    const result = await getCurriculumnEnrollments(curriculumCode, selectedAcademicYear);
    if (result.code === "success") {
      setEnrolledStudents(result.data.body);
    } else {
      setStudentsError(result.error ?? "Impossible de charger les étudiants inscrits.");
    }
    setStudentsLoading(false);
  }, [curriculumCode, selectedAcademicYear]);

  const refresh = useCallback(() => {
    fetchCurriculum();
    fetchSchedules();
    fetchStudents();
  }, [fetchCurriculum, fetchSchedules, fetchStudents]);

  useEffect(() => {
    fetchCurriculum();
  }, [fetchCurriculum]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return {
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
  };
}
