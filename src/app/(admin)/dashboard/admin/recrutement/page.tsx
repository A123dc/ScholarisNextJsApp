"use client";

import React, { useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Users, Briefcase, CheckCircle2, XCircle, Send, FileText, Sparkles, Clock } from 'lucide-react';
import OffersJobTab from '@/components/features/recrutement/JobOffersTab';
import ApplicationJobTab from '@/components/features/recrutement/ApplicationTab';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';
import { useJobOffersList } from '@/hooks/recrutement/useRrutementData';
import { useCandidateListData } from '@/hooks/recrutement/useCandidateData';
import { application_statuses } from '@/constant';

export const applicationStatusConfig = {
  [application_statuses.SUBMITTED]: { label: 'Reçue', color: 'bg-blue-100 text-blue-800', icon: Clock },
  [application_statuses.IN_PROGRESS]: { label: 'En cours', color: 'bg-purple-100 text-purple-800', icon: Sparkles },
  [application_statuses.APPROVED]: { label: 'Approuvée', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  [application_statuses.REJECTED]: { label: 'Refusée', color: 'bg-red-100 text-red-800', icon: XCircle },
  [application_statuses.DRAFT]: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800', icon: FileText },
};

const RecruitmentPage: React.FC = () => {


// 1. Move the hook here so the parent has access to the data
  const { jobs, loading, error, refresh } = useJobOffersList(); 
   const { candidates } = useCandidateListData();
  
  // Use a real applications hook if you have one, or keep empty for now
  const emptyApplications: any[] = [];

  // 2. Calculate stats based on the REAL jobs data
  const stats = useMemo(() => {
    return {
      totalOffers: jobs.length,
      publishedOffers: jobs.filter(j => j.offer_status === 'ACTIVE').length, // match your status codes
      totalApplications: candidates.length, 
      newApplications: 0,
    };
  }, [jobs, candidates]); // Re-calculate when jobs update

  const init = async () => {
    
  }
  return (
    <>
      <PageHeader
        title='Gestion du Recrutement'
        description='Pilotez vos offres et candidatures avec intelligence'
      >
        <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
          <Button variant="outline" className="gap-2 hover:bg-white" size="sm">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exporter</span>
          </Button>
        </div>
      </PageHeader>

      {/* Stats Cards - Affichage séparé de chaque StatCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mt-6 p-2 md:p-4 xl:p-6">

        {/* Carte 1: Total Offres */}
        <StatCard
          key="totalOffers"
          title="Total Offres"
          // value={stats.totalOffers.toLocaleString()}
          value={0}
          variant="info"
          icon={Briefcase}
          compact
        />

        {/* Carte 2: Offres Active */}
        <StatCard
          key="publishedOffers"
          title="Offres Active"
          // value={stats.publishedOffers.toLocaleString()}
          value={0}
          variant="success"
          icon={Send}
          compact
        />

        {/* Carte 3: Candidatures Totales */}
        <StatCard
          key="totalApplications"
          title="Candidatures Totales"
          // value={stats.totalApplications.toLocaleString()}
          value={0}
          variant="purple"
          icon={Users}
          compact
        />

        {/* Carte 4: Nouveaux Candidats */}
        <StatCard
          key="newApplications"
          title="Nouveaux Candidats"
          value={stats.newApplications.toLocaleString()}
          variant="info"
          icon={Sparkles}
          compact
        />
      </div>


      <div className='p-2 md:p-4 xl:p-6'>

        <Tabs defaultValue="offers" className="space-y-6">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
            <TabsTrigger value="offers"
              className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              <Briefcase className="w-5 h-5" />Offres d'emploi 
               <Badge variant="secondary" className="ml-2 bg-gray-100 data-[state=active]:bg-white">{stats.totalOffers}</Badge>
            </TabsTrigger>
            <TabsTrigger value="applications"
              className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              <Users className="w-5 h-5" />Candidatures
              {/* Affichage de 0 car les données sont vides */}
              <Badge variant="secondary" className="ml-2 bg-gray-100 data-[state=active]:bg-white">{stats.totalApplications}</Badge>
            </TabsTrigger>
          </TabsList>

          {/* Contenu de l'onglet Offres */}
          <TabsContent value="offers" className="mt-4">
            <OffersJobTab/>
          </TabsContent>

          {/* Contenu de l'onglet Candidatures */}
          <TabsContent value="applications" className="mt-4">
            <ApplicationJobTab
              applicationStatusConfig={applicationStatusConfig}
            />
          </TabsContent>

        </Tabs>
      </div>
    </>
  );
};

export default RecruitmentPage;





