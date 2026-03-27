'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, User, Mail, MapPin, Shield, Edit, Trash2, Plus,
  Globe,
  BookOpen,
  ClipboardCheck,
  Hash,
  Calendar,
  LayoutDashboard,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTeacherListInternships, useUserData } from '@/hooks/feature/users/useUserData';
import { formatTimestamp } from '@/lib/utils';
import { DialogUpdateUser } from '@/components/features/users/Modal/DialogUpdateUser';
import { IUpdateUserForm } from '@/types/staffType';
import { showToast } from '@/components/ui/showToast';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import CompactContentLayout from '@/layout/CompactContentLayout';
import Badge from '@/components/custom-ui/Badge';
import InfoCard from '@/layout/InfoCard';
import { ITeacherInternshipItem } from '@/types/plannificationInternshipAreasTypes';

const UserDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;
  
  const { 
    fetchUserDetail, 
    userDetail, 
    loadingUserData,
    processing,
    handleDeleteUser,
    handleUpdateUser,
    handleDeactivateUser
  } = useUserData();

  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  // 1. We use the user_code from userDetail once it's available
  // This will trigger the hook to fetch internships for this specific evaluator
  const { 
    internships, 
    isLoading: isInternshipLoading, 
    error: internshipError 
  } = useTeacherListInternships(userDetail?.user_code);

  // 2. Optional: Log to track data retrieval
  useEffect(() => {
    if (internships.length > 0) {
      console.log("Teacher Internships Loaded:", internships);
    }
  }, [internships]);

  useEffect(() => {
    if (userId) {
      fetchUserDetail(userId);
    }
  }, [fetchUserDetail, userId]);

  const handleBack = () => {
    router.push('/dashboard/admin/users');
  };

  const handleEdit = () => {
    setUpdateDialogOpen(true);
  };

  const handleDeactivate = async (user_code: string) => {
    const result = await handleDeactivateUser(user_code, "deactivate");
    if (result.success) {
      setDeactivateDialogOpen(false);
      await fetchUserDetail(userId);
      showToast({
        variant: "success-solid",
        message: 'Utilisateur désactivé',
        description: 'L\'utilisateur a été désactivé avec succès.',
        position: 'top-center',
      });
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: result.error,
        position: 'top-center',
      });
    }
  };

  const handleDelete = async (user_code: string) => {
    const result = await handleDeleteUser(user_code);
    if (result.success) {
      setDeleteDialogOpen(false);
      showToast({
        variant: "success-solid",
        message: 'Utilisateur supprimé',
        description: 'L\'utilisateur a été supprimé définitivement.',
        position: 'top-center',
      });
      router.push('/dashboard/admin/users');
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: result.error,
        position: 'top-center',
      });
    }
  };



  const updateUser = async (data: IUpdateUserForm) => {
    console.log('Update data received:', data);

    if(userDetail){
      const result = await handleUpdateUser(data, userDetail.user_code);
      console.log('Update result:', result);
      if(result.success) {
        showToast({
          variant: "success-solid",
          message: 'Mise à jour effectuée avec succès',
          description: `Les données sur l'utilisateur ${data.last_name} ont été mise à jour avec succès.`,
          position: 'top-center',
        });
        return true
      } else {
        showToast({
          variant: "error-solid",
          message: "Impossible de mettre à jour l'utilisateur",
          description: result.error ?? "Une erreur est survenue, essayez encore ou veuillez contacter l'administrateur",
          position: 'top-center',
        });
        return false
      }
    } else {
      setUpdateDialogOpen(false);
      return true
    }
  }

  
  if (loadingUserData) {
    return (
      <BoxedSkeleton />
    );
  } else if (!userDetail) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">Utilisateur introuvable</h2>
          <p className="text-gray-600 mt-2">L&apos;utilisateur demandé n&apos;existe pas ou a été supprimé.</p>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="mx-auto space-y-4">
        {/* Header section */}
        <PageHeader
          title={`${userDetail.first_name} ${userDetail.last_name}`}
          backLabel='Utilisateurs'
          backUrl='/dashboard/admin/users'
          status={<Badge label={userDetail.status_code} value={userDetail.status_code} size="sm"/>}
          description="Detail de l'utilisateur"
        >

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            <Button onClick={handleEdit} variant="info" className="flex-1 w-full" disabled={processing}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>

            <Button 
              variant={userDetail.status_code === 'ACTIVE' ? 'danger' : 'success'}
              onClick={() => setDeactivateDialogOpen(true)}
              disabled={processing}
              className=' flex-1 w-full'
            >
              <Plus className="h-4 w-4 mr-2" />
              {userDetail.status_code === 'ACTIVE' ? 'Désactiver' : 'Activer'}
            </Button>
            
            <Button 
              onClick={() => setDeleteDialogOpen(true)} 
              variant="danger" 
              className="flex-1 w-full"
              disabled={processing}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </div>
        </PageHeader>
        <div className='p-2 pt-0 xl:p-6 xl:pt-2'>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Informations personnelles */}
            <CompactContentLayout
              title="Informations personnelles"
              icon={<User className="h-5 w-5 mr-2 text-gray-600" />}
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Prénom</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-medium">{userDetail.first_name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Nom de famille</dt>
                  <dd className="mt-1 text-sm text-gray-900 font-medium">{userDetail.last_name}</dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Genre</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {userDetail.gender === 'MALE' ? 'Masculin' : userDetail.gender === 'FEMALE' ? 'Féminin' : userDetail.gender || 'Non renseigné'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date de naissance</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {userDetail.date_of_birth ? formatTimestamp(userDetail.date_of_birth) : 'Non renseigné'}
                  </dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Lieu de naissance</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.place_of_birth || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">État civil</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.marital_status_code || 'Non renseigné'}</dd>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Ethnie</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.ethnicity_code || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Statut</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.status_code || 'Non renseigné'}</dd>
                </div>
              </div>
            </CompactContentLayout>

            {/* Informations de contact */}
            <CompactContentLayout
              title="Coordonnées"
              icon={<Mail className="h-5 w-5 text-gray-600" />}
              contentClassName="space-y-4"
            >
              <div>
                <dt className="text-sm font-medium text-gray-500">Email principal</dt>
                <dd className="mt-1 text-sm text-gray-900 font-medium">{userDetail.email}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Email secondaire</dt>
                <dd className="mt-1 text-sm text-gray-900">{userDetail.other_email || 'Non renseigné'}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Téléphone principal</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.phone_number || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Téléphone secondaire</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.other_phone || 'Non renseigné'}</dd>
                </div>
              </div>
            </CompactContentLayout>

            {/* Adresse */}
            <CompactContentLayout
              title="Adresse"
              icon={<MapPin className="h-5 w-5 text-gray-600" />}
              contentClassName="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Pays</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.country || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Ville</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.city || 'Non renseigné'}</dd>
                </div>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Rue</dt>
                <dd className="mt-1 text-sm text-gray-900">{userDetail.street || 'Non renseigné'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Détails de l&apos;adresse</dt>
                <dd className="mt-1 text-sm text-gray-900">{userDetail.address_details || 'Non renseigné'}</dd>
              </div>
            </CompactContentLayout>

            {/* Pièce d'identité */}
            <CompactContentLayout
              title="Pièce d'identité"
              icon={<Shield className="h-5 w-5 text-gray-600" />}
              contentClassName="space-y-4"
            >
              <div>
                <dt className="text-sm font-medium text-gray-500">Numéro CNI</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">{userDetail.cni_number || 'Non renseigné'}</dd>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date d&apos;émission</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {userDetail.cni_issue_date ? formatTimestamp(userDetail.cni_issue_date) : 'Non renseigné'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Lieu d&apos;émission</dt>
                  <dd className="mt-1 text-sm text-gray-900">{userDetail.cni_issue_location || 'Non renseigné'}</dd>
                </div>
              </div>
            </CompactContentLayout>
          </div>

          {/* Section: Stages assignés à l'évaluateur */}
          {/* Section: Stages assignés à l'évaluateur (Timeline Style) */}
<div className="xl:col-span-2 mt-6">
  <CompactContentLayout
    title="Stages à évaluer"
    icon={<Award className="h-5 w-5 text-blue-600" />}
    actions={
      <div className="flex items-center gap-2">
        {!isInternshipLoading && (
          <Badge
            size="xs"
            variant="neutral"
            label={`${internships?.length || 0} stage(s)`}
          />
        )}
      </div>
    }
    contentClassName="px-3 py-2"
  >
    {isInternshipLoading ? (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    ) : internships.length === 0 ? (
      <div className="text-center py-12">
        <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-2" />
        <p className="text-sm text-gray-500">Aucun stage assigné à cet évaluateur</p>
      </div>
    ) : (
      <div className="relative">
        {/* Timeline vertical line */}
        <div className="absolute left-4 top-3 bottom-3 w-0.5 bg-blue-500"></div>

        <div className="space-y-6">
          {internships.map((item: ITeacherInternshipItem, idx: number) => (
            <div key={item.internship.internship_code} className="relative pl-12 pr-2">
              
              {/* Timeline dot with index */}
              <div className="absolute left-1.5 top-2.5 h-5 w-5 rounded-full border-2 border-white bg-blue-500 shadow flex items-center justify-center z-10">
                <span className="text-[9px] font-bold text-white">{idx + 1}</span>
              </div>

              <div className="bg-muted/30 border border-border rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow">
                
                {/* Header Title & Dates */}
                <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-foreground text-base">
                      {item.internship.title}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                      <Calendar className="h-3 w-3" />
                      Du {item.internship.start_date} au {item.internship.end_date}
                    </p>
                  </div>
                  <Badge 
                    size="xs" 
                    variant={item.internship.is_mandatory === 1 ? "warning" : "neutral"} 
                    label={item.internship.is_mandatory === 1 ? "En cours" : "Passé"} 
                  />
                </div>

                {/* Content grid in Element: Value format */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Left Column */}
                  <div className="space-y-3">
                    <div className="bg-background rounded-md p-3 border border-border">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2">Identification</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                        Code Stage: <span className="text-sm font-semibold text-foreground">{item.internship.internship_code}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        Type: 
                        <span className="text-sm font-semibold text-foreground">{item.internship.internship_type_code}</span>
                      </p>
                    </div>
                    
                    <div className="bg-background rounded-md p-3 border border-border">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2">Structure</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                        Curriculum: <span className="text-sm font-semibold text-foreground">{item.curriculum.curriculum_name}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        Niveau: <span className="text-sm font-semibold text-foreground">{item.curriculum.study_level}</span>
                      </p>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-3">
                    <div className="bg-background rounded-md p-3 border border-border">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2">Contexte Académique</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                        Année: <span className="text-sm font-semibold text-foreground">{item.academic_year.label}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        UE: <span className="text-sm font-semibold text-foreground truncate">{item.ue?.course_unit_name || 'N/A'}</span>
                      </p>
                    </div>

                    <div className="bg-background rounded-md p-3 border border-border">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2">Statistiques de Charge</p>
                      <div className="flex gap-4">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          Lieux: <span className="text-sm font-semibold">{item.stats.locations_count}</span>
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          Placements: <span className="text-sm font-semibold">{item.stats.placements_count}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specific sections for objectives and skills */}
                <div className="space-y-3">
                  {item.internship.objectives && item.internship.objectives !== "RAS!" && (
                    <InfoCard
                      compact
                      variant="info"
                      title="Objectifs"
                      value={item.internship.objectives}
                      quote
                      className="text-xs"
                    />
                  )}

                  {item.internship.skills_to_acquire && item.internship.skills_to_acquire !== "RAS!" && (
                    <InfoCard
                      compact
                      variant="success"
                      title="Compétences à acquérir"
                      value={item.internship.skills_to_acquire}
                      className="text-xs"
                    />
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </CompactContentLayout>
</div>
        </div>
      </div>

      {/* Dialogs génériques */}
      <ConfirmActionDialog
        open={deactivateDialogOpen}
        onOpenChange={setDeactivateDialogOpen}
        onConfirm={() => {handleDeactivate(userDetail.user_code)}}
        title={userDetail.status_code === 'ACTIVE' ? "Désactiver l'utilisateur" : "Activer l'utilisateur"}
        description={`"Êtes-vous sûr de vouloir ${userDetail.status_code === 'ACTIVE' ? 'désactiver' : 'activer'}  cet utilisateur ? Cette action peut être annulée ultérieurement."`}
        confirmLabel={userDetail.status_code === 'ACTIVE' ? "Désactiver" : "Activer"}
        cancelLabel="Annuler"
        variant={userDetail.status_code === 'ACTIVE' ? 'danger' : 'success'}
        loading={processing}
        loadingText="Désactivation..."
      />

      <ConfirmActionDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => {handleDelete(userDetail.user_code)}}
        title="Supprimer définitivement l'utilisateur"
        description="Cette action est irréversible. Toutes les données associées à cet utilisateur seront définitivement supprimées. Êtes-vous absolument sûr ?"
        confirmLabel="Supprimer définitivement"
        cancelLabel="Annuler"
        variant="danger"
        loading={processing}
        loadingText="Suppression..."
      />

      <DialogUpdateUser 
        open={updateDialogOpen}
        onOpenChange={setUpdateDialogOpen}
        userData={userDetail}
        loading={processing}
        onSave={updateUser}
      />
    </div>
  );
};

export default UserDetailPage;