'use client'

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Download,
  Upload,
  Plus,
  UserCheck,
  RotateCw,
} from "lucide-react";

import TeacherTab from "@/components/features/teachers/TeacherTab";
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";
import { useInvalidateTeachers } from "@/hooks/feature/teachers/useTeacherDataQuery";
import { PageSuspense} from "@/components/common/PageSuspense";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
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
    isFetching,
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
      <ContentLayout
      title="Personnel enseignant"
      description="Gestion du corps professoral"
        actions={
          <Button variant="outline" onClick={handleRefresh} disabled={isFetching}>
            <RotateCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Rafraichir
          </Button>
        }
      >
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
      </ContentLayout>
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
