/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/layout/PageHeader';
import { UIQuestion } from '@/lib/feedbackTransformers';
import { useRouter } from "@bprogress/next/app"; 
import { usePathname, useSearchParams } from 'next/navigation';

// Import custom hooks
import { useFeedbackForms } from '@/hooks/feature/feedback/useFeedbackForms';
import { useFeedbackCampaigns } from '@/hooks/feature/feedback/useFeedbackCampaigns';

// Import Tab Content Components
import { FormsTabContent } from '@/components/features/feedback-system/FormsTabContent';
import { AnalyticsTabContent } from '@/components/features/feedback-system/AnalyticsTabContent';

// Import Dialog Components
import { DialogCreateFeedbackForm } from '@/components/features/feedback-system/modal/DialogCreateFeedbackForm';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import { showToast } from '@/components/ui/showToast';

const FEEDBACK_SYSTEM_TABS = ['forms', 'analytics'] as const;
type FeedbackSystemTabValue = (typeof FEEDBACK_SYSTEM_TABS)[number];
const isFeedbackSystemTabValue = (value: string | null): value is FeedbackSystemTabValue =>
  value !== null && (FEEDBACK_SYSTEM_TABS as readonly string[]).includes(value);

function FeedbackSystemPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<FeedbackSystemTabValue>(() =>
    isFeedbackSystemTabValue(tabParam) ? tabParam : 'forms'
  );

  // Re-sync avec l'URL (back/forward, partage de lien, etc.)
  useEffect(() => {
    setActiveTab(isFeedbackSystemTabValue(tabParam) ? tabParam : 'forms');
  }, [tabParam]);

  const handleTabChange = (value: string) => {
    const nextTab = isFeedbackSystemTabValue(value) ? value : 'forms';
    setActiveTab(nextTab);

    // Eviter des push inutiles quand l'URL est déjà à jour
    if (tabParam === nextTab) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', nextTab);
    router.push(`${pathname ?? '/dashboard/admin/feedback-system'}?${params.toString()}`);
  };

  // Suppression formulaire : modale de confirmation
  const [isDeleteFormDialogOpen, setIsDeleteFormDialogOpen] = useState(false);
  const [formToDeleteCode, setFormToDeleteCode] = useState<string | null>(null);
  const [isDeletingForm, setIsDeletingForm] = useState(false);

  // Duplication formulaire : modale de confirmation
  const [isDuplicateFormDialogOpen, setIsDuplicateFormDialogOpen] = useState(false);
  const [formToDuplicateCode, setFormToDuplicateCode] = useState<string | null>(null);
  const [isDuplicatingForm, setIsDuplicatingForm] = useState(false);

  // Use custom hook for feedback forms
  const {
    formsList,
    targetLevels,
    loading: formsLoading,
    loadSingleForm,
    createForm,
    updateForm,
    deleteForm,
    duplicateForm,
    deleteQuestionMethod
  } = useFeedbackForms();

  // Use custom hook for campaigns
  const {
    campaigns,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    loading: campaignsLoading
  } = useFeedbackCampaigns();
  // Dialog states
  const [showFormModal, setShowFormModal] = useState(false);

  // Editing states
  const [editingFormCode, setEditingFormCode] = useState<string | null>(null);
  const [editingFormData, setEditingFormData] = useState<any>(null);

  // Form handlers
  const handleOpenFormModal = async (formCode?: string) => {
    if (formCode) {
      // Load full form details for editing
      const formDetails = await loadSingleForm(formCode);
      setEditingFormData(formDetails);
      setEditingFormCode(formCode);
    } else {
      setEditingFormData(null);
      setEditingFormCode(null);
    }
    setShowFormModal(true);
  };

  const handleCloseFormModal = () => {
    setShowFormModal(false);
    setEditingFormData(null);
    setEditingFormCode(null);
  };

  const handleSaveForm = async (
    name: string,
    description: string,
    targetLevelCode: string,
    isDefault: boolean,
    questions: UIQuestion[],
    existingQuestions?: UIQuestion[]
  ): Promise<boolean> => {
    if (editingFormCode) {
      return await updateForm(
        editingFormCode,
        name,
        description,
        targetLevelCode,
        isDefault,
        questions,
        existingQuestions || []
      );
    } else {
      return await createForm(name, description, targetLevelCode, isDefault, questions);
    }
  };

  const handleDeleteForm = (formCode: string) => {
    setFormToDeleteCode(formCode);
    setIsDeleteFormDialogOpen(true);
  };

  const handleConfirmDeleteForm = async () => {
    if (!formToDeleteCode) return;
    setIsDeletingForm(true);
    const success = await deleteForm(formToDeleteCode);
    if (success) {
      showToast({
        variant: 'success-solid',
        message: 'Formulaire supprimé',
        description: 'Le formulaire a été supprimé avec succès.',
        position: 'top-center',
      });
    } else {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de supprimer le formulaire.',
        position: 'top-center',
      });
    }
    setIsDeletingForm(false);
    setIsDeleteFormDialogOpen(false);
    setFormToDeleteCode(null);
  };

  const handleDuplicateForm = (formCode: string) => {
    setFormToDuplicateCode(formCode);
    setIsDuplicateFormDialogOpen(true);
  };

  const handleConfirmDuplicateForm = async () => {
    if (!formToDuplicateCode) return;
    setIsDuplicatingForm(true);
    const success = await duplicateForm(formToDuplicateCode);
    if (success) {
      showToast({
        variant: 'success-solid',
        message: 'Formulaire dupliqué',
        description: 'Le formulaire a été dupliqué avec succès.',
        position: 'top-center',
      });
    }
    setIsDuplicatingForm(false);
    setIsDuplicateFormDialogOpen(false);
    setFormToDuplicateCode(null);
  };

  // Campaign handlers
  const handleViewCampaignDetails = (campaign: import('@/types/feedbackTypes').Campaign) => {
    router.push(`/dashboard/admin/feedback-system/${campaign.id}`);
  };

  return (
    <>
      <PageHeader
        title="Système de Feedback"
        description="Plateforme d'évaluation intelligente"
        Icon={MessageSquare}
      >
      </PageHeader>

      <div>
        <Tabs value={activeTab} onValueChange={handleTabChange} className="px-2 md:px-4 -mt-2">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1 shadow-sm h-auto w-full mt-6 mb-2 grid grid-cols-2 gap-0">
            <TabsTrigger
              value="analytics"
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
            >
              <span className="truncate text-center">Analytics</span>
            </TabsTrigger>
            <TabsTrigger
              value="forms"
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
            >
              <span className="truncate text-center">Configuration</span>
            </TabsTrigger>
            {/* <TabsTrigger
              value="campaigns"
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
            >
              <span className="truncate text-center">Campagnes</span>
            </TabsTrigger> */}
          </TabsList>
          <TabsContent value="analytics">
            <AnalyticsTabContent
              campaigns={campaigns}
              onViewDetails={handleViewCampaignDetails}
            />
          </TabsContent>

          {/* Forms Tab */}
          <TabsContent value="forms">
            <FormsTabContent
              forms={formsList}
              onEdit={handleOpenFormModal}
              onDuplicate={handleDuplicateForm}
              onDelete={handleDeleteForm}
              onCreateNew={() => handleOpenFormModal()}
              loading={formsLoading}
            />
          </TabsContent>

          {/* Campaigns Tab
          <TabsContent value="campaigns">
            <CampaignsTabContent
              campaigns={campaigns}
              loading={campaignsLoading}
              onViewDetails={handleViewCampaignDetails}
            />
          </TabsContent> */}

          {/* Analytics Tab */}
        </Tabs>
      </div>

      {/* Dialogs */}
      <DialogCreateFeedbackForm
        open={showFormModal}
        onOpenChange={handleCloseFormModal}
        onSave={handleSaveForm}
        editingForm={editingFormData}
        targetLevels={targetLevels}
        onDeleteQuestion={deleteQuestionMethod}
      />
      <ConfirmActionDialog
        open={isDeleteFormDialogOpen}
        onOpenChange={(open) => {
          if (!open) setFormToDeleteCode(null);
          setIsDeleteFormDialogOpen(open);
        }}
        onConfirm={handleConfirmDeleteForm}
        title="Supprimer le formulaire"
        description={
          formToDeleteCode
            ? `Êtes-vous sûr de vouloir supprimer "${formsList.find((f) => f.form_code === formToDeleteCode)?.title ?? formToDeleteCode}" ? Cette action est irréversible.`
            : ''
        }
        variant="danger"
        confirmLabel="Supprimer"
        loading={isDeletingForm}
        loadingText="Suppression..."
      />
      <ConfirmActionDialog
        open={isDuplicateFormDialogOpen}
        onOpenChange={(open) => {
          if (!open) setFormToDuplicateCode(null);
          setIsDuplicateFormDialogOpen(open);
        }}
        onConfirm={handleConfirmDuplicateForm}
        title="Dupliquer le formulaire"
        description={
          formToDuplicateCode
            ? `Voulez-vous dupliquer le formulaire "${formsList.find((f) => f.form_code === formToDuplicateCode)?.title ?? formToDuplicateCode}" ? Une copie sera créée.`
            : ''
        }
        variant="info"
        confirmLabel="Dupliquer"
        loading={isDuplicatingForm}
        loadingText="Duplication..."
      />
    </>
  );
}

export default function FeedbackSystemPageWrapper() {
  return (
    <Suspense>
      <FeedbackSystemPage />
    </Suspense>
  );
}