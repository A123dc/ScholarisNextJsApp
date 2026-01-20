"use client";

import React, { useState } from "react";
import ContentLayout from "@/layout/ContentLayout";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { 
  Building2, MoreHorizontal, Edit, Eye, 
  Power, Mail, MapPin, CheckCircle2, UserCog, Phone,
  Trash2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

interface InternshipAreasTabProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  isLoading?: boolean;
  onEdit: (data: IUpdateInternshipAreas, id: string) => void;
  onView: (site: IGetInternshipAreas) => void;
  onToggleStatus: (site: IGetInternshipAreas) => void;
  onDelete: (id: string) => Promise<void>; 
}

export function InternshipAreasTab({
  sites,
  setSites,
  isLoading = false,
  onEdit,
  onView,
  onToggleStatus,
  onDelete,
}: InternshipAreasTabProps) {

  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const handleEditClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsUpdateModalOpen(true);
  };

  const handleDeleteClick = (site: IGetInternshipAreas) => {
    setSelectedSite(site);
    setIsDeleteDialogOpen(true);
  };

  const handleUpdateSubmit = (updatedData: IUpdateInternshipAreas) => {
    onEdit(updatedData, updatedData.location_id);
    setSites((prev) =>
      prev.map((s) => (s.location_id === updatedData.location_id ? { ...s, ...updatedData } : s))
    );
    setIsUpdateModalOpen(false);
  };

  const confirmDelete = async () => {
  if (!selectedSite) return;
  setIsDeleting(true);
  try {
    // This calls the parent's handleDeleteInternshipArea
    await onDelete(selectedSite.location_id); 
    
    // Only if the line above doesn't throw, we update local state
    setSites((prev) => prev.filter(s => s.location_id !== selectedSite.location_id));
    setIsDeleteDialogOpen(false);
  } catch (e) {
    // Modal stays open if delete fails
  } finally {
    setIsDeleting(false);
  }
};

  const tableColumns: TableColumn<IGetInternshipAreas>[] = [
    {
      key: "hospital_name",
      label: "Terrain de Stage",
      priority: "high",
      render: (_, row) => (
        <div className="flex flex-col gap-1 py-1">
          <div className="font-bold text-indigo-700 flex items-center gap-1">
            <Building2 className="w-3.5 h-3.5" />
            {row.hospital_name}
          </div>
          <div className="text-xs flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-3 h-3" />
            {row.city}, {row.region}, {row.address}
          </div>
          {row.contact && (
          <span className="flex items-center gap-1">
            <Mail className="w-3 h-3 text-indigo-500" /> {row.contact}
          </span>
        )}
        </div>
      ),
    },
    {
      key: "service_name",
      label: "Service / Spécialité",
      priority: "medium",
      render: (value) => (
        <div className="flex items-center gap-2">
          <Badge 
            value="INFO" 
            label={String(value || "Général")} 
            size="sm" 
            className="bg-slate-100 text-slate-700 border-none"
          />
        </div>
      ),
    },
    {
      key: "supervisor_name",
      label: "Superviseur",
      priority: "medium",
      render: (_, row) => (
        <div className="flex flex-col gap-0.5">
          <div className="text-sm font-medium flex items-center gap-1">
            <UserCog className="w-3.5 h-3.5 text-slate-400" />
            {row.supervisor_name || "Non assigné"}
          </div>
          {row.supervisor_email && (
            <div className="text-[11px] text-muted-foreground flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {row.supervisor_email}
            </div>
          )}
          {row.supervisor_phone && (
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3 text-indigo-500" /> {row.supervisor_phone}
          </span>
        )}
        </div>
      ),
    },
    //  {
    //   key: "availability",
    //   label: "Disponibilité",
    //   priority: "medium",
    //   render: (value) => (
    //     <Badge 
    //       size="sm"
    //       value={value === "disponible" ? "AVAILABLE" : "ACTIVE"}
    //       label={String(value || "N/A")}
    //       icon={value === "disponible" ? CheckCircle2: null}
    //     />
    //   ),
    // },
    {
      key: "capacity",
      label: "Capacité",
      priority: "low",
      render: (value) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Badge variant={"info"} value="SUCCESS" label={`${value} Étudiants`} size="sm" />
        </div>
      ),
    },
   {
  key: "is_active",
  label: "Statut",
  priority: "high",
  render: (value) => {
    // Force conversion to number in case API returns it as a string "1"
    const activeState = Number(value);
    return (
      <Badge 
        size="sm"
        variant={activeState === 1 ? "success" : "warning"}
        label={activeState === 1 ? "ACTIVE" : "INACTIVE"}
        icon={activeState === 1 ? CheckCircle2 : null}
      />
    );
  },
},
    {
      key: "location_id",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => handleEditClick(row)}> {/* Change this call */}
            <Edit className="mr-2 h-4 w-4" /> Modifier
          </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onView(row)}>
              <Eye className="mr-2 h-4 w-4" /> Voir affectations
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {/* <DropdownMenuItem 
              onClick={() => onToggleStatus(row)} 
              className={cn(row.is_active === 0 ? "text-green-600 font-medium" : "text-orange-600 font-medium")}
            >
              <Power className="mr-2 h-4 w-4" /> 
              {row.is_active === 0 ? "Activer" : "Désactiver"}
            </DropdownMenuItem> */}
            <DropdownMenuItem 
              onClick={() => handleDeleteClick(row)}
              className="text-red-600 focus:text-red-600 focus:bg-red-50"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <>
    <ContentLayout
      title="Liste des terrains de stage"
      description="Visualisation tabulaire des sites et capacités"
      icon={<Building2 className="w-6 h-6 text-indigo-600" />}
      actions={
        <div className="flex items-center gap-2">
           <Badge value="INFO" label={`${sites.length} sites configurés`} size="sm" />
        </div>
      }
    >
      <ResponsiveTable
        columns={tableColumns}
        data={sites}
        // Updated search keys to match the new interface
        searchKey={["hospital_name", "service_name", "supervisor_name", "city"]}
        paginate={10}
        isLoading={isLoading}
        locale="fr"
        keyField="location_id"
      />
    </ContentLayout>

      <DialogUpdateInternshipAreasModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedSite(null);
        }}
        site={selectedSite}
        onUpdate={handleUpdateSubmit}
      />

      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
        variant="danger"
        title="Supprimer le terrain de stage"
        description={`Êtes-vous sûr de vouloir supprimer "${selectedSite?.hospital_name}" ? Cette action est irréversible et supprimera toutes les données associées.`}
        confirmLabel="Supprimer"
        loading={isDeleting}
        loadingText="Suppression..."
      />
    </>
  );
}







