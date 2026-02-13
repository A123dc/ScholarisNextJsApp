"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge'; 
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, Briefcase, UserPlus, Clock, DollarSign, FileText, AlertCircle, 
  Calendar, Award, Download, CheckCircle2, XCircle, Zap,
  Phone, GraduationCap, Users,
  Sparkles,
  RefreshCcw,
  ClipboardCheck,
  LucideIcon,
  VenetianMask
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';
import { useTeacherApplicationDetail } from '@/hooks/recrutement/useCandidateData';
import { application_statuses } from '@/constant';
import { ReviewTeacherApplicationPayload, UpdateApplicationStatePayload, TeacherApplicationDetail, ICandidatureItem } from '@/types/candidateTypes';
import { reviewTeacherApplication, convertTeacherApplication, updateTeacherApplicationState } from '@/actions/candidateAction'; 
import { showToast } from '@/components/ui/showToast';
import DialogCreateReview from '@/components/features/recrutement/modal/DialogCreateReview';
import DialogUpdateAppState from '@/components/features/recrutement/modal/DialogUpdateAppState';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import CandidatureViewDetailSkeleton from '@/components/features/recrutement/modal/CandidatureViewDetailSkeleton';

interface StatusStyle {
  label: string;
  color: string;
  icon: LucideIcon;
}

export const applicationStatusConfig: Record<string, StatusStyle> = {
  [application_statuses.SUBMITTED]: { label: 'Reçue', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Clock },
  [application_statuses.IN_PROGRESS]: { label: 'En cours', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Sparkles },
  [application_statuses.APPROVED]: { label: 'Approuvée', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 },
  [application_statuses.REJECTED]: { label: 'Refusée', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
  [application_statuses.DRAFT]: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: FileText },
  [application_statuses.CONVERTED]: { label: 'Convertie', color: 'bg-indigo-100 text-indigo-800 border-indigo-200', icon: UserPlus },
};

// Helper function to convert TeacherApplicationDetail to ICandidatureItem
const convertToCandidatureItem = (app: TeacherApplicationDetail): ICandidatureItem => ({
  application_code: app.application_code,
  applicant_email: app.applicant_email,
  applicant_last_name: app.applicant_last_name,
  applicant_first_name: app.applicant_first_name,
  job_offer_code: app.job_offer_code,
  application_status_code: app.application_status_code,
  submitted_at: app.submitted_at,
  processed_at: app.processed_at,
  rejection_reason: app.rejection_reason,
  is_from_previous_institution: app.is_from_previous_institution,
  application_data: app.application_data,
  phone_number: app.phone_number,
  gender: app.gender as 'MALE' | 'FEMALE',
  job_offer: app.job_offer,
});

