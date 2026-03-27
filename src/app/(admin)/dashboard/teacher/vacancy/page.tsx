"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/layout/PageHeader';
import { DialogCreateLeaveRequest } from '@/components/features/vacancy/modal/DialogCreateLeaveRequest';
import { 
  Calendar, Clock, CheckCircle2, XCircle,
  Plus, FileText, Eye,
  Plane, Heart, CalendarDays, MoreHorizontal
} from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import StatCard from '@/components/cards/StatCard';
import ContentLayout from '@/layout/ContentLayout';
import { staffMyGetRequestList, staffSendMyLeaveRequest } from '@/actions/requestSubmissionActions';
import { ICreateStaffLeaveRequest, IParamPagination } from '@/types/requestType';
import { showToast } from '@/components/ui/showToast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useRouter } from '@bprogress/next/app';

// Types
interface IStaffLeaveRequest {
  leave_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  comment?: string;
}


const statusConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  PENDING: { 
    label: 'En attente', 
    color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700', 
    icon: Clock 
  },
  APPROVED: { 
    label: 'Approuvé', 
    color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700', 
    icon: CheckCircle2 
  },
  REJECTED: { 
    label: 'Rejeté', 
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700', 
    icon: XCircle 
  },
  CANCELLED: { 
    label: 'Annulé', 
    color: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600', 
    icon: XCircle 
  },
};

const leaveTypeConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  ANNUAL: { 
    label: 'Congé annuel', 
    color: 'bg-blue-100 text-blue-800', 
    icon: Plane 
  },
  SICK: { 
    label: 'Congé maladie', 
    color: 'bg-red-100 text-red-800', 
    icon: Heart 
  },
  UNPAID: { 
    label: 'Congé sans solde', 
    color: 'bg-gray-100 text-gray-800', 
    icon: FileText 
  },
};



