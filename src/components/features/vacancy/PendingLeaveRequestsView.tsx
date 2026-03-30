"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Grid3x3,
  Inbox,
  List,
  MoreHorizontal,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ContentLayout from "@/layout/ContentLayout";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { PendingLeaveCard, TransformedLeaveRequest } from "./Cards/PendingLeaveCard";
import { PendingLeaveCardSkeleton } from "./skeleton/PendingLeaveCardSkeleton";
import { getLeaveStatusUI } from "./leaveStatusConfig";

interface PendingLeaveRequestsViewProps {
  leaves: TransformedLeaveRequest[];
  isLoading: boolean;
  error: unknown;
  onViewDetails: (leave: TransformedLeaveRequest) => void;
  onApprove: (leave: TransformedLeaveRequest) => void;
  onReject: (leave: TransformedLeaveRequest) => void;
}

type PendingViewMode = "table" | "card";

export function PendingLeaveRequestsView({
  leaves,
  isLoading,
  error,
  onViewDetails,
  onApprove,
  onReject,
}: PendingLeaveRequestsViewProps) {
  const [pendingViewMode, setPendingViewMode] = useState<PendingViewMode>("table");
  const [cardSearchTerm, setCardSearchTerm] = useState("");
  const [cardStatusFilter, setCardStatusFilter] = useState<string>("all");
  const [cardTypeFilter, setCardTypeFilter] = useState<string>("all");

  const statusCodeOptions = useMemo<string[]>(() => {
    return Array.from(new Set(leaves.map((leave) => leave.status_code))).sort();
  }, [leaves]);

  const typeByCode = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    leaves.forEach((leave) => {
      if (!map[leave.type_code]) map[leave.type_code] = leave.type;
    });
    return map;
  }, [leaves]);

  const typeCodeOptions = useMemo<string[]>(() => {
    return Array.from(new Set(leaves.map((leave) => leave.type_code))).sort();
  }, [leaves]);

  const leaveColumns: TableColumn<TransformedLeaveRequest>[] = useMemo(
    () => [
      {
        key: "teacherName",
        label: "Enseignant",
        priority: "high",
        render: (_, row) => (
          <div className="space-y-0.5">
            <p className="font-medium hover:underline cursor-pointer" onClick={() => onViewDetails(row)}>{row.teacherName}</p>
            <p className="text-sm text-muted-foreground">{row.email}</p>
          </div>
        ),
      },
      {
        key: "type_code",
        label: "Type",
        priority: "medium",
        render: (_value, row) => row.type ?? String(row.type_code),
      },
      {
        key: "status_code",
        label: "Statut",
        priority: "medium",
        render: (value) => {
          const ui = getLeaveStatusUI(String(value));
          return (
            <Badge variant="outline" className={ui.badgeClassName}>
              {ui.label}
            </Badge>
          );
        },
      },
      {
        key: "startDate",
        label: "Début",
        priority: "low",
        render: (value) => new Date(String(value)).toLocaleDateString("fr-FR"),
      },
      {
        key: "endDate",
        label: "Fin",
        priority: "low",
        render: (value) => new Date(String(value)).toLocaleDateString("fr-FR"),
      },
      {
        key: "actions",
        label: "Actions",
        priority: "high",
        render: (_, row) => {
          const ui = getLeaveStatusUI(row.status_code);
          const canApproveReject = ui.canApproveReject;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => onViewDetails(row)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Voir les détails
                </DropdownMenuItem>
                {canApproveReject && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onApprove(row)}>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
                      Approuver
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onReject(row)} className="text-red-600">
                      <XCircle className="w-4 h-4 mr-2 text-red-600" />
                      Rejeter
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [onApprove, onReject, onViewDetails]
  );

  const cardFilteredLeaves = useMemo(() => {
    const normalizedSearch = cardSearchTerm.trim().toLowerCase();

    return leaves.filter((leave) => {
      const matchStatus = cardStatusFilter === "all" || leave.status_code === cardStatusFilter;
      const matchType = cardTypeFilter === "all" || leave.type_code === cardTypeFilter;

      const searchable = [
        leave.teacherName,
        leave.email,
        leave.type,
        leave.type_code,
        leave.status_code,
      ]
        .join(" ")
        .toLowerCase();

      const matchSearch = !normalizedSearch || searchable.includes(normalizedSearch);
      return matchStatus && matchType && matchSearch;
    });
  }, [leaves, cardSearchTerm, cardStatusFilter, cardTypeFilter]);

  return (
    <ContentLayout
      title="Demandes de congé"
      description="Visualisez et traitez les demandes en mode tableau ou cartes"
      actions={
        <div className="flex items-center gap-2 border rounded-lg p-1 bg-white">
          <Button
            variant={pendingViewMode === "card" ? "info" : "ghost"}
            size="sm"
            onClick={() => setPendingViewMode("card")}
            className="h-8 w-10 p-0"
          >
            <Grid3x3 className="w-4 h-4" />
          </Button>
          <Button
            variant={pendingViewMode === "table" ? "info" : "ghost"}
            size="sm"
            onClick={() => setPendingViewMode("table")}
            className="h-8 w-10 p-0"
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      }
    >
      {pendingViewMode === "table" ? (
        <ResponsiveTable
          columns={leaveColumns}
          data={leaves}
          searchKey={["teacherName", "email", "type_code", "status_code"]}
          paginate={10}
          isLoading={isLoading}
          locale="fr"
          keyField="leave_code"
          filters={[
            {
              key: "status_code",
              label: "Statut",
              values: statusCodeOptions.map((status) => {
                const ui = getLeaveStatusUI(status);
                return {
                  label: ui.label,
                  value: status,
                };
              }),
            },
            {
              key: "type_code",
              label: "Type",
              values: typeCodeOptions.map((typeCode) => ({
                label: typeByCode[typeCode] || typeCode,
                value: typeCode,
              })),
            },
          ]}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                value={cardSearchTerm}
                onChange={(event) => setCardSearchTerm(event.target.value)}
                placeholder="Rechercher un enseignant, type ou statut..."
                className="pl-9"
              />
            </div>

            <Select value={cardStatusFilter} onValueChange={setCardStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {statusCodeOptions.map((status) => {
                  const ui = getLeaveStatusUI(status);
                  return (
                    <SelectItem key={status} value={status}>
                      {ui.label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            <Select value={cardTypeFilter} onValueChange={setCardTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filtrer par type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                {typeCodeOptions.map((typeCode) => (
                  <SelectItem key={typeCode} value={typeCode}>
                    {typeByCode[typeCode] || typeCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, index) => (
                <PendingLeaveCardSkeleton key={index} />
              ))}
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <p className="text-sm text-red-600">Erreur lors du chargement des demandes</p>
              </div>
            </div>
          ) : cardFilteredLeaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <Inbox className="w-10 h-10 text-blue-400 dark:text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Aucune donnée disponible
              </h3>
              <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
                Il n&apos;y a actuellement aucune demande de congé correspondant à votre recherche.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {cardFilteredLeaves.map((leave) => (
                <PendingLeaveCard
                  key={leave.leave_code}
                  leave={leave}
                  onView={() => onViewDetails(leave)}
                  onApprove={() => onApprove(leave)}
                  onReject={() => onReject(leave)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </ContentLayout>
  );
}

