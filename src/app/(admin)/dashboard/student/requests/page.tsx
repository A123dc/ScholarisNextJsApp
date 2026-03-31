"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "@bprogress/next/app";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  MessageSquarePlus,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import PageHeader from "@/layout/PageHeader";
import { useStudentRequestsData, IStudentRequest } from "@/hooks/feature/requests/useStudentRequestsData";
import { DialogCreateRequest } from "@/components/features/requests/DialogCreateRequest";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import ContentLayout from "@/layout/ContentLayout";
import StatCard from "@/components/cards/StatCard";
import Badge from "@/components/custom-ui/Badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DialogUpdateRequest } from "@/components/features/requests/DialogUpdateRequest";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { REQUEST_TYPES } from "@/constant";

const requestTypeLabels: Record<string, string> = {
  DOCUMENT_REQUEST: "Demande de document",
  TECHNICAL_SUPPORT: "Support technique",
  SCHEDULING: "Planification",
  ABSENCE: "Absence",
  EXAM: "Examen",
  INTERNSHIP: "Stage",
  ENROLLMENT: "Inscription",
  SCHOLARSHIP: "Bourse",
  OTHER: "Autre",
};

const requestStatusLabels: Record<string, string> = {
  SUBMITTED: "Envoyée",
  IN_PROGRESS: "En cours",
  AWAITING_STUDENT: "Action requise",
  RESOLVED: "Résolue",
  ARCHIVED: "Archivée",
  PENDING: "En attente",
  REJECTED: "Refusée",
};


const formatDate = (dateString: string) => {
  try {
    return format(new Date(dateString), "dd MMM yyyy à HH:mm", {
      locale: fr,
    });
  } catch {
    return dateString;
  }
};

