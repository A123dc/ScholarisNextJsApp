/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Eye, MoreHorizontal, Users, Clock, ClipboardCheck, UserPlus, RefreshCcw, Loader2 } from 'lucide-react'; 
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import { Avatar } from '@/components/custom-ui/Avatar';
import ContentLayout from '@/layout/ContentLayout';
import { useCandidateListData } from '@/hooks/recrutement/useCandidateData';
// Added UpdateApplicationStatePayload to imports
import { ICandidatureItem, ReviewTeacherApplicationPayload, UpdateApplicationStatePayload } from '@/types/candidateTypes';
import { useRouter } from 'next/navigation';
// Added updateApplicationState to imports
import { reviewTeacherApplication, convertTeacherApplication, updateTeacherApplicationState } from '@/actions/candidateAction'; 
import { showToast } from '@/components/ui/showToast';
import DialogCreateReview from './modal/DialogCreateReview';
import DialogUpdateAppState from './modal/DialogUpdateAppState'; // Import the new modal

const ApplicationJobTab: React.FC<{ applicationStatusConfig: any }> = ({ applicationStatusConfig }) => {
  const router = useRouter();
  const { candidates, loading, error, refresh } = useCandidateListData();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ICandidatureItem | null>(null);
  
  // Modal states
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isUpdateStatusOpen, setIsUpdateStatusOpen] = useState(false); // New state for Status Update

  const handleOpenApplicationDetail = (app: ICandidatureItem) => {
    if (!app.application_code) {
      showToast({ variant: "error-solid", message: "Code de candidature manquant." });
      return;
    }
    router.push(`/dashboard/admin/recrutement/candidate/${app.application_code}`);
  };

  // --- Handlers ---

  const handleReviewAction = (app: ICandidatureItem) => {
    setSelectedApplication(app);
    setIsReviewOpen(true);
  };

  const handleUpdateStatusAction = (app: ICandidatureItem) => {
    setSelectedApplication(app);
    setIsUpdateStatusOpen(true);
  };

  const handleConvertAction = (app: ICandidatureItem) => {
    setSelectedApplication(app);
    setIsConvertOpen(true);
  };

  const handleSaveUpdateStatus = async (appCode: string, data: UpdateApplicationStatePayload) => {
    try {
      const result = await updateTeacherApplicationState(appCode, data);
      
      if (result.code === "success") {
        showToast({
          variant: 'success',
          message: 'Statut mis à jour',
          description: `La candidature est désormais : ${data.status}`
        });
        await refresh();
        setIsUpdateStatusOpen(false);
      } else {
        showToast({ variant: 'error', message: 'Erreur', description: result.error || "Échec de la mise à jour." });
      }
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
    }
  };

  const handleSaveReview = async (data: ReviewTeacherApplicationPayload) => {
    if (!selectedApplication) return;
    try {
      const result = await reviewTeacherApplication(selectedApplication.application_code, data);
      if (result.code === "success") {
        setIsReviewOpen(false);
        showToast({ variant: 'success', message: 'Évaluation enregistrée' });
        await refresh(); 
      } else {
        showToast({ variant: 'error', message: 'Erreur', description: result.error || "Une erreur est survenue." });
      }
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
    }
  };

  const handleConvertConfirm = async () => {
    if (!selectedApplication) return;
    setIsSubmitting(true);
    try {
      const result = await convertTeacherApplication(selectedApplication.application_code);
      if (result.code === "success") {
        showToast({ variant: 'success', message: 'Conversion réussie' });
        await refresh();
        setIsConvertOpen(false);
      } else {
        showToast({ variant: 'error', message: 'Erreur', description: result.error || "La conversion a échoué." });
      }
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Table Columns ---

  const columns: TableColumn<ICandidatureItem>[] = useMemo(() => [
    {
      key: 'applicant_last_name',
      label: 'Candidat',
      render: (_, app) => {
        const fullName = `${app.applicant_first_name} ${app.applicant_last_name}`;
        return (
          <div className="flex items-center gap-3">
            <Avatar fallback={fullName} size='md' variant='info' className="hidden md:flex" />
            <div className="font-semibold text-slate-800 cursor-pointer hover:text-blue-600" onClick={() => handleOpenApplicationDetail(app)}>
              {fullName}
              <div className="text-xs text-muted-foreground">{app.job_offer?.job_title || "Poste non spécifié"}</div>
            </div>
          </div>
        );
      },
      isSortable: true,
      minWidth: '250px',
      priority: "medium"
    },
    {
      key: 'gender',
      label: 'Genre',
      render: (_, app) => (
        <Badge size="sm" variant="neutral" label={app.gender === 'MALE' ? 'Homme' : 'Femme'} />
      ),
      minWidth: '100px',
      priority: "medium"
    },
    {
      key: 'application_status_code',
      label: 'Statut',
      render: (_, app) => {
        const config = applicationStatusConfig[app.application_status_code] || { label: app.application_status_code, icon: Clock };
        return (
          <Badge 
            size="sm"
            value={app.application_status_code} 
            label={config.label}
            icon={config.icon}
            className="min-w-[130px] justify-center"
          />
        );
      },
      isSortable: true,
      minWidth: '150px',
      priority: "low"
    },
    {
      key: 'applicant_email',
      label: 'Contact',
      render: (_, app) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{app.applicant_email}</span>
          <span className="text-xs text-muted-foreground">{app.phone_number || 'Pas de numéro'}</span>
        </div>
      ),
      minWidth: '180px',
      priority: "medium"
    },
    {
      key: 'is_from_previous_institution',
      label: 'Provenance',
      render: (_, app) => (
        <Badge 
          variant={app.is_from_previous_institution === 1 ? "info" : "neutral"} 
          label={app.is_from_previous_institution === 1 ? 'Interne' : 'Externe'}
          size="sm"
        />
      ),
      minWidth: '120px',
      priority: "medium"
    },
    {
      key: 'submitted_at',
      label: 'Reçue le',
      render: (_, app) => (
        <div className="text-sm text-muted-foreground">
          {new Date(app.submitted_at).toLocaleDateString('fr-FR')}
        </div>
      ),
      isSortable: true,
      minWidth: '100px',
      priority: "medium"
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, app) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleOpenApplicationDetail(app)} className="flex items-center gap-2 cursor-pointer">
              <Eye className="w-4 h-4" /> Voir le profil
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            {/* New Status Update Action */}
            <DropdownMenuItem onClick={() => handleUpdateStatusAction(app)} className="flex items-center gap-2 cursor-pointer text-amber-600">
              <RefreshCcw className="w-4 h-4" /> Décider du statut
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => handleReviewAction(app)} className="flex items-center gap-2 cursor-pointer text-indigo-600">
              <ClipboardCheck className="w-4 h-4" /> Évaluer le dossier
            </DropdownMenuItem>
            
            <DropdownMenuItem 
                onClick={() => handleConvertAction(app)} 
                className="flex items-center gap-2 cursor-pointer text-green-600"
                disabled={app.application_status_code !== 'APPROVED'}
            >
              <UserPlus className="w-4 h-4" /> Convertir en Enseignant
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      minWidth: '80px',
      align: 'right',
      priority: "high"
    },
  ], [applicationStatusConfig]);

  if (loading) {
    return (
    <div className="flex justify-center items-center h-40">
      <Loader2 className="w-6 h-6 animate-spin text-blue-500 mr-2" />
      Chargement des candidatures...
    </div>
    );
  }
  if (error) return <div className="p-12 text-center text-red-500">{error}</div>;

  return (
    <>
      <ContentLayout title='Candidatures' description='Gérez et évaluez les candidats'>
        {candidates.length > 0 ? (
          <ResponsiveTable
            data={candidates}
            columns={columns}
            searchKey={["applicant_last_name", "applicant_first_name", "applicant_email"]}
          />
        ) : (
          <Card>
             <CardContent className="py-12 flex flex-col items-center justify-center space-y-4">
               <Users className="w-12 h-12 text-slate-400" />
               <h3 className="text-xl font-semibold text-slate-800">Aucune Candidature</h3>
             </CardContent>
          </Card>
        )}
      </ContentLayout>

      {/* 1. Review Modal */}
      <DialogCreateReview 
        open={isReviewOpen}
        onOpenChange={setIsReviewOpen}
        application={selectedApplication}
        onSave={handleSaveReview}
      />

      {/* 2. Update Status Modal (Approved/Rejected) */}
      <DialogUpdateAppState 
        open={isUpdateStatusOpen}
        onOpenChange={setIsUpdateStatusOpen}
        application={selectedApplication}
        onSave={handleSaveUpdateStatus}
      />

      {/* 3. Convert Confirmation Modal */}
      <ConfirmActionDialog
        open={isConvertOpen}
        onOpenChange={setIsConvertOpen}
        onConfirm={handleConvertConfirm}
        loading={isSubmitting}
        variant="success"
        title="Convertir en Enseignant"
        description={`Êtes-vous sûr de vouloir convertir ${selectedApplication?.applicant_first_name} ${selectedApplication?.applicant_last_name} en enseignant ?`}
        confirmLabel="Convertir"
        loadingText="Conversion..."
      />
    </>
  );
};

export default ApplicationJobTab;