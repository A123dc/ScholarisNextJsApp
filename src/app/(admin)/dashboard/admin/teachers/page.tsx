'use client'

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsContents, TabsList, TabsTrigger } from '@/components/animate-ui/components/animate/tabs'
import {
  Download,
  Upload,
  Plus,
  UserCheck,
} from "lucide-react";

import TeacherTab from "@/components/features/teachers/TeacherTab";
import ApplicantTab from "@/components/features/teachers/ApplicationsTab";
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";
import { useInvalidateTeachers } from "@/hooks/feature/teachers/useTeacherDataQuery";
import { PageSuspense} from "@/components/common/PageSuspense";
import PageHeader from "@/layout/PageHeader";
import { TeacherTabSkeleton } from "@/components/features/teachers/skeleton/TeacherTabSkeleton";

// Composant qui utilise le hook TanStack Query
function TeachersContent({
  isExportModalOpen,
  setIsExportModalOpen,
  isImportModalOpen,
  setIsImportModalOpen,
  isCreateTeacherOpen,
  setIsCreateTeacherOpen,
}: {
  isExportModalOpen: boolean;
  setIsExportModalOpen: (open: boolean) => void;
  isImportModalOpen: boolean;
  setIsImportModalOpen: (open: boolean) => void;
  isCreateTeacherOpen: boolean;
  setIsCreateTeacherOpen: (open: boolean) => void;
}) {
  // Pagination (pattern "students")
  const [teachersPage, setTeachersPage] = useState(1);
  const [teachersPageSize, setTeachersPageSize] = useState(20);
  const [teachersKeyword, setTeachersKeyword] = useState("");

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useTeacherDataQuery({
    page: teachersPage,
    pageSize: teachersPageSize,
    keyword: teachersKeyword,
  });

  const teachers = data?.teachers ?? [];
  const totalItems = data?.totalItems ?? 0;
  const invalidateTeachers = useInvalidateTeachers();
  
  // Pour les applications, on garde un tableau vide pour l'instant
  // TODO: Créer un hook useTeacherApplicationsQuery si nécessaire
  const applications: never[] = [];

  const handleRefresh = () => {
    invalidateTeachers();
    refetch();
  };

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">Erreur: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full p-2 md:p-4 -mt-2">
      <Tabs defaultValue="enseignants" className="space-y-4 min-w-0 w-full">
        <TabsList className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 shadow-sm h-auto w-full max-w-full mt-2 mb-2 min-w-0 overflow-x-auto">
          <TabsTrigger value="enseignants"
            className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
          >
            Enseignants ({teachers.length})
          </TabsTrigger>
          <TabsTrigger value="candidatures"
            className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
          >
            Candidatures ({applications.length})
          </TabsTrigger>
        </TabsList>
        <TabsContents>
          <TabsContent value="enseignants" className="space-y-4">
            <TeacherTab 
              teachers={teachers}
              totalItems={totalItems}
              currentPage={teachersPage}
              pageSize={teachersPageSize}
              onPageChange={setTeachersPage}
              onPageSizeChange={(size) => {
                setTeachersPageSize(size)
                setTeachersPage(1)
              }}
              onSearchChange={(kw) => {
                setTeachersKeyword(kw)
                setTeachersPage(1)
              }}
              setIsCreateTeacherOpen={setIsCreateTeacherOpen}
              isCreateTeacherOpen={isCreateTeacherOpen}
              isExportModalOpen={isExportModalOpen}
              setIExportModalOpen={setIsExportModalOpen}
              isImportModalOpen={isImportModalOpen}
              setIsImportModalOpen={setIsImportModalOpen}
              isDataLoading={isLoading}
              refresh={handleRefresh}
            />
          </TabsContent>

          <TabsContent value="candidatures" className="space-y-4">
            <ApplicantTab
              applicants={applications}
              isDataLoading={isLoading}
            />
          </TabsContent>
        </TabsContents>
      </Tabs>
    </div>
  );
}

export default function TeachersPage() {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCreateTeacherOpen, setIsCreateTeacherOpen] = useState(false);


  
  return (
    <div className="min-w-0 overflow-x-hidden w-full">
      <PageHeader
        title="Gestion des Enseignants"
        description="Gestion du personnel enseignant et des candidatures"
        Icon={UserCheck}
      >
        <div className="flex flex-col md:flex-row md:space-x-2 space-y-2 md:space-y-0 w-full md:w-auto">
          <Button className="w-full md:w-auto" variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <Button className="w-full md:w-auto" variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Importer
          </Button>
          <Button className="w-full md:w-auto" onClick={() => setIsCreateTeacherOpen(true)} variant={"info"}>
            <Plus className="h-4 w-4 mr-2" />
            Nouvel enseignant
          </Button>
        </div>
      </PageHeader>

      <PageSuspense fallback={<TeacherTabSkeleton />}>
        <TeachersContent
          isExportModalOpen={isExportModalOpen}
          setIsExportModalOpen={setIsExportModalOpen}
          isImportModalOpen={isImportModalOpen}
          setIsImportModalOpen={setIsImportModalOpen}
          isCreateTeacherOpen={isCreateTeacherOpen}
          setIsCreateTeacherOpen={setIsCreateTeacherOpen}
        />
      </PageSuspense>
    </div>
  );
}
