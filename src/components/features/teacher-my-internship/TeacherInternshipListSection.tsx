"use client";

import React from "react";
import { Eye, MoreHorizontal } from "lucide-react";
import { useRouter } from "@bprogress/next/app";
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
import { ITeacherInternshipItem } from "@/types/plannificationInternshipAreasTypes";
import { InternshipStatusCode, InternshipStatusCodeType, InternshipTypeOptions } from "@/constant";
import { translateInternshipStatus } from "@/lib/utils";

interface TeacherInternshipListSectionProps {
  items: ITeacherInternshipItem[];
  isLoading: boolean;
}

export default function TeacherInternshipListSection({
  items,
  isLoading,
}: TeacherInternshipListSectionProps) {
  const router = useRouter();

  const statusVariants: Record<string, "success" | "warning" | "info" | "neutral"> = {
    [InternshipStatusCode.PLANNED]: "warning",           // Blue
    [InternshipStatusCode.FEBACK_GENERATED]: "neutral", // Orange/Yellow
    [InternshipStatusCode.DONE]: "success",            // Green
  };

  const columns: TableColumn<ITeacherInternshipItem>[] = [
    {
      key: "internship",
      label: "Stage & UE",
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="leading-relaxed font-medium text-slate-900 dark:text-white mb-0.5">
            Stage de {row.ue?.course_unit_name || "UE non définie"}
          </span>
          <span className="truncate text-sm text-slate-600 dark:text-slate-500">
            {row.internship.title}
          </span>
        </div>
      ),
      priority: "medium"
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
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions Enseignant</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => router.push(`/dashboard/teacher/internship/${row.internship.internship_code}`)}
              className="cursor-pointer"
            >
              <Eye className="mr-2 h-4 w-4" /> Detail
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      priority: "high"
    }
  ];

  return (
    <div>
      <ContentLayout
        title="Liste des encadrements"
        description="Aperçu de vos unités d'enseignement et stages actifs"
      >
        <ResponsiveTable
          columns={columns}
          data={items}
          searchKey={[
            "internship.title",
            "curriculum.curriculum_name",
            "ue.course_unit_name",
            "curriculum.program_code"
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
    </div>
  );
}