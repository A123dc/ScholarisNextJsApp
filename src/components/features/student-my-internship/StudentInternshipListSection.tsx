"use client";

import React, { useState } from "react";
import { Download, Eye, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import Badge, { BadgeVariant } from "@/components/custom-ui/Badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";
import { useRouter } from "next/navigation";
import { InternshipStatusCode, InternshipStatusCodeType, InternshipTypeOptions } from "@/constant";
import { StudentInternshipItem } from "@/types/plannificationInternshipAreasTypes";
import DialogAllStudentInternshipModalViewer from "./modal/DialogAllStudentInternshipModalViewer";
import { IGetStudentDetail } from "@/types/userType";
import { translateInternshipStatus } from "@/lib/utils";

interface StudentInternshipListSectionProps {
  internships: StudentInternshipItem[];
  isLoading: boolean;
  studentDetail: IGetStudentDetail;
}

export default function StudentInternshipListSection({
  internships,
  isLoading,
  studentDetail,
}: StudentInternshipListSectionProps) {
  const router = useRouter();
  const [selectedStudent, setSelectedStudent] = useState<IGetStudentDetail | null>(null);
  const [isOpenModal, setIsOpenModal] = useState(false);

  const statusVariants: Record<string, "success" | "warning" | "info" | "neutral"> = {
    [InternshipStatusCode.PLANNED]: "warning",           // Blue
    [InternshipStatusCode.FEBACK_GENERATED]: "neutral", // Orange/Yellow
    [InternshipStatusCode.DONE]: "success",            // Green
  };

  const columns: TableColumn<StudentInternshipItem>[] = [
    {
      key: "internship.title",
      label: "Stage & UE",
      priority: "medium",
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="leading-relaxed font-medium mb-1">
            {row.internship.title}
          </span>

          <span className="truncate text-sm">
            {row.ue?.course_unit_name || "UE non définie"}
          </span>
        </div>
      ),
    },
    {
      key: "curriculum.curriculum_name",
      label: "Formation",
      priority: "medium",
      render: (_, row) => (
        <div className="hidden md:flex flex-col gap-1">
          <div className="leading-tight">
            {row.curriculum?.curriculum_name || "N/A"}
          </div>
          <div className="flex items-center gap-1.5">
            <Badge
              size="sm"
              variant="purple"
              label={InternshipTypeOptions.find(opt => opt.value === row.internship.internship_type_code)?.label || row.internship.internship_type_code}
            />
          </div>
        </div>
      ),
    },
    {
      key: "dates",
      label: "Période",
      priority: "medium",
      render: (_, row) => (
        <div className="whitespace-nowrap">
          <div className="flex items-center gap-1">
            <span className=" text-slate-600 text-sm">Du</span>
            {new Date(row.internship.start_date).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <span className=" text-slate-600 text-sm">Au</span>
            {new Date(row.internship.end_date).toLocaleDateString()}
          </div>
        </div>
      ),
    },
    // {
    //   key: "internship.is_mandatory",
    //   label: "Statut",
    //   priority: "low",
    //   render: (_, row) => (
    //     row ?
    //       <Badge
    //         size="xs"
    //         label={translateInternshipStatus(row.internship.status_code)}
    //         value={row.internship.status_code}
    //         variant={statusVariants[row.internship.status_code]}
    //       /> :
    //       <div>NA</div>
    //   )
    // },
    {
      key: "internship.status_code",
      label: "Statut",
      priority: "low",
      render: (_, row) => (
        row?.internship ? (
          <Badge
            size="xs"
            label={translateInternshipStatus(row.internship.status_code)}
            value={row.internship.status_code}
            variant={statusVariants[row.internship.status_code] || "neutral"}
          />
        ) : (
          <div className="text-slate-400 italic text-xs">N/A</div>
        )
      )
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Options</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => router.push(`/dashboard/student/internship/${row.internship.internship_code}`)}
            >
              <Eye className="mr-2 h-4 w-4" /> Détails
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="p-2">
      <ContentLayout
        title="Historique des Stages"
        description="Consultez la liste de vos stages, formations et unités d'enseignement"
        actions={
          <Button
            onClick={() => {
              setSelectedStudent(studentDetail); // Set the data first!
              setIsOpenModal(true);              // Then open the modal
            }}
            variant="outline"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        }
      >
        <ResponsiveTable<StudentInternshipItem>
          columns={columns}
          data={internships || []}
          searchKey={[
            "internship.title",
            "curriculum.curriculum_name",
            "ue.course_unit_name"
          ]}
          isLoading={isLoading}
          paginate={10}
          locale="fr"
          filters={[
            {
              key: "internship.is_mandatory",
              label: "Statut",
              values: [
                { label: "En cours", value: "1" },
                { label: "Passés", value: "0" },
              ],
            },
          ]}
        />
      </ContentLayout>
      {selectedStudent && (
        <DialogAllStudentInternshipModalViewer
          isOpen={isOpenModal}
          onClose={() => {
            setIsOpenModal(false);
            setSelectedStudent(null);
          }}
          data={selectedStudent}
        />
      )}
    </div >
  );
}