export default function ApplicationDetailPage() {
  const params = useParams();
  const applicationId = params?.['candidateapplication-id'] as string;
  // Use your custom hook
  const { data: application, isLoading, error, refresh } = useTeacherApplicationDetail(applicationId);

  // --- State for Modals ---
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isUpdateStatusOpen, setIsUpdateStatusOpen] = useState(false);

  // --- Helper for Gender Labels ---
  const getGenderLabel = (gender: string) => {
    if (gender === 'MALE') return 'Masculin';
    if (gender === 'FEMALE') return 'Féminin';
    return gender;
  };

  // --- Action Handlers ---
  const handleSaveUpdateStatus = async (appCode: string, data: UpdateApplicationStatePayload) => {
    try {
      const result = await updateTeacherApplicationState(appCode, data);
      if (result.code === "success") {
        showToast({ variant: 'success', message: 'Statut mis à jour' });
        await refresh();
        setIsUpdateStatusOpen(false);
      } else {
        showToast({ variant: 'error', message: 'Erreur', description: result.error || "Échec." });
      }
    } catch (err: unknown) {
      showToast({ variant: 'error', message: 'Erreur technique', description: err instanceof Error ? err.message : 'Une erreur est survenue' });
    }
  };

  const handleSaveReview = async (data: ReviewTeacherApplicationPayload) => {
    if (!application) return;
    try {
      const result = await reviewTeacherApplication(application.application_code, data);
      if (result.code === "success") {
        setIsReviewOpen(false);
        showToast({ variant: 'success', message: 'Évaluation enregistrée' });
        await refresh(); 
      }
    } catch (err: unknown) {
      showToast({ variant: 'error', message: 'Erreur technique', description: err instanceof Error ? err.message : 'Une erreur est survenue' });
    }
  };

  const handleConvertConfirm = async () => {
    if (!application) return;
    setIsSubmitting(true);
    try {
      const result = await convertTeacherApplication(application.application_code);
      if (result.code === "success") {
        showToast({ variant: 'success', message: 'Conversion réussie' });
        await refresh();
        setIsConvertOpen(false);
      }
    } catch (err: unknown) {
      showToast({ variant: 'error', message: 'Erreur technique', description: err instanceof Error ? err.message : 'Une erreur est survenue' });
    } finally {
      setIsSubmitting(false);
    }
  };

  
  // Handle Loading State
  if (isLoading) {
    return <CandidatureViewDetailSkeleton />;
  }
  // Handle Error State
  if (error || !application) return <div className="p-12 text-center text-red-500">{error}</div>;




  // 2. Logic to get the configuration based on the status code
  const statusKey = application.application_status_code;

  const statusInfo = (applicationStatusConfig as Record<string, StatusStyle>)[statusKey] || { 
    label: statusKey, 
    color: "bg-slate-100 text-slate-600 border-slate-200",
    icon: AlertCircle 
  };

  return (
    <div>
      <PageHeader 
        title="Dossier du Candidat" 
        description={`${application.applicant_first_name} ${application.applicant_last_name}`} 
        backUrl='/dashboard/admin/recrutement/' 
        backLabel='Retour'
      />

      <div className="p-2 sm:p-4"> 
        {/* Main Header Card */}
        <Card className=" bg-white mb-6 shadow-sm overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row items-start gap-6">
              <Avatar
                fallback={`${application.applicant_first_name[0]}${application.applicant_last_name[0]}`}
                size="xl"
                variant="info"
                className="shadow-lg border-2 border-white w-24 h-24 text-2xl"
              />

              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                        {application.applicant_first_name} {application.applicant_last_name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-slate-500">
                      <span className="flex items-center gap-1 text-sm"><Mail className="w-4 h-4"/> {application.applicant_email}</span>
                      <span className="flex items-center gap-1 text-sm"><Phone className="w-4 h-4"/> {application.phone_number || 'N/A'}</span>
                      <span className="flex items-center gap-1 text-sm bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                         <VenetianMask className="w-3.5 h-3.5"/> {getGenderLabel(application.gender)}
                      </span>
                    
                    </div>
                  </div>
                  {/* 3. Updated Badge with Dynamic Icon and Color */}
                  <Badge 
                    size="sm"
                    value={application.application_status_code} 
                    label={statusInfo.label}
                    icon={statusInfo.icon}
                    className="min-w-[140px] justify-center uppercase font-bold shadow-sm rounded-2xl"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <StatCard
                    title="Poste sollicité"
                    value={application.job_offer?.job_title || "Poste non spécifié"}
                    icon={Briefcase}
                    variant="info"
                    compact
                  />
                  <StatCard
                    title="Soumis le"
                    value={new Date(application.submitted_at).toLocaleDateString('fr-FR')}
                    icon={Calendar}
                    variant="purple"
                    compact
                  />
                  <StatCard 
                    title="Remunération" 
                    value={application.job_offer?.remuneration ? `${application.job_offer.remuneration.toLocaleString()} CFA` : 'N/A'} 
                    icon={DollarSign} 
                    variant="success" 
                    compact
                   />
                  <StatCard
                    title="Ancienne institution"
                    value={application.is_from_previous_institution ? "Oui" : "Non"}
                    icon={GraduationCap}
                    variant="warning"
                    compact
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Details & Tabs */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="documents" className="w-full">
              <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full my-0 overflow-x-auto">
                <TabsTrigger value="documents" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"> Documents ({application.documents.length})</TabsTrigger>
                <TabsTrigger value="evaluations" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Award className="w-4 h-4"/> Évaluations ({application.evaluations.length})</TabsTrigger>
                <TabsTrigger value="relatives" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Users className="w-4 h-4"/> Contacts/Proches</TabsTrigger>
                <TabsTrigger value="job_detail" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Zap className="w-4 h-4"/> Détails Offre</TabsTrigger>
              </TabsList>

              {/* Documents Tab */}
              <TabsContent value="documents">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Inside the Documents Tab mapping */}
                  {application.documents.map((doc) => (
                    <StatCard
                      key={doc.content_code}
                      title={doc.title}
                      value={doc.type_code.toUpperCase()}
                      icon={FileText}
                      variant="info"
                      compact
                    >
                      <div className="flex flex-col gap-1 mt-1">
                        {/* ADDED DESCRIPTION HERE */}
                        {doc.description && (
                          <p className="text-xs text-slate-600 font-medium">
                            {doc.description}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <Button size="icon" variant="ghost" className="h-7 w-7" asChild>
                            <a href={doc.content_url} target="_blank" rel="noopener noreferrer">
                              <Download className="w-4 h-4 text-blue-600" />
                            </a>
                          </Button>
                        </div>
                      </div>
                    </StatCard>
                  ))}
                </div>
              </TabsContent>

              {/* Evaluations Tab */}
              <TabsContent value="evaluations">
                {application.evaluations.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {application.evaluations.map((evalItem) => (
                      <StatCard
                        key={evalItem.evaluation_code}
                        title={`${evalItem.evaluator_user.first_name} ${evalItem.evaluator_user.last_name}`}
                        value={`${evalItem.note} / 100`}
                        icon={Award}
                         variant={evalItem.note >= 50 ? "success" : "danger"} 
                        compact
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-slate-500">
                            {new Date(evalItem.created_at).toLocaleDateString()}
                          </span>
                          <p className="text-xs italic text-slate-600 line-clamp-2">
                            “{evalItem.comment}”
                          </p>
                        </div>
                      </StatCard>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-10 bg-white rounded-xl border border-dashed border-slate-300">
                    <Award className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-slate-500">Aucune évaluation pour le moment.</p>
                  </div>
                )}
               
              </TabsContent>

              {/* Relatives Tab */}
              <TabsContent value="relatives">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {application.relatives.map((relative, idx) => (
                    <StatCard
                      key={idx}
                      title={`${relative.first_name} ${relative.last_name}`}
                      value={(relative.relationship_type_code ?? 'N/A').toUpperCase()}
                      icon={Users}
                      variant="info"
                      compact
                    >
                      <div className="space-y-1 text-xs text-slate-600">
                        <p className="flex items-center gap-2">
                          <Phone className="w-3 h-3" />
                          {relative.phone_number}
                        </p>

                        {relative.occupation && (
                          <p className="flex items-center gap-2">
                            <Briefcase className="w-3 h-3" />
                            {relative.occupation}
                          </p>
                        )}
                      </div>
                    </StatCard>
                  ))}
                </div>
              </TabsContent>

              {/* UPDATED JOB DETAIL TAB */}
             <TabsContent value="job_detail">
                <StatCard
                  title="À propos de l'offre d'emploi"
                  value={application.job_offer?.job_title ?? 'Offre'}
                  icon={FileText}
                  variant="info"
                  // compact
                >
                  <div className="space-y-6">

                    {/* KEY INFO GRID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      <StatCard
                        title="Date de publication"
                        value={
                          application.job_offer?.published_at
                            ? new Date(application.job_offer.published_at).toLocaleDateString()
                            : 'N/A'
                        }
                        icon={Calendar}
                        variant="neutral"
                        compact
                      />

                      <StatCard
                        title="Date limite"
                        value={
                          application.job_offer?.deadline
                            ? new Date(application.job_offer.deadline).toLocaleDateString()
                            : 'N/A'
                        }
                        icon={Calendar}
                        variant="danger"
                        compact
                      />

                      <StatCard
                        title="Type de contrat"
                        value={application.job_offer?.contract_type_code ?? 'N/A'}
                        icon={Briefcase}
                        variant="purple"
                        compact
                      />
                    </div>

                    {/* <Separator /> */}

                    {/* DESCRIPTION */}
                    <div>
                      <h4 className="font-bold text-sm flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Description du poste
                      </h4>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {application.job_offer?.job_description || 'Aucune description'}
                      </p>
                    </div>

                    {/* REQUIREMENTS */}
                    <div>
                      <h4 className="font-bold text-sm  flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Exigences & Compétences
                      </h4>
                      <p className="text-sm text-slate-600">
                        {application.job_offer?.requirements || 'Non spécifiées'}
                      </p>
                    </div>

                  </div>
                </StatCard>
              </TabsContent>

            </Tabs>
          </div>

          {/* Right Column: ACTIONS SIDEBAR (Now functional) */}     
          <div className="space-y-4">
            <StatCard
              title="Décision Administrative"
              value={application.application_status_code}
              icon={ClipboardCheck}
              variant="warning"
              className="shadow-sm"
            >
              <div className="space-y-3 flex flex-col">
                 {/* Evaluate */}
                <Button 
                  onClick={() => setIsReviewOpen(true)}
                  variant={'neutral'}
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Évaluer le dossier
                </Button>


                {/* Decide Status */}
                <Button 
                  onClick={() => setIsUpdateStatusOpen(true)}
                  variant={'info'}
                >
                  <RefreshCcw className="w-4 h-4" />
                  Décider du statut
                </Button>

                {/* Convert (Conditional) */}
                <Button 
                  onClick={() => setIsConvertOpen(true)} 
                  disabled={application.application_status_code !== 'APPROVED'}
                  variant="success"
                >
                  <UserPlus className="w-4 h-4" />
                  Convertir en Enseignant
                </Button>

              </div>
            </StatCard>
          </div>
        </div>


         <DialogCreateReview 
            open={isReviewOpen}
            onOpenChange={setIsReviewOpen}
            application={application ? convertToCandidatureItem(application) : null}
            onSave={handleSaveReview}
          />

          <DialogUpdateAppState 
            open={isUpdateStatusOpen}
            onOpenChange={setIsUpdateStatusOpen}
            application={application ? convertToCandidatureItem(application) : null}
            onSave={handleSaveUpdateStatus}
          />

          <ConfirmActionDialog
            open={isConvertOpen}
            onOpenChange={setIsConvertOpen}
            onConfirm={handleConvertConfirm}
            loading={isSubmitting}
            variant="success"
            title="Convertir en Enseignant"
            description={`Êtes-vous sûr de vouloir convertir ${application.applicant_first_name} en enseignant ?`}
            confirmLabel="Convertir"
            loadingText="Conversion..."
          />
      </div>
    </div>
  );
}