"use client";

import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PageHeader from '@/layout/PageHeader';
import { RecruitmentStats } from '@/components/features/recrutement/RecruitmentStats';
import { RecruitmentTabs } from '@/components/features/recrutement/RecruitmentTabs';
import { useRecruitmentStats } from '@/hooks/recrutement/useRecruitmentStats';

const RecruitmentPage: React.FC = () => {
  const { stats } = useRecruitmentStats();

  return (
    <>
      <PageHeader
        title="Gestion du Recrutement"
        description="Pilotez vos offres et candidatures avec intelligence"
      >
        <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
          <Button variant="outline" className="gap-2 hover:bg-white" size="sm">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exporter</span>
          </Button>
        </div>
      </PageHeader>

      <div className="space-y-4 p-4">
        <RecruitmentStats />

        <RecruitmentTabs
          totalOffers={stats.totalOffers}
          totalApplications={stats.totalApplications}
        />

      </div>
    </>
  );
};

export default RecruitmentPage;