export default function StudentRequests() {
  const router = useRouter();
  const { requests, loading, handleSubmitRequest, handleUpdateRequest, handleDeleteRequest } = useStudentRequestsData();

  const [createDialog, setCreateDialog] = useState(false);
  const [updateDialog, setUpdateDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState<IStudentRequest | null>(null);

  const openUpdateModal = (request: IStudentRequest) => {
    setSelectedRequest(request);
    setUpdateDialog(true);
  };

  const openDeleteModal = (request: IStudentRequest) => {
    setSelectedRequest(request);
    setDeleteDialog(true);
  };

  const stats = useMemo(() => {
    return {
      total: requests.length,
      submitted: requests.filter((r) => r.status_code === "SUBMITTED").length,
      inProgress: requests.filter((r) => r.status_code === "IN_PROGRESS").length,
      awaitingStudent: requests.filter((r) => r.status_code === "AWAITING_STUDENT").length,
      resolved: requests.filter((r) => r.status_code === "RESOLVED").length,
      archived: requests.filter((r) => r.status_code === "ARCHIVED").length,
    };
  }, [requests]);

  const handleViewDetails = useMemo(
    () => (request: IStudentRequest) => {
      router.push(`/dashboard/student/requests/${request.request_code}`);
    },
    [router]
  );

  const onConfirmDelete = async () => {
    if (!selectedRequest) return;

    setIsDeleting(true);
    const success = await handleDeleteRequest(selectedRequest.request_code);
    setIsDeleting(false);

    if (success) {
      setDeleteDialog(false);
      setSelectedRequest(null);
    }
  };

  const columns: TableColumn<IStudentRequest>[] = useMemo(
    () => [
      {
        key: "subject",
        label: "Titre",
        priority: "medium",
        render: (value, row) => (
          <div>
            <div className="font-semibold">
              {value}
            </div>
            <div className="text-xs font-medium text-slate-600 mt-0.5">
              {/* Using the central constant here */}
              {REQUEST_TYPES[row.type_code as keyof typeof REQUEST_TYPES] || row.type_code}
            </div>
          </div>
        ),
      },
      {
        key: "status_code",
        label: "Statut",
        priority: "low",
        render: (value, row) => {
          const label = requestStatusLabels[value] || value;
          return (
            <Badge
              label={label}
              value={value}
              size="sm"
            />
          );

        },
      },
      {
        key: "created_at",
        label: "Date de création",
        priority: "medium",
        render: (value) => (
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatDate(value)}
          </span>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        priority: "high",
        render: (_, row) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>

              <DropdownMenuItem onClick={() => openUpdateModal(row)}>
                <Edit className="mr-2 h-4 w-4" /> Modifier
              </DropdownMenuItem>

              {/* <DropdownMenuSeparator /> */}

              <DropdownMenuItem onClick={() => { handleViewDetails(row) }}>
                <Eye className="mr-2 h-4 w-4" /> Details
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {
                <DropdownMenuItem
                  onClick={() => {
                    if (row.status_code === "SUBMITTED") {
                      openDeleteModal(row);
                    }
                  }}
                  disabled={row.status_code !== "SUBMITTED"}
                  className={`text-red-600 ${row.status_code !== "SUBMITTED"
                    ? "opacity-50 cursor-not-allowed"
                    : "focus:text-red-600 focus:bg-red-50"
                    }`}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer
                </DropdownMenuItem>
              }
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [handleViewDetails]
  );

  return (
    <>
      <PageHeader
        title="Mes Requêtes"
        description="Gérez vos demandes et suivez leur progression"
        Icon={MessageSquare}
      >
        <Button
          onClick={() => setCreateDialog(true)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg w-full sm:w-auto"
          size="lg"
        >
          <MessageSquarePlus className="w-5 h-5 mr-2" />
          Nouvelle requête
        </Button>
      </PageHeader>

      <div className="p-2">
        <div className="p-4 md:p-6 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <StatCard
              title="Total"
              value={stats.total}
              icon={MessageSquare}
              variant="info"
              compact
            >

            </StatCard>

            <StatCard
              title="En attente"
              value={stats.inProgress}
              icon={Clock}
              variant="warning"
              compact
            >

            </StatCard>

            <StatCard
              title="En cours"
              value={stats.inProgress}
              icon={AlertCircle}
              variant="info"
              compact
            >

            </StatCard>

            <StatCard
              title="Résolues"
              value={stats.resolved}
              icon={CheckCircle2}
              variant="success"
              compact
            >

            </StatCard>
          </div>

          {/* Info message pour requêtes en attente */}
          {stats.inProgress > 0 && (
            <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <AlertDescription className="text-blue-800 dark:text-blue-200 font-medium">
                Vous avez {stats.inProgress} requête(s) en attente de traitement
              </AlertDescription>
            </Alert>
          )}

          {/* Tableau des requêtes */}
          <ContentLayout
            title="Historique de mes requêtes"
            description="Consultez et suivez l'état de vos demandes"
          >

            <ResponsiveTable
              columns={columns}
              data={requests}
              searchKey={["subject", "type_code", "initial_message"]}
              paginate={10}
              locale="fr"
              keyField="request_code"
              filters={[
                {
                  key: "status_code",
                  label: "Filtrer par statut",
                  values: [
                    { label: "Envoyée", value: "SUBMITTED"},
                    { label: "En attente", value: "PENDING" },
                    { label: "En cours", value: "IN_PROGRESS" },
                    { label: "Résolue", value: "RESOLVED" },
                    { label: "Refusée", value: "REJECTED" },
                    { label: "Envoyée", value: "SUBMITTED" },
                  ],
                },
                {
                  key: "type_code",
                  label: "Filtrer par catégorie",
                  values: Object.entries(REQUEST_TYPES).map(([value, label]) => ({
                    label,
                    value,
                  })),
                },
              ]}
              isLoading={loading}
            />

          </ContentLayout>
        </div>
      </div>

      {/* Dialog Création de requête */}
      <DialogCreateRequest
        open={createDialog}
        onOpenChange={setCreateDialog}
        onSubmit={handleSubmitRequest}
      />

      <DialogUpdateRequest
        open={updateDialog}
        onOpenChange={setUpdateDialog}
        initialData={selectedRequest ? {
          request_code: selectedRequest.request_code,
          subject: selectedRequest.subject,
          type_code: selectedRequest.type_code,
          initial_message: selectedRequest.details,
          attachments: []
        } : null}
        onSubmit={handleUpdateRequest}
      />

      {/* 6. Add the ConfirmActionDialog */}
      <ConfirmActionDialog
        open={deleteDialog}
        onOpenChange={setDeleteDialog}
        onConfirm={onConfirmDelete}
        title="Supprimer la requête"
        description={`Êtes-vous sûr de vouloir supprimer la requête "${selectedRequest?.subject}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        variant="danger" // Danger variant for deletion
        loading={isDeleting}
        loadingText="Suppression..."
      />
    </>
  );
}
