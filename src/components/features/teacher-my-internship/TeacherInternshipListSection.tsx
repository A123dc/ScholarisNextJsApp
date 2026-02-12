"use client";

import React from "react";
import { Eye, MoreHorizontal, Users, BookOpen, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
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

interface TeacherInternshipListSectionProps {
  items: ITeacherInternshipItem[]; // This matches the hook's output
  isLoading: boolean;
}

export default function TeacherInternshipListSection({
  items,
  isLoading,
}: TeacherInternshipListSectionProps) {
  const router = useRouter();

  const columns: TableColumn<ITeacherInternshipItem>[] = [
    {
      key: "internship",
      label: "Stage & Formation",
      render: (_, row) => (
        <div className="flex flex-col gap-1">
          <span className="font-bold text-slate-700 leading-tight">
            {row.internship.title}
          </span>
          <div className="flex items-center gap-2">
            <Badge 
                label={row.curriculum.program_code} 
                variant="neutral" 
                size="sm" 
            />
            <span className="text-xs text-slate-500 italic">
                {row.curriculum.study_level}
            </span>
          </div>
        </div>
      ),
      priority: "high"
    },
    {
      key: "ue",
      label: "Unité d'Enseignement",
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-600 flex items-center gap-1">
            <BookOpen className="h-3 w-3" /> {row.ue.course_unit_name}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">
            {row.academic_year.label}
          </span>
        </div>
      ),
      priority: "medium"
    },
    {
      key: "dates",
      label: "Période",
      render: (_, row) => (
        <div className="text-xs flex flex-col gap-1">
          <div className="flex items-center gap-1 text-slate-600">
            <Calendar className="h-3 w-3" />
            <span>Du {new Date(row.internship.start_date).toLocaleDateString("fr-FR")}</span>
          </div>
          <div className="text-slate-400 pl-4">
            Au {new Date(row.internship.end_date).toLocaleDateString("fr-FR")}
          </div>
        </div>
      ),
      priority: "medium"
    },
    {
      key: "stats",
      label: "Affectations",
      render: (_, row) => (
        <div className="flex items-center gap-2">
           <div className="flex flex-col items-center justify-center bg-indigo-50 px-3 py-1 rounded-md border border-indigo-100">
              <span className="text-xs font-bold text-indigo-700">
                {row.stats.placements_count}
              </span>
              <Users className="h-3 w-3 text-indigo-400" />
           </div>
        </div>
      ),
      priority: "low"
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
              <Eye className="mr-2 h-4 w-4" /> Voir le suivi
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      priority: "high"
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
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
        />
      </ContentLayout>
    </div>
  );
}