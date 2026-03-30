"use client";

import React from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { 
  Building2, MoreHorizontal, Edit, Eye, 
  Mail, MapPin, CheckCircle2, UserCog, Phone,
  Trash2, Plus, Link2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { useRouter } from "@bprogress/next/app"; 

interface InternshipAreasTableViewProps {
  sites: IGetInternshipAreas[];
  onEdit: (site: IGetInternshipAreas) => void;
  onView: (site: IGetInternshipAreas) => void;
  onDelete: (site: IGetInternshipAreas) => void;
  onAddContact: (site: IGetInternshipAreas) => void;
  onAddExistingContact: (site: IGetInternshipAreas) => void;
  isLoading?: boolean;
}

export function InternshipAreasTableView({
  sites,
  onEdit,
  onDelete,
  onAddContact,
  onAddExistingContact,
  isLoading = false,
}: InternshipAreasTableViewProps) {
  const router = useRouter();

  const handleEditClick = (site: IGetInternshipAreas) => {
    onEdit(site);
  };

  const handleDeleteClick = (site: IGetInternshipAreas) => {
    onDelete(site);
  };

  const tableColumns: TableColumn<IGetInternshipAreas>[] = [
    {
      key: "location",
      label: "Terrain de Stage",
      priority: "high",
      render: (_, row: IGetInternshipAreas) => (
        <div className="flex flex-col gap-0">
          <div className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1 hover:underline cursor-pointer" onClick={() => router.push(`/dashboard/admin/areas/${row.location.location_code}`)}>
            <Building2 className="w-3.5 h-3.5" />
            {row.location.location_name}
          </div>
          <div className="text-sm flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-3 h-3" />
            {row.location.address}
          </div>
        </div>
      ),
    },
    {
      key: "primary_person",
      label: "Contact Principal (Superviseur)",
      priority: "medium",
      render: (_, row: IGetInternshipAreas) => (
        <div className="flex flex-col gap-0.5">
          <div className=" font-medium flex items-center gap-1">
            <UserCog className="w-3.5 h-3.5 text-slate-400" />
            {row.primary_person
              ? `${row.primary_person.first_name} ${row.primary_person.last_name}`
              : "Non assigné"}
          </div>
          {row.primary_person?.email && (
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {row.primary_person.email}
            </div>
          )}
          {row.primary_person?.phone_number && (
            <div className="text-sm flex items-center gap-1 text-muted-foreground">
              <Phone className="w-3 h-3" /> {row.primary_person.phone_number}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "location_capacity",
      label: "Capacité",
      priority: "low",
      render: (_, row: IGetInternshipAreas) => (
        <div>
          <Badge
            variant={"info"}
            value="SUCCESS"
            label={`${row.location.default_capacity} Étudiants`}
            size="sm"
          />
        </div>
      ),
    },
    {
      key: "location_status",
      label: "Statut",
      priority: "high",
      render: (_, row: IGetInternshipAreas) => {
        const activeState = Number(row.location.is_active);
        return (
          <Badge
            size="sm"
            variant={activeState === 1 ? "success" : "warning"}
            label={activeState === 1 ? "Actif" : "Inactif"}
            icon={activeState === 1 ? CheckCircle2 : null}
          />
        );
      },
    },
    {
      key: "location_actions",
      label: "Actions",
      priority: "high",
      render: (_, row: IGetInternshipAreas) => (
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
            <DropdownMenuItem 
              onClick={() => router.push(`/dashboard/admin/areas/${row.location.location_code}`)}
            >
              <Eye className="mr-2 h-4 w-4" /> Voir Détail
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddContact(row)}>
              <Plus className="mr-2 h-4 w-4" /> Ajouter un contact
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddExistingContact(row)}>
              <Link2 className="mr-2 h-4 w-4" /> Lier un contact existant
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
    <ResponsiveTable
      columns={tableColumns}
      data={sites}
      searchKey={["location.location_name", "primary_person.first_name", "location.address"]}
      paginate={10}
      isLoading={isLoading}
      locale="fr"
      keyField="location.location_code"
    />
  );
}

