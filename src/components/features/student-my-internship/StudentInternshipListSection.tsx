"use client";

import React from "react";
import { Eye, MapPin, MoreHorizontal } from "lucide-react";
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
import { useRouter } from "next/navigation";

interface StudentInternshipListSectionProps {
  internships: any[];
  isLoading: boolean;
  onViewDetails: (row: any) => void;
}

export default function StudentInternshipListSection({
  internships,
  isLoading,
  onViewDetails,
}: StudentInternshipListSectionProps) {
    const router = useRouter();
    
  const columns: TableColumn<any>[] = [
    {
      key: "title",
      label: "Stage",
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.internship.title}</span>
          {/* <span className="text-xs text-slate-500">{row.internship.internship_code}</span> */}
        </div>
      ),
      priority: "medium"
    },
    {
      key: "dates",
      label: "Période",
      render: (_, row) => (
        <div className="text-sm">
          <div className="text-slate-600 text-sm uppercase">du {new Date(row.internship.start_date).toLocaleDateString("fr-FR")}</div>
          <div className="text-slate-600 text-sm uppercase">au {new Date(row.internship.end_date).toLocaleDateString("fr-FR")}</div>
        </div>
      ),
      priority: "medium"
    },
    {
      key: "is_mandatory",
      label: "Type",
      render: (_, row) => (
        <Badge
          size="sm"
          variant={row.internship.is_mandatory === 1 ? "danger" : "neutral"}
          label={row.internship.is_mandatory === 1 ? "Obligatoire" : "Optionnel"}
        />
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
            <DropdownMenuLabel>Options</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/student/internship/${row.internship.internship_code}`)}>
              <Eye className="mr-2 h-4 w-4" /> Détails
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      priority: "high"
    }
  ];

  return (
     <div className="p-2 md:p-4 lg:p-6">
        <ContentLayout
        title={"Historique des Stages"}
        description="Consultez la liste de vos stages et vos affectations"
      >
      <ResponsiveTable
        columns={columns}
        data={internships || []}
        searchKey={["internship.title", "internship.internship_code"]}
        isLoading={isLoading}
        paginate={10}
        locale="fr"
      />
      </ContentLayout>
    </div>
  );
}