"use client";

import React, { useState } from "react";
import { BookOpen, Plus, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ContentLayout from "@/layout/ContentLayout";
import type { IGetInternshipType } from "@/types/internshipAreaType";
import { DialogCreateInternshipType } from "./modal/DialogCreateInternshipType";
import { DialogUpdateInternshipType } from "./modal/DialogUpdateInternshipType";
import { DialogDeleteInternshipType } from "./modal/DialogDeleteInternshipType";
import Badge from "@/components/custom-ui/Badge";

interface InternshipTypeTabProps {
  types: IGetInternshipType[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function InternshipTypeTab({
  types,
  isLoading,
  onRefresh,
}: InternshipTypeTabProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editType, setEditType] = useState<IGetInternshipType | null>(null);
  const [deleteType, setDeleteType] = useState<IGetInternshipType | null>(null);

  const columns: TableColumn<IGetInternshipType>[] = [
    {
      key: "internship_type_code",
      label: "Code",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
            {value}
          </span>
        </div>
      ),
    },
    {
      key: "title",
      label: "Intitulé",
      priority: "high",
      render: (value) => (
        <span className="font-medium text-sm text-gray-900 dark:text-gray-100">
          {value}
        </span>
      ),
    },
    {
      key: "is_active",
      label: "Statut",
      priority: "medium",
      render: (value) => {
        // This check handles 1 (number), "1" (string), and true (boolean)
        const isActive = value === 1 || value === "1" || value === true;

        return (
          <Badge
            variant={isActive ? "success" : "warning"}
            label={isActive ? "Actif" : "Inactif"}
            size="sm"
          />
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setEditType(row)}>
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteType(row)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <>
      <ContentLayout
        title="Types de Stages Configurés"
        description={
          <span>
            {types.length} type(s) de stage disponible(s) pour
            l&apos;affectation
          </span>
        }
        actions={
          <Button onClick={() => setCreateOpen(true)} variant="info">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau type
          </Button>
        }
        contentClassName="px-0 md:px-0"
      >
        <div className="p-4 md:p-6">
          <ResponsiveTable
            columns={columns}
            data={types}
            searchKey={["internship_type_code", "title"]}
            paginate={10}
            locale="fr"
            keyField="internship_type_code"
            isLoading={isLoading}
          />
        </div>
      </ContentLayout>

      <DialogCreateInternshipType
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={onRefresh}
      />

      <DialogUpdateInternshipType
        open={!!editType}
        onOpenChange={(open) => {
          if (!open) setEditType(null);
        }}
        type={editType}
        onSuccess={onRefresh}
      />

      <DialogDeleteInternshipType
        open={!!deleteType}
        onOpenChange={(open) => {
          if (!open) setDeleteType(null);
        }}
        type={deleteType}
        onSuccess={onRefresh}
      />
    </>
  );
}
