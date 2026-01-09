"use client";

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge'; 
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mail, Briefcase, UserPlus, Clock, DollarSign, FileText, AlertCircle, 
  Calendar, Award, Download, CheckCircle2, XCircle, MessageSquare, Zap,
  Phone, GraduationCap, Users,
  Sparkles,
  RefreshCcw,
  Ban,
  ClipboardCheck,
  LucideIcon,
  VenetianMask
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';
import { Textarea } from '@/components/ui/textarea';
import { useTeacherApplicationDetail } from '@/hooks/recrutement/useCandidateData';
import { application_statuses } from '@/constant';
import { ReviewTeacherApplicationPayload, UpdateApplicationStatePayload } from '@/types/candidateTypes';
import { reviewTeacherApplication, convertTeacherApplication, updateTeacherApplicationState } from '@/actions/candidateAction'; 
import { showToast } from '@/components/ui/showToast';
import DialogCreateReview from '@/components/features/recrutement/modal/DialogCreateReview';
import DialogUpdateAppState from '@/components/features/recrutement/modal/DialogUpdateAppState';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import CandidatureViewDetailSkeleton from '@/components/features/recrutement/modal/CandidatureViewDetailSkeleton';

// Define the shape of a status item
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
export default function ApplicationDetailPage() {
  const params = useParams();
  
  console.log("Page: All URL Params:", params);
  const applicationId = params?.['candidateapplication-id'] as string;
  console.log("Page: Extracted offerCode:", applicationId);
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
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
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
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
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
    } catch (err) {
      showToast({ variant: 'error', message: 'Erreur technique' });
    } finally {
      setIsSubmitting(false);
    }
  };

  
  // Handle Loading State
  if (isLoading) {
  return (
    <div className="container mx-auto px-4 py-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Right side form skeleton (optional later) */}
        <div className="bg-white rounded-3xl shadow-xl p-8 animate-pulse h-[600px]" />

        <CandidatureViewDetailSkeleton />;
      </div>
    </div>
  );
}
// Handle Error State
 if (error || !application) return <div className="p-12 text-center text-red-500">{error}</div>;


  // Handle Error State
  // if (error || !application) {
  //   return (
  //     <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
  //       <div className="bg-red-50 border border-red-100 p-8 rounded-2xl max-w-md shadow-sm">
  //          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
  //          <h3 className="text-xl font-bold text-red-900 mb-2">Erreur!</h3>
  //          <p className="text-red-700 mb-6">{error || "Candidature introuvable"}</p>
  //          <Button onClick={() => refresh()} variant="outline">Réessayer</Button>
  //       </div>
  //     </div>
  //   );
  // }


  // 2. Logic to get the configuration based on the status code
  const statusKey = application.application_status_code;

  const statusInfo = (applicationStatusConfig as Record<string, any>)[statusKey] || { 
    label: statusKey, 
    color: "bg-slate-100 text-slate-600 border-slate-200",
    icon: AlertCircle 
  };

  const StatusIcon = statusInfo.icon;
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Dossier du Candidat" 
        description={`${application.applicant_first_name} ${application.applicant_last_name}`} 
        backUrl='/dashboard/admin/recrutement/' 
        backLabel='Retour'
      />

      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto"> 
        {/* Main Header Card */}
        <Card className="border-2 border-blue-200 bg-white mb-6 shadow-sm overflow-hidden">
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
              <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
                <TabsTrigger value="documents" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                > Documents ({application.documents.length})</TabsTrigger>
                <TabsTrigger value="evaluations" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Award className="w-4 h-4"/> Évaluations ({application.evaluations.length})</TabsTrigger>
                <TabsTrigger value="relatives" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Users className="w-4 h-4"/> Contacts/Proches</TabsTrigger>
                <TabsTrigger value="job_detail" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                ><Zap className="w-4 h-4"/> Détails Offre</TabsTrigger>
              </TabsList>

            {/* Documents Tab */}
            <TabsContent value="documents" className="mt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* {application.documents.map((doc) => (
                  <StatCard
                    key={doc.content_code}
                    title={doc.title}
                    value={doc.type_code.toUpperCase()}
                    icon={FileText}
                    variant="info"
                    compact
                    className="hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-slate-500 truncate">
                        {doc.content_code}
                      </span>

                      <Button
                        size="icon"
                        variant="ghost"
                        asChild
                      >
                        <a
                          href={doc.content_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="w-4 h-4 text-blue-600" />
                        </a>
                      </Button>
                    </div>
                  </StatCard>
                ))} */}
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
        <span className="text-[10px] text-slate-400 truncate">
          Ref: {doc.content_code}
        </span>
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
              <TabsContent value="evaluations" className="mt-4 space-y-4">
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
              <TabsContent value="relatives" className="mt-4 space-y-4">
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
             <TabsContent value="job_detail" className="mt-4 space-y-6">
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
              // compact
            >
            {/* {(application.application_status_code as unknown as string) === (application_statuses.REJECTED as unknown as string) && application.rejection_reason && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="text-xs font-bold text-red-800 uppercase flex items-center gap-2">
                  <AlertCircle className="w-3 h-3" /> Motif du refus
                </h4>
                <p className="text-sm text-red-700 mt-1 italic">
                  "{application.rejection_reason}"
                </p>
              </div>
            )} */}
              <div className="space-y-3">
                 {/* Evaluate */}
                <Button 
                  onClick={() => setIsReviewOpen(true)}
                  className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-md"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  Évaluer le dossier
                </Button>


                {/* Decide Status */}
                <Button 
                  onClick={() => setIsUpdateStatusOpen(true)}
                  className="w-full gap-2 bg-amber-600 hover:bg-amber-700 shadow-md"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Décider du statut
                </Button>

                {/* Convert (Conditional) */}
                <Button 
                  onClick={() => setIsConvertOpen(true)} 
                  disabled={application.application_status_code !== 'APPROVED'}
                  className="w-full gap-2 bg-green-600 hover:bg-green-700 shadow-md disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  Convertir en Enseignant
                </Button>

                <Separator className="my-2" />

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Communication
                  </p>

                  <Button className="w-full justify-start gap-2" variant="outline">
                    <Mail className="w-4 h-4 text-blue-500" />
                    Envoyer un message
                  </Button>

                  <Button className="w-full justify-start gap-2" variant="outline">
                    <Calendar className="w-4 h-4 text-purple-500" />
                    Programmer entretien
                  </Button>
                </div>

              </div>
            </StatCard>
          </div>
        </div>


         <DialogCreateReview 
            open={isReviewOpen}
            onOpenChange={setIsReviewOpen}
            application={application as any}
            onSave={handleSaveReview}
          />

          <DialogUpdateAppState 
            open={isUpdateStatusOpen}
            onOpenChange={setIsUpdateStatusOpen}
            application={application as any}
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

















