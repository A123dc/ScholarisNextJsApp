"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Users } from 'lucide-react';
import JobOffersTab from './JobOffersTab';
import ApplicationTab from './ApplicationTab';
import { useJobOffersList } from '@/hooks/recrutement/useRrutementData';
import { useCandidateListData } from '@/hooks/recrutement/useCandidateData';

interface RecruitmentTabsProps {
  totalOffers: number;
  totalApplications: number;
}

export const RecruitmentTabs: React.FC<RecruitmentTabsProps> = ({
  totalOffers,
  totalApplications,
}) => {
  // Fetch des données au niveau du parent pour éviter les refetch lors du changement d'onglet
  const {
    jobs,
    loading: jobsLoading,
    error: jobsError,
    refresh: refreshJobs,
    refreshSilent: refreshJobsSilent,
  } = useJobOffersList();

  const {
    candidates,
    loading: candidatesLoading,
    error: candidatesError,
    refresh: refreshCandidates,
  } = useCandidateListData();

  console.log('candidates', candidates);

  return (
    <div>
      <Tabs defaultValue="offers" className="gap-0">
        <TabsList className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 shadow-sm h-auto w-full my-0 overflow-x-auto">
          <TabsTrigger
            value="offers"
            className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
          >
            <Briefcase className="w-5 h-5" />
            Offres d&lsquo;emploi
            <Badge
              variant="secondary"
              className="ml-2 bg-gray-100 data-[state=active]:bg-white"
            >
              {totalOffers}
            </Badge>
          </TabsTrigger>
          <TabsTrigger
            value="applications"
            className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
          >
            <Users className="w-5 h-5" />
            Candidatures
            <Badge
              variant="secondary"
              className="ml-2 bg-gray-100 data-[state=active]:bg-white"
            >
              {totalApplications}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="offers" className="mt-4">
          <JobOffersTab
            jobs={jobs}
            loading={jobsLoading}
            error={jobsError}
            refresh={refreshJobs}
            refreshSilent={refreshJobsSilent}
          />
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <ApplicationTab
            candidates={candidates}
            loading={candidatesLoading}
            error={candidatesError}
            refresh={refreshCandidates}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

