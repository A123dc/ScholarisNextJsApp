"use client";

import React from 'react';
import { Briefcase, Send, Users, Sparkles } from 'lucide-react';
import StatCard from '@/components/cards/StatCard';
import { useRecruitmentStats } from '@/hooks/recrutement/useRecruitmentStats';

export const RecruitmentStats: React.FC = () => {
  const { stats, loading } = useRecruitmentStats();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <StatCard
        title="Total Offres"
        value={loading ? 0 : stats.totalOffers.toLocaleString()}
        variant="info"
        icon={Briefcase}
        compact
        isLoading={loading}
      />

      <StatCard
        title="Offres Actives"
        value={loading ? 0 : stats.publishedOffers.toLocaleString()}
        variant="success"
        icon={Send}
        compact
        isLoading={loading}
      />

      <StatCard
        title="Candidatures Totales"
        value={loading ? 0 : stats.totalApplications.toLocaleString()}
        variant="purple"
        icon={Users}
        compact
        isLoading={loading}
      />

      <StatCard
        title="Nouveaux Candidats"
        value={loading ? 0 : stats.newApplications.toLocaleString()}
        variant="info"
        icon={Sparkles}
        compact
        isLoading={loading}
      />
    </div>
  );
};