// "use client";

// import React from 'react';
// import { useParams } from 'next/navigation';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Separator } from '@/components/ui/separator';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { 
//   Mail, Briefcase, UserPlus, Clock, DollarSign, FileText, AlertCircle, 
//   Calendar, Award, Download, CheckCircle2, XCircle, MessageSquare, Zap,
//   Phone, GraduationCap, Users,
//   Sparkles,
//   RefreshCcw,
//   Ban
// } from 'lucide-react';
// import { Avatar } from '@/components/custom-ui/Avatar';
// import PageHeader from '@/layout/PageHeader';
// import StatCard from '@/components/cards/StatCard';
// import { Textarea } from '@/components/ui/textarea';
// import { useTeacherApplicationDetail } from '@/hooks/recrutement/useCandidateData';
// import { application_statuses } from '@/constant';

// // Mapping status to colors
// // Mapping status to colors - Aligned with application_statuses enum
// export const APPLICATION_STATUS_STYLES: Record<string, { label: string, color: string }> = {
  
//   DRAFT: { label: "Brouillon", color: "bg-slate-100 text-slate-600 border-slate-200" },
//   SUBMITTED: { label: "Soumis", color: "bg-amber-100 text-amber-600 border-amber-200" },
//   IN_PROGRESS: { label: "En cours", color: "bg-blue-100 text-blue-600 border-blue-200" },
//   APPROVED: { label: "Approuvée", color: "bg-green-100 text-green-600 border-green-200" },
//   ACCEPTED: { label: "Acceptée", color: "bg-green-100 text-green-600 border-green-200" },
//   REJECTED: { label: "Rejetée", color: "bg-red-100 text-red-600 border-red-200" },
//   CONVERTED: { label: "Convertie", color: "bg-purple-100 text-purple-600 border-purple-200" },
//   CANCELED: { label: "Annulée", color: "bg-gray-100 text-gray-500 border-gray-200" },
// };

// export default function ApplicationDetailPage() {
//   const params = useParams();
  
//   console.log("Page: All URL Params:", params);
//   const applicationId = params?.['candidateapplication-id'] as string;
//   console.log("Page: Extracted offerCode:", applicationId);
//   // Use your custom hook
//   const { data: application, isLoading, error, refresh } = useTeacherApplicationDetail(applicationId);
  
//   // Handle Loading State
//   if (isLoading) {
//     return (
//       <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
//         <p className="text-slate-500 font-medium animate-pulse">Chargement du profil candidat...</p>
//       </div>
//     );
//   }

