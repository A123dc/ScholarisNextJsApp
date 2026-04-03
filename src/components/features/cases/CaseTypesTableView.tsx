"use client";

import React, { useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import {
   MoreHorizontal, Edit,
  CheckCircle2, XCircle, Trash2, Calendar
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ICaseType, IUpdateCaseType } from "@/types/caseType";
import { showToast } from "@/components/ui/showToast";
import { deleteCaseType, updateCaseType } from "@/actions/casesAction";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogUpdateCaseTypeModal } from "./modal/DialogUpdateCaseTypeModal";

interface CaseTypesTableViewProps {
  data: ICaseType[];
  isLoading?: boolean;
  onRefresh: () => void;
}

export function CaseTypesTableView({
  data,
  isLoading = false,
  onRefresh,
}: CaseTypesTableViewProps) {

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCaseType, setSelectedCase] = useState<ICaseType | null>(null);

  const handleDeleteClick = (row: ICaseType) => {
    setSelectedCase(row);
    setIsDeleteModalOpen(true);
  };

  const handleEditClick = (row: ICaseType) => {
    setSelectedCase(row);
    setIsEditModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedCaseType) return;

    setIsDeleting(true);
    try {
      const result = await deleteCaseType(selectedCaseType.case_type_code);

      if (result.code === "success") {
        showToast({
          variant: 'success-solid',
          message: "Dossier supprimé",
          description: "Le dossier a été supprimé avec succès.",
          position: 'top-center'
        });
        setIsDeleteModalOpen(false);
        onRefresh(); // Refresh your table data
      } else {
        showToast({
          variant: 'error-solid',
          message: "Erreur",
          description: result.error || "Impossible de supprimer le dossier.",
          position: 'top-center'
        });
      }
    } catch (error) {
      console.log("Error", error);
      showToast({
        variant: 'error-solid',
        message: "Erreur",
        description: "Une erreur inattendue est survenue.",
        position: 'top-center'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveUpdate = async (formData: IUpdateCaseType) => {
    if (!selectedCaseType) return false;

    setIsUpdating(true);
    try {
      const result = await updateCaseType(selectedCaseType.case_type_code, formData);

      if (result.code === "success") {
        showToast({
          variant: 'success-solid',
          message: "Dossier mis à jour avec succès",
          description: "Dossier mis à jour avec succès",
          position: 'top-center'
        });
        onRefresh();
        return true;
      } else {
        showToast({
          variant: 'error-solid',
          message: "Erreur lors de l'envoi",
          description: result.error || "Erreur lors de la mise à jour",
          position: 'top-center'
        });
        return false;
      }
    } catch (error) {
      console.log("Error", error);
      showToast({
        variant: 'error-solid',
        message: "Erreur lors de l'envoi",
        description: "Une erreur inattendue est survenue",
        position: 'top-center'
      });
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const tableColumns: TableColumn<ICaseType>[] = [
    {
      key: "title",
      label: "Type de Cas",
      priority: "medium",
      render: (_, row: ICaseType) => (
        <div className="flex flex-col gap-0">
          <div className="font-medium flex items-center gap-1.5">
            {row.title}
          </div>
          <div className="text-xs flex items-center gap-1 text-slate-600">
            {row.case_type_code}
          </div>
        </div>
      ),
    },
    {
      key: "description",
      label: "Description",
      priority: "medium",
      render: (_, row: ICaseType) => (
        <div className="block items-start gap-1.5 max-w-[300px] truncate">
          <span>
            {row.description || "Aucune description"}
          </span>
        </div>
      ),
    },
    {
      key: "created_at",
      label: "Date de création",
      priority: "medium",
      render: (_, row: ICaseType) => (
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(row.created_at).toLocaleDateString('fr-FR')}
        </div>
      ),
    },
    {
      key: "is_active",
      label: "Statut",
      priority: "low",
      render: (_, row: ICaseType) => {
        const isActive = Number(row.is_active) === 1;
        return (
          <Badge
            size="sm"
            variant={isActive ? "success" : "danger"}
            label={isActive ? "Actif" : "Inactif"}
            icon={isActive ? CheckCircle2 : XCircle}
          />
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row: ICaseType) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => handleEditClick(row)}>
              <Edit className="mr-2 h-4 w-4" /> Modifier
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => handleDeleteClick(row)}
              className="text-red-600 focus:text-red-600 focus:bg-red-50"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <ResponsiveTable
        columns={tableColumns}
        data={data}
        searchKey={["title", "case_type_code", "description"]}
        paginate={10}
        isLoading={isLoading}
        locale="fr"
        keyField="case_type_code"
      />

      <DialogUpdateCaseTypeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSave={handleSaveUpdate}
        initialData={selectedCaseType}
        isUpdating={isUpdating}
      />

      <ConfirmActionDialog
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        onConfirm={handleConfirmDelete}
        variant="danger"
        title="Supprimer le dossier"
        description={`Êtes-vous sûr de vouloir supprimer le dossier de "${selectedCaseType?.title}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        loading={isDeleting}
        loadingText="Suppression..."
      />

    </>
  );
}