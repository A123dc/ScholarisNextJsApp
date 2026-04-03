import { useMemo } from 'react';
import { useJobOffersList } from './useRrutementData';
import { useCandidateListData } from './useCandidateData';

export interface RecruitmentStats {
  totalOffers: number;
  publishedOffers: number;
  totalApplications: number;
  newApplications: number;
}

export const useRecruitmentStats = (): {
  stats: RecruitmentStats;
  loading: boolean;
  error: string | null;
} => {
  const { jobs, loading: jobsLoading, error: jobsError } = useJobOffersList();
  const { candidates, loading: candidatesLoading, error: candidatesError } = useCandidateListData();

  const stats = useMemo(() => {
    const totalOffers = jobs.length;
    const publishedOffers = jobs.filter((job) => job.offer_status === 'ACTIVE').length;
    const totalApplications = candidates.length;
    
    // Calculer les nouvelles candidatures (soumis dans les 7 derniers jours)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const newApplications = candidates.filter((candidate) => {
      const submittedDate = new Date(candidate.submitted_at);
      return submittedDate >= sevenDaysAgo;
    }).length;

    return {
      totalOffers,
      publishedOffers,
      totalApplications,
      newApplications,
    };
  }, [jobs, candidates]);

  const loading = jobsLoading || candidatesLoading;
  const error = jobsError || candidatesError;

  return {
    stats,
    loading,
    error,
  };
};