//   // Handle Error State
//   if (error || !application) {
//     return (
//       <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
//         <div className="bg-red-50 border border-red-100 p-8 rounded-2xl max-w-md shadow-sm">
//            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
//            <h3 className="text-xl font-bold text-red-900 mb-2">Erreur!</h3>
//            <p className="text-red-700 mb-6">{error || "Candidature introuvable"}</p>
//            <Button onClick={() => refresh()} variant="outline">Réessayer</Button>
//         </div>
//       </div>
//     );
//   }
// const statusStyle = APPLICATION_STATUS_STYLES[application.application_status_code] || { 
//     label: application.application_status_code, 
//     color: "bg-slate-100 text-slate-600 border-slate-200" 
//   };
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
//       <PageHeader 
//         title="Dossier du Candidat" 
//         description={`${application.applicant_first_name} ${application.applicant_last_name}`} 
//         backUrl='/dashboard/admin/recrutement/' 
//         backLabel='Retour'
//       />

//       <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto"> 
//         {/* Main Header Card */}
//         <Card className="border-2 border-blue-200 bg-white mb-6 shadow-sm overflow-hidden">
//           <CardContent className="pt-6">
//             <div className="flex flex-col lg:flex-row items-start gap-6">
//               <Avatar
//                 fallback={`${application.applicant_first_name[0]}${application.applicant_last_name[0]}`}
//                 size="xl"
//                 variant="info"
//                 className="shadow-lg border-2 border-white w-24 h-24 text-2xl"
//               />

//               <div className="flex-1 w-full">
//                 <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
//                   <div>
//                     <h2 className="text-2xl font-bold text-slate-900">
//                         {application.applicant_first_name} {application.applicant_last_name}
//                     </h2>
//                     <div className="flex flex-wrap items-center gap-3 mt-1 text-slate-500">
//                       <span className="flex items-center gap-1 text-sm"><Mail className="w-4 h-4"/> {application.applicant_email}</span>
//                       <span className="flex items-center gap-1 text-sm"><Phone className="w-4 h-4"/> {application.phone_number || 'N/A'}</span>
//                     </div>
//                   </div>
//                  <Badge variant="outline" className={`${statusStyle.color} px-4 py-1.5 rounded-2xl text-xs font-bold uppercase shadow-sm`}>
//                     {statusStyle.label}
//                   </Badge>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
//                   <StatCard
//                     title="Poste sollicité"
//                     value={application.job_offer?.job_title || "Poste non spécifié"}
//                     icon={Briefcase}
//                     variant="info"
//                     compact
//                   />
//                   <StatCard
//                     title="Soumis le"
//                     value={new Date(application.submitted_at).toLocaleDateString('fr-FR')}
//                     icon={Calendar}
//                     variant="purple"
//                     compact
//                   />
//                    <StatCard
//                     title="Documents"
//                     value={`${application.documents.length} fichiers`}
//                     icon={FileText}
//                     variant="success"
//                     compact
//                   />
//                   <StatCard
//                     title="Ancienne institution"
//                     value={application.is_from_previous_institution ? "Oui" : "Non"}
//                     icon={GraduationCap}
//                     variant="warning"
//                     compact
//                   />
//                 </div>
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Left Column: Details & Tabs */}
//           <div className="lg:col-span-2 space-y-6">
//             <Tabs defaultValue="documents" className="w-full">
//               <TabsList className="bg-white border border-slate-200 p-1 shadow-sm w-full justify-start overflow-x-auto">
//                 <TabsTrigger value="documents" className="flex gap-2"><FileText className="w-4 h-4"/> Documents</TabsTrigger>
//                 <TabsTrigger value="evaluations" className="flex gap-2"><Award className="w-4 h-4"/> Évaluations ({application.evaluations.length})</TabsTrigger>
//                 <TabsTrigger value="relatives" className="flex gap-2"><Users className="w-4 h-4"/> Contacts/Proches</TabsTrigger>
//                 <TabsTrigger value="job_detail" className="flex gap-2"><Zap className="w-4 h-4"/> Détails Offre</TabsTrigger>
//               </TabsList>

//               {/* Documents Tab */}
//               <TabsContent value="documents" className="mt-4 space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   {application.documents.map((doc) => (
//                     <Card key={doc.content_code} className="hover:border-blue-300 transition-colors">
//                       <CardContent className="p-4 flex items-center justify-between">
//                         <div className="flex items-center gap-3">
//                           <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
//                             <FileText className="w-5 h-5" />
//                           </div>
//                           <div>
//                             <p className="font-semibold text-sm text-slate-900">{doc.title}</p>
//                             <p className="text-xs text-slate-500 uppercase">{doc.type_code}</p>
//                           </div>
//                         </div>
//                         <Button size="icon" variant="ghost" asChild>
//                            <a href={doc.content_url} target="_blank" rel="noopener noreferrer">
//                              <Download className="w-4 h-4 text-blue-600" />
//                            </a>
//                         </Button>
//                       </CardContent>
//                     </Card>
//                   ))}
//                 </div>
//               </TabsContent>

