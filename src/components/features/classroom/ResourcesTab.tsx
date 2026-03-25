"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Edit, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICreateClassroom, IGetClassroom } from "@/types/classroomType";
import DialogUpdateClassroom from "./modal/DialogUpdateClassroom";
import { deleteClassroom, updateResource } from "@/actions/classroomAction";
import { showToast } from "@/components/ui/showToast";
import DialogDeleteGeneric from "@/components/modal/DialogDeleteGeneric";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import Badge from '@/components/custom-ui/Badge';
import { RESSOURCE_TYPES_LIST } from "@/constant";

interface ResourcesTabProps {
   data: IGetClassroom[];
  refresh: () => Promise<void>;
  isLoading: boolean;

  search?: string;
  filterType?: string;
  setSearch?: (val: string) => void;
  setFilterType?: (val: string) => void;
}

// Helper component to render the Actions dropdown menu
const ActionsDropdown = ({ classroom, onEdit, onDelete }: { classroom: IGetClassroom, onEdit: (cls: IGetClassroom) => void, onDelete: (cls: IGetClassroom) => void }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="h-8 w-8 p-0">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuLabel>Actions</DropdownMenuLabel>
      <DropdownMenuItem
        onClick={() => onEdit(classroom)}
      >
        <Edit className="mr-2 h-4 w-4" />
        Modifier
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className="text-red-600"
        onClick={() => onDelete(classroom)}
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Supprimer
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);


export default function ResourcesTab({ 
  data,
  refresh,
  isLoading,
}: ResourcesTabProps) {

  // Modals state
  const [isEditClassRoomDialogOpen, setIsEditClassRoomDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState<IGetClassroom | null>(null);

  // Open edit modal
  const handleUpdateResource = async (classroom: ICreateClassroom): Promise<boolean> => {
    if (!selectedClassroom) return false;

    const result = await updateResource(
      classroom,
      selectedClassroom.resource_code
    );
    console.log("Update classroom result:", result);

    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Salle mise à jour avec succès",
        description: `${classroom.resource_name} a été mise à jour.`,
        position: "top-center",
      });
      await refresh();
      return true;
    } else {
      showToast({
        variant: "error-solid",
        message: "Impossible de mettre à jour la salle",
        description:
          result.error ??
          "Une erreur est survenue, essayez encore ou contactez l'administrateur",
        position: "top-center",
      });
      return false;
    }
  };

  const handleDeleteClassroom = async () => {
    if (selectedClassroom) {
      const result = await deleteClassroom(selectedClassroom.resource_code);
      console.log("Delete classroom result:", result);

      if (result.code === "success") {
        setIsDeleteDialogOpen(false);
        showToast({
          variant: "success-solid",
          message: "Salle supprimée avec succès",
          description: `${selectedClassroom.resource_name} a été supprimée.`,
          position: "top-center",
        });
        await refresh();
      } else {
        showToast({
          variant: "error-solid",
          message: "Impossible de supprimer la salle",
          description:
            result.error ??
            "Une erreur est survenue, essayez encore ou contactez l'administrateur",
          position: "top-center",
        });
      }
    }
  };


  // Open edit modal
 const handleEditClick = useCallback((classroom: IGetClassroom) => {
  setSelectedClassroom(classroom);
  setIsEditClassRoomDialogOpen(true);
}, []);


  // Open delete modal
  const handleDeleteClick = useCallback((classroom: IGetClassroom) => {
  setSelectedClassroom(classroom);
  setIsDeleteDialogOpen(true);
}, []);

  // Define columns for the ResponsiveTable
  const columns: TableColumn<IGetClassroom>[] = useMemo(() => [
    {
      key: "resource_name",
      label: "Nom",
      priority: 'medium',
       render: (_, row) => (
          <div className="font-medium">
            {row.resource_name}
          </div>
         
      ),
    },
    {
      key: "capacity",
      label: "Capacité",
      priority: 'medium',
      render: (_, row) => (
          <div className="font-medium">
            {row.capacity}
          </div>
         
      ),
    },
    {
      key: "type_code",
      label: "Type",
      priority: 'medium',
      render: (_, row) => (
         <span>{RESSOURCE_TYPES_LIST.find(item => item.type_code === row.type_code)?.title ?? "N/A"}</span>
      ),
    },
    {
      key: "is_available",
      label: "Disponibilité",
      priority: 'low',
      render: (_, row) => (
          <Badge 
            size="sm"
            value={String(row.is_available)}
            label={row.is_available == 1 ? "DISPONIBLE" : "NON DISPONIBLE"}
          />
      ),
    },
    {
      key: "location",
      label: "Localisation",
      priority: 'medium',
      render: (_, row) => (
          <div className="font-medium">
            {row.location}
          </div>
         
      ),
    },
    {
      key: "actions",
      label: "Actions",
      priority: 'high',
    
      render: (_, row: IGetClassroom) => (
        <div className="flex justify-end md:justify-start">
          <ActionsDropdown
            classroom={row}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        </div>
      ),
    },
  ], [handleEditClick, handleDeleteClick]);

  // Define filters for the ResponsiveTable
// Define filters for the ResponsiveTable
const filters = useMemo(() => [
  {
    key: "type_code",
    label: "Type de ressource",
    values: RESSOURCE_TYPES_LIST.map((item) => ({
      label: item.title,
      value: item.type_code,
    })),
  },
  {
    key: "is_available",
    label: "Statut de disponibilité",
    values: [
      { label: "DISPONIBLE", value: "1" },
      { label: "NON DISPONIBLE", value: "0" },
    ],
  },
], []);


  return (
    <>
      <Card>
        <CardContent className="p-4">
          <ResponsiveTable<IGetClassroom>
            columns={columns}
            data={data}
            searchKey={["resource_name", "location"]} // Keys to search against
            paginate={10} // Optional pagination
            locale="fr"
            isLoading={isLoading}
            filters={filters}
            keyField="resource_code" // The unique identifier field
          />
        </CardContent>
      </Card>

      <DialogUpdateClassroom
        open={isEditClassRoomDialogOpen}
        onOpenChange={setIsEditClassRoomDialogOpen}
        classroom={selectedClassroom}
        onSave={handleUpdateResource}
      />

      <DialogDeleteGeneric
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onDelete={handleDeleteClassroom}
        title={`Supprimer la salle ${selectedClassroom?.resource_name}`}
      />
    </>
  );
}





