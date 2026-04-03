"use client";

import React, { useState } from "react";
import {
  FileText,
  Settings,
  BookOpen,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import { StatCard } from "@/components/cards/StatCard";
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
import type { IGetRequestType, IRequestType } from "@/types/requestType";
import Badge from "@/components/custom-ui/Badge";
import { showToast } from "@/components/ui/showToast";
import { DialogCreateRequestType } from "@/components/features/requests-configuration/modal/DialogCreateRequestType";
import { DialogUpdateRequestType } from "@/components/features/requests-configuration/modal/DialogUpdateRequestType";
import { DialogDeleteRequestType } from "@/components/features/requests-configuration/modal/DialogDeleteRequestType";
import {
  useRequestTypesQuery,
  useCreateRequestTypeMutation,
  useUpdateRequestTypeMutation,
  useDeleteRequestTypeMutation,
} from "@/hooks/feature/requests/useRequestTypeQuery";

export default function RequestConfigurationPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editType, setEditType] = useState<IGetRequestType | null>(null);
  const [deleteType, setDeleteType] = useState<IGetRequestType | null>(null);

  const { data: requestTypes = [], isPending, isFetching } = useRequestTypesQuery();
  const createMutation = useCreateRequestTypeMutation();
  const updateMutation = useUpdateRequestTypeMutation();
  const deleteMutation = useDeleteRequestTypeMutation();

  const isMutating = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;
  const isLoading = isPending || isFetching;

  const columns: TableColumn<IGetRequestType>[] = [
    {
      key: "type_code",
      label: "Code",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{value}</span>
        </div>
      ),
    },
    {
      key: "title",
      label: "Intitulé",
      priority: "high",
      render: (value) => (
        <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{value}</span>
      ),
    },
    {
      key: "is_active",
      label: "Statut",
      priority: "medium",
      render: (value) => (
        <Badge
          variant={value == 1 ? "success" : "warning"}
          label={value == 1 ? "Actif" : "Inactif"}
          size="sm"
        />
      ),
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
              <DropdownMenuItem onClick={() => setDeleteType(row)} className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const handleCreate = async (payload: IRequestType) => {
    try {
      await createMutation.mutateAsync(payload);
      showToast({
        variant: "success-solid",
        message: "Type créé",
        description: `${payload.title} a été créé avec succès`,
        position: "top-center",
      });
      setCreateOpen(false);
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de créer le type de demande",
        position: "top-center",
      });
    }
  };

  const handleUpdate = async (payload: IRequestType) => {
    if (!editType) return;
    try {
      await updateMutation.mutateAsync({ typeCode: editType.type_code, payload });
      showToast({
        variant: "success-solid",
        message: "Type modifié",
        description: `${payload.title} a été mis à jour avec succès`,
        position: "top-center",
      });
      setEditType(null);
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de modifier le type de demande",
        position: "top-center",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteType) return;
    try {
      await deleteMutation.mutateAsync(deleteType.type_code);
      showToast({
        variant: "success-solid",
        message: "Type supprimé",
        description: `${deleteType.title} a été supprimé`,
        position: "top-center",
      });
      setDeleteType(null);
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: error instanceof Error ? error.message : "Impossible de supprimer le type de demande",
        position: "top-center",
      });
    }
  };

  return (
    <div>
      <PageHeader
        title="Configuration des Types de Demandes"
        description="Configurez les types de demande disponibles pour les étudiants et le personnel."
        Icon={Settings}
      />
      <div className="space-y-4 p-4 md:p-6 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCard
            title="Types configurés"
            value={requestTypes.length}
            icon={FileText}
            isLoading={isPending}
            compact
          />
          <StatCard
            title="Types actifs"
            value={requestTypes.filter((item) => item.is_active == 1).length}
            icon={Settings}
            isLoading={isPending}
            compact
          />
        </div>

        <ContentLayout
          title="Types de Demandes Configurés"
          description={
            <span>{requestTypes.length} type(s) de demande disponible(s)</span>
          }
          actions={
            <Button onClick={() => setCreateOpen(true)} variant="info" disabled={isMutating}>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau type
            </Button>
          }
        >
          <ResponsiveTable
            columns={columns}
            data={requestTypes}
            searchKey={["type_code", "title"]}
            paginate={10}
            locale="fr"
            keyField="type_code"
            isLoading={isLoading}
          />
        </ContentLayout>
      </div>
      <DialogCreateRequestType
        open={createOpen}
        onOpenChange={setCreateOpen}
        isSubmitting={createMutation.isPending}
        onSubmit={handleCreate}
      />

      <DialogUpdateRequestType
        open={!!editType}
        onOpenChange={(open) => { if (!open) setEditType(null); }}
        type={editType}
        isSubmitting={updateMutation.isPending}
        onSubmit={handleUpdate}
      />

      <DialogDeleteRequestType
        open={!!deleteType}
        onOpenChange={(open) => { if (!open) setDeleteType(null); }}
        type={deleteType}
        isSubmitting={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
