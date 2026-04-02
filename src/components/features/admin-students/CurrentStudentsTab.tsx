'use client';

import React, { Dispatch, SetStateAction, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Badge from '@/components/custom-ui/Badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Eye, Plus, Download, Upload, RefreshCw } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
import { ICreateStudent, IListStudent } from "@/types/staffType";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";
import ApplicationImportWizard, { FieldMapping } from "../students/ApplicationImportWizard";
import { Avatar } from "@/components/custom-ui/Avatar";
import { useFactorizedProgramStore } from "@/store/programStore";
import DialogExportStudentsByCurriculum from "./modals/exports/DialogStudentCurriculumViewerModal";
import Link from "next/link";
import { ACTUAL_STUDENT_STATUS } from "@/constant";
import DialogStudentDemographyViewerModal from "./modals/exports/DialogStudentDemographyViewerModal";
import DialogStudentDemographyByCurriculumViewerModal from "./modals/exports/DialogStudentDemographyByCurriculumViewerModal";
import DialogStudentExportSelectorModal from "./modals/exports/DialogStudentExportSelectorModal";



type CurrentStudentsProps = {
  setIsStudentDialogOpen: Dispatch<SetStateAction<boolean>>;
  setStudentToDelete: Dispatch<SetStateAction<string | null>>;
  setDeleteDialogOpen: Dispatch<SetStateAction<boolean>>;
  studentList: IListStudent[];
  setAction: Dispatch<SetStateAction<"CREATE" | "UPDATE">>;
  setFormData: Dispatch<React.SetStateAction<Partial<ICreateStudent>>>;
  loading: boolean;
  refresh: () => void;
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearchChange: (keyword: string) => void;
  onFilterChange?: (filters: Record<string, string>) => void;
};

const CurrentStudents = ({
  setFormData,
  setIsStudentDialogOpen,
  studentList,
  setAction,
  loading,
  refresh,
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onFilterChange,
}: CurrentStudentsProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const router = useRouter();
  const { factorizedPrograms } = useFactorizedProgramStore();
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalpen] = useState(false);
  const [isDemoByCurrModalOpen, setIsDemoByCurrModalpen] = useState(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const curriculumFilterOptions = useMemo(
    () =>
      factorizedPrograms.flatMap((fp) => fp.curriculums).map((c) => ({
        value: c.curriculum_code,
        label: c.curriculum_name,
      })),
    [factorizedPrograms]
  );

  const handleExportSelect = (type: "LIST" | "DEMO_CURRICULUM" | "DEMO_ACADEMIC") => {
    if (type === "LIST") setIsExportModalOpen(true);
    if (type === "DEMO_ACADEMIC") setIsDemoModalpen(true);
    if (type === "DEMO_CURRICULUM") setIsDemoByCurrModalpen(true);
  };
  const handleViewStudentDetails = (id: string) => router.push(`/dashboard/admin/students/annual-enrollment/${id}`);
  const mappingConfig: FieldMapping[] = [
    { key: 'curriculum_code', label: 'Curriculum', type: 'SHEET_NAME' as const, dataType: 'string', required: true },
    { key: 'last_name', label: 'Nom', type: 'COLUMN' as const, dataType: 'string', required: true },
    { key: 'first_name', label: 'Prénom', type: 'COLUMN' as const, dataType: 'string', required: true },
    { key: 'email', label: 'Email', type: 'COLUMN' as const, dataType: 'string', required: true },
    { key: 'phone_number', label: 'Contact', type: 'COLUMN' as const, dataType: 'string', required: false }
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSave = async (data: any) => {
    console.log('handleSave.data', data);
    return false;
  };
  const columns: TableColumn<IListStudent>[] = [
    {
      key: "first_name",
      label: "Étudiant",
      priority: 'medium',
      render: (_, data) => (
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <Avatar
              fallback={`${data.first_name} ${data.last_name}`}
              variant={"info"}
              className="hidden md:flex"
              size="sm"
            />
          </div>
          <div className="flex flex-col">
            <Link
              href={`/dashboard/admin/students/annual-enrollment/${data.user_code}`}
              className="font-semibold text-primary text-sm decoration-primary/50"
            >
              {data.first_name} {data.last_name}
            </Link>
            <div className="text-gray-500 text-xs">{data.student_number}</div>
          </div>
        </div>
      ),
    },
    {
      key: "formation",
      label: "Formation",
      priority: 'medium', render: (_, row) => (
        <div>
          <div className="font-medium text-sm capitalize">{row.cirriculum.program_name}</div>
          <div className="text-xs text-muted-foreground">{row.cirriculum.study_level}</div>
        </div>
      ),
    },
    {
      key: "status_code",
      label: "Statut",
      priority: 'low', render: (_, row) => {
         const  status = ACTUAL_STUDENT_STATUS.find((s) =>s.code == row.status_code );

         return(
          <div>
            <Badge size="xs" value={row.status_code} label={status?.label ?? row.status_code} />
          </div>
         )
        },
    },
    {
      key: "actions",
      label: "Actions",
      priority: 'high', render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[200px]">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleViewStudentDetails(row.user_code)}><Eye className="mr-2 h-4 w-4" /> Voir dossier complet</DropdownMenuItem>
            <DropdownMenuItem onClick={
              () => {
                setAction("UPDATE");
                console.log('@@@handleUpdateStudent.row', row)
                setFormData({
                  password_plaintext: "", email: row.email, first_name: row.first_name,
                  last_name: row.last_name, gender: "MALE", phone_number: row.phone_number,
                  curriculum_code: row.cirriculum.curriculum_code,
                  student_number: row.student_number, education_level_code: "LICENCE",
                  user_code: row.user_code
                });
                setIsStudentDialogOpen(true);
              }}><Edit className="mr-2 h-4 w-4" /> Modifier
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <ContentLayout
        title={`Étudiants actuels`}
        description="Liste des étudiants actuellement inscrits"
        actions={
          <div className="flex flex-col sm:flex-row gap-2 space-x-2 w-full space-y-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => refresh && refresh()}
              disabled={loading || !refresh}
              className="w-full md:w-auto px-4"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Actualiser
            </Button>
            <Button
              onClick={() => {
                setAction("CREATE");
                setFormData({
                  password_plaintext: "",
                  email: "",
                  first_name: "",
                  last_name: "",
                  gender: "MALE",
                  phone_number: "",
                  curriculum_code: "",
                  student_number: "",
                  education_level_code: "LICENCE"
                });
                setIsStudentDialogOpen(true);
              }}
              variant="info"
              className="w-full md:w-auto"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvel étudiant
            </Button>
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setIsSelectorOpen(true)}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>
{/*             
            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setIsExportModalOpen(true)}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>

             <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setIsDemoModalpen(true)}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>

            <Button
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => setIsDemoByCurrModalpen(true)}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button> */}
            <Button variant="outline" className="w-full md:w-auto" onClick={() => setDialogOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Importer
            </Button>
          </div>
        }
      >

        <ResponsiveTable<IListStudent>
          columns={columns}
          data={studentList}
          isLoading={loading}
          selfPaginate={false}
          externalPagination={{
            totalItems,
            currentPage,
            pageSize,
            onPageChange,
            onPageSizeChange,
            onSearchChange,
            onFilterChange,
          }}
          filters={[
            {
              key: "cirriculum.curriculum_code",
              label: "Curriculum",
              values: curriculumFilterOptions,
            },
          ]}
        />
      </ContentLayout>
      <ApplicationImportWizard
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Import de demande d'inscription depuis Excel"
        onSave={handleSave}
        mapping={mappingConfig}
      />

      <DialogStudentExportSelectorModal
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
        onSelect={handleExportSelect}
      />

      <DialogExportStudentsByCurriculum
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        curriculumOptions={curriculumFilterOptions}
      />

       <DialogStudentDemographyViewerModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalpen(false)}
      />

      <DialogStudentDemographyByCurriculumViewerModal
        isOpen={isDemoByCurrModalOpen}
        onClose={() => setIsDemoByCurrModalpen(false)}
        curriculumOptions={curriculumFilterOptions}
      />
    </>
  );
};

export default CurrentStudents;