// Main Component
export default function LeaveManagementPage() {
  const [leaves, setLeaves] = useState<IStaffLeaveRequest[]>([]);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [showRequestDialog, setShowRequestDialog] = useState(false);

  // Load leave requests
  const loadLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const params: IParamPagination = {
        status: "",
        offset: 0,
        query: "",
        limit: 100,
        start_date: "",
        end_date: "",
      };

      const result = await staffMyGetRequestList(params);
      console.log('Leaved: ', result);

      if (result.code === "success" && result.data?.body) {
        setLeaves(result.data.body.items);
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de charger les demandes de congé",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error loading leaves:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur s'est produite lors du chargement des demandes",
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const stats = useMemo(() => {
    return {
      pending: leaves.filter((l) => l.status_code === "PENDING").length,
      approved: leaves.filter((l) => l.status_code === "APPROVED").length,
      rejected: leaves.filter((l) => l.status_code === "REJECTED").length,
      total: leaves.length,
    };
  }, [leaves]);

  const handleNewRequest = async (data: ICreateStaffLeaveRequest) => {
    try {
      const result = await staffSendMyLeaveRequest(data);

      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: "Demande créée",
          description: "Votre demande de congé a été soumise avec succès",
          position: "top-center",
        });
        await loadLeaves();
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de créer la demande",
          position: "top-center",
        });
      }
    } catch (error) {
      console.error("Error creating leave request:", error);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur s'est produite lors de la création de la demande",
        position: "top-center",
      });
    }
  };

  // Format date helper
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd MMM yyyy", { locale: fr });
    } catch {
      return dateString;
    }
  };
  // const handleViewDetails = (request: IStaffLeaveRequest) => {
  //   router.push(`/dashboard/teacher/vacancy/${request.leave_code}`);
  // };
  const handleViewDetails = useCallback((request: IStaffLeaveRequest) => {
  router.push(`/dashboard/teacher/vacancy/${request.leave_code}`);
}, [router]);

  const tableColumns: TableColumn<IStaffLeaveRequest>[] = useMemo(
    () => {

      return [
      {
        key: "type_code",
        label: "Type",
        priority: "medium",
        render: (val) => {
          const config = leaveTypeConfig[val as string] || leaveTypeConfig.ANNUAL;
          const Icon = config.icon;
          return (
            <Badge className={`${config.color} border gap-1.5`}>
              <Icon className="w-3.5 h-3.5" />
              {config.label}
            </Badge>
          );
        },
      },
      {
        key: "start_date",
        label: "Date de début",
        priority: "medium",
        render: (val) => (
          <div>
            <p className="font-medium text-sm">{formatDate(val as string)}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(val as string), "EEEE", { locale: fr })}
            </p>
          </div>
        ),
      },
      {
        key: "end_date",
        label: "Date de fin",
        priority: "medium",
        render: (val) => (
          <div>
            <p className="font-medium text-sm">{formatDate(val as string)}</p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(val as string), "EEEE", { locale: fr })}
            </p>
          </div>
        ),
      },
      {
        key: "status_code",
        label: "Statut",
        priority: "high",
        render: (val) => {
          const config = statusConfig[val as string] || statusConfig.PENDING;
          const Icon = config.icon;
          return (
            <Badge className={`${config.color} border`}>
              <Icon className="w-3 h-3 mr-1" />
              {config.label}
            </Badge>
          );
        },
      },
      {
        key: "created_at",
        label: "Soumis le",
        priority: "medium",
        render: (val) => (
          <span className="text-sm">{formatDate(val as string)}</span>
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
              <DropdownMenuItem
                onClick={() => handleViewDetails(row)}
              >
                <Eye className="mr-2 h-4 w-4" />
                Voir détails
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    }
    ];
    },
    [ handleViewDetails]
  );

  return (
    <div>
      <PageHeader
        title="Gestion des Congés"
        description="Consultez votre solde et gérez vos demandes de congé"
        Icon={Calendar}
      >
        <Button
          size="sm"
          className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600"
          onClick={() => setShowRequestDialog(true)}
        >
          <Plus className="w-4 h-4" />
          Nouvelle demande
        </Button>
      </PageHeader>

      <div className="p-4 space-y-4 lg:space-y-6 lg:p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            title="En attente"
            icon={Clock}
            value={stats.pending}
            variant="warning"
            compact
          />
          <StatCard
            title="Approuvées"
            value={stats.approved}
            icon={CheckCircle2}
            variant="success"
            compact
          />
          <StatCard
            title="Rejetées"
            value={stats.rejected}
            icon={XCircle}
            variant="danger"
            compact
          />
          <StatCard
            title="Total"
            value={stats.total}
            icon={CalendarDays}
            variant="info"
            compact
          />
        </div>

        {/* Main Table */}
        <ContentLayout
          title="Historique des demandes"
          description={`${stats.total} demande${stats.total > 1 ? "s" : ""} au total`}
          icon={<Calendar className="w-5 h-5 text-blue-600" />}
        >
          <ResponsiveTable
            columns={tableColumns}
            data={leaves}
            searchKey={["reason", "type_code"]}
            paginate={10}
            isLoading={loading}
            locale="fr"
            keyField="leave_code"
            filters={[
              {
                key: "status_code",
                label: "Statut",
                values: [
                  { label: "En attente", value: "PENDING" },
                  { label: "Approuvé", value: "APPROVED" },
                  { label: "Rejeté", value: "REJECTED" },
                  { label: "Annulé", value: "CANCELLED" },
                ],
              },
              {
                key: "type_code",
                label: "Type",
                values: [
                  { label: "Congé annuel", value: "ANNUAL" },
                  { label: "Congé maladie", value: "SICK" },
                  { label: "Sans solde", value: "UNPAID" },
                ],
              },
            ]}
          />
        </ContentLayout>
      </div>

      <DialogCreateLeaveRequest
        open={showRequestDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowRequestDialog(false);
          }
        }}
        leave={null}
        onSubmit={handleNewRequest}
      />
    </div>
  );
}