/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getMyAbsencesList } from '@/actions/studentMyAbsencesAction';
import { Absence, AbsenceHistoryResponse } from '@/types/studentmyabsencesTypes';
import { useUserStore } from '@/store/useAuthStore';

export function useStudentAbsenceData() {
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  
  const studentNumber = useUserStore((state) => {
      const detailedNumber = state.user?.userDetailled?.data?.student?.student_number;
    return detailedNumber;
  });

  useEffect(() => {
    if (studentNumber) {
      console.log(" Student number found:", studentNumber);
    } else {
      console.warn(" Student number is still undefined in Store");
    }
  }, [studentNumber]);

  useEffect(() => {
    console.log("Student number:", studentNumber);
  }, [studentNumber]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('useStudentAbsenceData - Fetching absences...');

      const result = await getMyAbsencesList();
      console.log('API response:', result);

      if (
        result &&
        'code' in result &&
        result.code === 'success' &&
        Array.isArray((result as AbsenceHistoryResponse).body)
      ) {
        setAbsences((result as AbsenceHistoryResponse).body);
        setError(null);
      } else {
        console.error('API returned failure:', result);
        setAbsences([]);
        setError(
          (result && 'message' in result && result.message) ||
          (result && 'error' in result && result.error) ||
          'Erreur inconnue'
        );
      }
    } catch (err: any) {
      console.error('Fetch failed:', err);
      setAbsences([]);
      setError(err.message || 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    absences,
    loading,
    error,
    refetch: fetchData,
  };
}