//               {/* Evaluations Tab */}
//               <TabsContent value="evaluations" className="mt-4 space-y-4">
//                 {application.evaluations.length > 0 ? (
//                     application.evaluations.map((evalItem) => (
//                         <Card key={evalItem.evaluation_code} className="border-l-4 border-l-indigo-500">
//                            <CardContent className="p-4">
//                              <div className="flex justify-between items-start mb-2">
//                                 <div className="flex items-center gap-2">
//                                     <Avatar size="sm" fallback={evalItem.evaluator_user.first_name[0]} />
//                                     <div>
//                                         <p className="text-sm font-bold">{evalItem.evaluator_user.first_name} {evalItem.evaluator_user.last_name}</p>
//                                         <p className="text-xs text-slate-500">{new Date(evalItem.created_at).toLocaleDateString()}</p>
//                                     </div>
//                                 </div>
//                                 <Badge className="bg-indigo-600">{evalItem.note} / 100</Badge>
//                              </div>
//                              <p className="text-slate-700 text-sm italic">"{evalItem.comment}"</p>
//                            </CardContent>
//                         </Card>
//                     ))
//                 ) : (
//                     <div className="text-center p-10 bg-white rounded-xl border border-dashed border-slate-300">
//                         <Award className="w-12 h-12 text-slate-300 mx-auto mb-2" />
//                         <p className="text-slate-500">Aucune évaluation pour le moment.</p>
//                     </div>
//                 )}
//               </TabsContent>

//               {/* Relatives Tab */}
//               <TabsContent value="relatives" className="mt-4 space-y-4">
//                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     {application.relatives.map((relative, idx) => (
//                         <Card key={idx}>
//                             <CardContent className="p-4">
//                                 <p className="font-bold text-slate-900">{relative.first_name} {relative.last_name}</p>
//                                 <Badge variant="secondary" className="mb-2">{relative.relationship_type_code}</Badge>
//                                 <div className="space-y-1 text-sm text-slate-600">
//                                     <p className="flex items-center gap-2"><Phone className="w-3 h-3"/> {relative.phone_number}</p>
//                                     {relative.occupation && <p className="flex items-center gap-2"><Briefcase className="w-3 h-3"/> {relative.occupation}</p>}
//                                 </div>
//                             </CardContent>
//                         </Card>
//                     ))}
//                  </div>
//               </TabsContent>

//               {/* Job Detail Tab */}
//               <TabsContent value="job_detail" className="mt-4">
//                 <Card>
//                     <CardHeader><CardTitle className="text-md">À propos de l'offre</CardTitle></CardHeader>
//                     <CardContent className="space-y-4">
//                         <div>
//                             <h4 className="font-bold text-sm text-blue-600">Description</h4>
//                             <p className="text-sm text-slate-600">{application.job_offer?.job_description || "Aucune description"}</p>
//                         </div>
//                         <div>
//                             <h4 className="font-bold text-sm text-blue-600">Exigences</h4>
//                             <p className="text-sm text-slate-600">{application.job_offer.requirements}</p>
//                         </div>
//                     </CardContent>
//                 </Card>
//               </TabsContent>
//             </Tabs>
//           </div>

//           {/* Right Column: Actions Sidebar */}
//           <div className="space-y-4">
//             <Card className="border-2 shadow-sm">
//               <CardHeader className="pb-3"><CardTitle className="text-base">Décision Administrative</CardTitle></CardHeader>
//               <CardContent className="space-y-3">
//                 <Button className="w-full gap-2 bg-green-600 hover:bg-green-700 shadow-md">
//                   <CheckCircle2 className="w-4 h-4" /> Accepter la candidature
//                 </Button>
//                 <Button variant="destructive" className="w-full gap-2 shadow-md">
//                   <XCircle className="w-4 h-4" /> Refuser la candidature
//                 </Button>

//                 <Separator className="my-2" />

//                 <div className="space-y-2">
//                     <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Communication</p>
//                     <Button className="w-full justify-start gap-2" variant="outline">
//                       <Mail className="w-4 h-4 text-blue-500" /> Envoyer un message
//                     </Button>
//                     <Button className="w-full justify-start gap-2" variant="outline">
//                       <Calendar className="w-4 h-4 text-purple-500" /> Programmer entretien
//                     </Button>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="border-2 shadow-sm bg-slate-50/50">
//               <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><MessageSquare className="w-4 h-4 text-indigo-500"/> Notes internes</CardTitle></CardHeader>
//               <CardContent className="space-y-3">
//                 <Textarea 
//                   placeholder="Écrivez une note sur ce candidat..." 
//                   className="bg-white"
//                   rows={4}
//                 />
//                 <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Enregistrer la note</Button>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }