/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Download, Users, Mail, Phone, MapPin, CheckCircle2, XCircle, Star, Sparkles, Video, Eye, MoreHorizontal, FileText, ArrowUpRight, Clock, DollarSign, GraduationCap, MessageSquare, Linkedin, Calendar, Target, TrendingUp } from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/custom-ui/Avatar';
import ContentLayout from '@/layout/ContentLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';

// Import de type pour l'Application (Doit être défini dans un fichier de type global ou JobOffersTab, exemple de structure minimale)
// NOTE: L'import 'Application' de '@/app/(admin)/dashboard/admin/recrutement/page' a été supprimé
// J'ai recréé un type minimal ici pour que le code compile, mais il devrait être déplacé.
export interface Evaluation {
  evaluator: string;
  evaluatorRole: string;
  score: number;
  date: string;
  comment: string;
  criteria?: { name: string; score: number }[];
}

export interface Interview {
  type: 'téléphonique' | 'visioconférence' | 'physique';
  date: string;
  interviewer: string;
  notes: string;
  rating: number;
}

export type ApplicationStatus = 'new' | 'preselected' | 'interview' | 'accepted' | 'rejected';

export interface Application {
  id: string;
  candidateName: string;
  jobTitle: string;
  status: ApplicationStatus;
  score: number;
  experience: string;
  submittedAt: string;
  candidateEmail: string;
  candidatePhone: string;
  location: string;
  salaryExpectation?: number;
  linkedin?: string;
  coverLetter?: string;
  currentPosition?: string;
  education?: string;
  availabilityDate?: string;
  skills?: string[];
  portfolio?: string;
  evaluations?: Evaluation[];
  interviews?: Interview[];
}

// Dialog pour les détails de la candidature
const ApplicationDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: Application | null; applicationStatusConfig: any }> = ({ open, onOpenChange, application, applicationStatusConfig }) => {
  if (!application) return null;

  // Utiliser une configuration de statut par défaut si l'application.status n'est pas dans la config (Sécurité)
  const statusConfig = applicationStatusConfig[application.status] || { label: 'Inconnu', color: 'bg-gray-100 text-gray-800', icon: XCircle };
  const StatusIcon = statusConfig.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-[900px] max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-3">
                 <Avatar fallback={application.candidateName} size="xl" variant="info" className="shadow-lg" />
                 {application.candidateName}
              </DialogTitle>
              <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                <span className="font-semibold text-blue-600">{application.jobTitle}</span> - Candidature reçue le {new Date(application.submittedAt).toLocaleDateString('fr-FR')}
              </DialogDescription>
            </div>
            <Badge className={`${statusConfig.color} px-3 py-1.5 flex items-center gap-1.5`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {statusConfig.label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
          {/* Score et Profil Résumé */}
          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-1 border-r pr-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Score d'Évaluation</h3>
                  <div className="flex items-center space-x-3">
                    <Progress value={application.score} className="h-2 flex-1" />
                    <span className="font-bold text-lg text-blue-600">{application.score}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Basé sur les critères du poste.</p>
                </div>
                <div className="col-span-2 space-y-3">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-gray-500" />{application.location || 'Non spécifié'}</span>
                    <span className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-gray-500" />{application.experience || 'N/A'} d'expérience</span>
                    <span className="flex items-center gap-2 text-sm"><DollarSign className="w-4 h-4 text-gray-500" />{application.salaryExpectation ? application.salaryExpectation.toLocaleString() + ' XAF/an' : 'Non spécifié'}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <a href={`mailto:${application.candidateEmail}`} className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Mail className="w-4 h-4" />{application.candidateEmail}</a>
                    <a href={`tel:${application.candidatePhone}`} className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Phone className="w-4 h-4" />{application.candidatePhone}</a>
                    {application.linkedin && <a href={application.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Linkedin className="w-4 h-4" />LinkedIn</a>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Onglets Candidature Détaillée */}
          <Tabs defaultValue="overview">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Résumé</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="evaluations">Évaluations ({application.evaluations?.length || 0})</TabsTrigger>
              <TabsTrigger value="interviews">Entretiens ({application.interviews?.length || 0})</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4 space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-purple-600" />Lettre de Motivation</CardTitle></CardHeader>
                <CardContent className="pt-6"><p className="text-base italic text-gray-700">{application.coverLetter || 'Non fournie.'}</p></CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GraduationCap className="w-5 h-5 text-orange-600" />Formation & Expérience</CardTitle></CardHeader>
                <CardContent className="pt-6 space-y-3">
                  <p><span className="font-semibold">Poste actuel:</span> {application.currentPosition || 'N/A'}</p>
                  <p><span className="font-semibold">Formation:</span> {application.education || 'N/A'}</p>
                  <p><span className="font-semibold">Disponibilité:</span> {application.availabilityDate ? new Date(application.availabilityDate).toLocaleDateString('fr-FR') : 'Immédiate'}</p>
                  <Separator />
                  <p className="font-semibold mb-2">Compétences clés:</p>
                  <div className="flex flex-wrap gap-2">
                    {application.skills && application.skills.length > 0 ? application.skills.map((skill, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-blue-100 text-blue-800">{skill}</Badge>
                    )) : <p className="text-sm text-muted-foreground">Aucune compétence clé spécifiée.</p>}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4 space-y-4">
              <Card>
                <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Download className="w-5 h-5 text-green-600" />Documents</CardTitle></CardHeader>
                <CardContent className="pt-6 flex flex-wrap gap-4">
                  <Button variant="outline" className="gap-2 text-green-600 border-green-600 hover:bg-green-50">
                    <FileText className="w-4 h-4" /> Télécharger CV
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <FileText className="w-4 h-4" /> Dossier de Candidature
                  </Button>
                  {application.portfolio && (
                    <a href={application.portfolio} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="gap-2 text-blue-600 border-blue-600 hover:bg-blue-50">
                        <ArrowUpRight className="w-4 h-4" /> Voir Portfolio
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="evaluations" className="mt-4 space-y-4">
              {application.evaluations && application.evaluations.length > 0 ? (
                application.evaluations.map((evalItem, index) => (
                  <Card key={index} className="border-l-4 border-l-purple-500">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center justify-between">
                        Évaluation par {evalItem.evaluator} ({evalItem.evaluatorRole})
                        <Badge className="bg-purple-100 text-purple-800 text-base font-bold">Score: {evalItem.score}%</Badge>
                      </CardTitle>
                      <CardDescription>Évalué le {new Date(evalItem.date).toLocaleDateString('fr-FR')}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3">
                      <p className="font-semibold">Commentaire:</p>
                      <blockquote className="border-l-4 pl-4 italic text-gray-700">{evalItem.comment}</blockquote>
                      <Separator />
                      <p className="font-semibold mb-2">Critères détaillés:</p>
                      <div className="grid grid-cols-2 gap-4">
                        {evalItem.criteria?.map((c, i) => (
                          <div key={i} className="flex items-center justify-between text-sm">
                            <span className="font-medium">{c.name}</span>
                            <Badge className="bg-slate-100 text-slate-700">{c.score}%</Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">Aucune évaluation enregistrée pour cette candidature.</p>
              )}
            </TabsContent>

            <TabsContent value="interviews" className="mt-4 space-y-4">
              {application.interviews && application.interviews.length > 0 ? (
                application.interviews.map((interview, index) => (
                  <Card key={index} className="border-l-4 border-l-yellow-500">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center justify-between">
                        Entretien {index + 1} ({interview.type.charAt(0).toUpperCase() + interview.type.slice(1)})
                        {interview.rating > 0 && <Badge className="bg-yellow-100 text-yellow-800 text-base font-bold">Note: {interview.rating}/10</Badge>}
                      </CardTitle>
                      <CardDescription>Prévu/Réalisé le {new Date(interview.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} avec {interview.interviewer}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3">
                      <p className="font-semibold">Notes:</p>
                      <blockquote className="border-l-4 pl-4 italic text-gray-700">{interview.notes}</blockquote>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">Aucun entretien planifié pour cette candidature.</p>
              )}
            </TabsContent>

          </Tabs>

        </div>

        <DialogFooter className="p-6 md:p-6 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
          <Button variant="outline" className="gap-2 text-red-600 border-red-600 hover:bg-red-50">
            <XCircle className="w-4 h-4" /> Refuser
          </Button>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
            <Button className="gap-2 bg-green-600 hover:bg-green-700">
              <CheckCircle2 className="w-4 h-4" /> Accepter et Offrir
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


// Composant principal de l'onglet Candidatures
const ApplicationJobTab: React.FC<{ initialApplications: Application[]; applicationStatusConfig: any }> = ({ initialApplications, applicationStatusConfig }) => {
  // initialApplications est désormais un tableau vide passé depuis RecruitmentPage
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [actionType, setActionType] = useState<'preselect' | 'interview' | 'reject' | 'accept' | null>(null);

  const handleOpenApplicationDetail = (app: Application) => {
    setSelectedApplication(app);
    setIsDetailOpen(true);
  };

  const handleAction = (app: Application, action: 'preselect' | 'interview' | 'reject' | 'accept') => {
    setSelectedApplication(app);
    setActionType(action);
    setIsConfirmOpen(true);
  };

  const confirmAction = () => {
    if (!selectedApplication || !actionType) return;

    let newStatus: ApplicationStatus = selectedApplication.status;
    switch (actionType) {
      case 'preselect':
        newStatus = 'preselected';
        break;
      case 'interview':
        newStatus = 'interview';
        break;
      case 'accept':
        newStatus = 'accepted';
        break;
      case 'reject':
        newStatus = 'rejected';
        break;
    }

    setApplications(applications.map(a => (a.id === selectedApplication.id ? { ...a, status: newStatus } : a)));
    // Logique pour appeler l'API de mise à jour du statut
    console.log(`Mise à jour du statut de ${selectedApplication.candidateName} vers ${newStatus}`);
    
    setIsConfirmOpen(false);
    setSelectedApplication(null);
    setActionType(null);
  };

  const columns: TableColumn<Application>[] = useMemo(() => [
    {
      key: 'candidateName',
      label: 'Candidat',
      render: (app) => (
        <div className="flex items-center gap-3">
           <Avatar 
             fallback={app.candidateName} 
             size='md' 
             variant='info'
             className="hidden md:flex"
            />
          <div className="font-semibold text-slate-800 cursor-pointer hover:text-blue-600" onClick={() => handleOpenApplicationDetail(app)}>
            {app.candidateName}
            <div className="text-xs text-muted-foreground">{app.jobTitle}</div>
          </div>
        </div>
      ),
      isSortable: true,
      minWidth: '250px'
    },
    {
      key: 'status',
      label: 'Statut',
      render: (app) => {
        const config = applicationStatusConfig[app.status] || { label: 'Inconnu', color: 'bg-gray-100 text-gray-800', icon: XCircle };
        const StatusIcon = config.icon;
        return (
          <Badge className={`${config.color} px-2 py-1 flex items-center justify-center gap-1.5 min-w-[120px]`}>
            <StatusIcon className="w-3 h-3" />
            {config.label}
          </Badge>
        );
      },
      isSortable: true,
      minWidth: '130px'
    },
    {
      key: 'score',
      label: 'Score',
      render: (app) => (
        <div className="flex flex-col">
          <span className="font-bold text-blue-600 text-lg">{app.score}%</span>
          <Progress value={app.score} className="h-1.5" />
        </div>
      ),
      isSortable: true,
      align: 'center',
      minWidth: '100px'
    },
    {
      key: 'experience',
      label: 'Expérience',
      render: (app) => (
        <div className="text-sm text-slate-600 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-orange-500" />
          {app.experience}
        </div>
      ),
      isSortable: true,
      minWidth: '120px'
    },
    {
      key: 'submittedAt',
      label: 'Reçue le',
      render: (app) => (
        <div className="text-sm text-muted-foreground">
          {new Date(app.submittedAt).toLocaleDateString('fr-FR')}
        </div>
      ),
      isSortable: true,
      minWidth: '100px'
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (app) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Ouvrir le menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Gérer {app.candidateName}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleOpenApplicationDetail(app)} className="flex items-center gap-2">
              <Eye className="w-4 h-4" /> Voir le profil
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAction(app, 'preselect')} disabled={app.status === 'preselected' || app.status === 'accepted'} className="flex items-center gap-2">
              <Star className="w-4 h-4 text-purple-600" /> Marquer comme Présélectionné
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAction(app, 'interview')} disabled={app.status === 'interview' || app.status === 'accepted'} className="flex items-center gap-2">
              <Video className="w-4 h-4 text-yellow-600" /> Planifier Entretien
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleAction(app, 'accept')} disabled={app.status === 'accepted'} className="flex items-center gap-2 text-green-600 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Accepter
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAction(app, 'reject')} disabled={app.status === 'rejected'} className="flex items-center gap-2 text-red-600">
              <XCircle className="w-4 h-4" /> Refuser
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      minWidth: '80px',
      isSortable: false,
      align: 'right'
    },
  ], [applicationStatusConfig]);

  const confirmActionTexts = {
    preselect: { title: "Confirmer la Présélection", description: `Voulez-vous vraiment marquer la candidature de **${selectedApplication?.candidateName}** comme **Présélectionnée**?` },
    interview: { title: "Confirmer la Mise en Entretien", description: `Voulez-vous vraiment faire passer le statut de **${selectedApplication?.candidateName}** à **En entretien**?` },
    accept: { title: "Confirmer l'Acceptation", description: `Voulez-vous vraiment **accepter** la candidature de **${selectedApplication?.candidateName}**?` },
    reject: { title: "Confirmer le Refus", description: `Voulez-vous vraiment **refuser** la candidature de **${selectedApplication?.candidateName}**?` },
    null: { title: "Confirmer l'action", description: "Voulez-vous vraiment effectuer cette action ?" }
  };

  return (
    <>
      <ContentLayout
         title='Candidatures'
         description='Gérez et évaluez les candidats pour vos postes ouverts'
       >
        {applications.length > 0 ? (
          <ResponsiveTable
            data={applications}
            columns={columns}
            searchKey={["nom", "titre dee poste"]}
          />
        ) : (
          <Card>
             <CardContent className="py-12 flex flex-col items-center justify-center space-y-4">
               <Users className="w-12 h-12 text-slate-400" />
               <h3 className="text-xl font-semibold text-slate-800">Aucune Candidature en Cours</h3>
               <p className="text-muted-foreground text-center">Les candidatures reçues pour vos offres d'emploi apparaîtront ici.</p>
             </CardContent>
          </Card>
        )}
      </ContentLayout>

      {/* Dialogs */}
      <ApplicationDetailDialog
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        application={selectedApplication}
        applicationStatusConfig={applicationStatusConfig}
      />

      <ConfirmActionDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        onConfirm={confirmAction}
        title={confirmActionTexts[actionType || 'null'].title}
        description={confirmActionTexts[actionType || 'null'].description}
        confirmLabel={actionType === 'reject' ? 'Refuser' : actionType === 'accept' ? 'Accepter' : 'Confirmer'}
        variant={actionType === 'reject' ? 'danger' : actionType === 'accept' ? 'success' : 'warning'}
      />
    </>
  );
};

export default ApplicationJobTab;



// /* eslint-disable react/no-unescaped-entities */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import React, { useState, useMemo } from 'react';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// import { Download, Users, Mail, Phone, MapPin, CheckCircle2, XCircle, Star, Sparkles, Video, Eye, MoreHorizontal, FileText, ArrowUpRight, Clock, DollarSign, GraduationCap, MessageSquare, Linkedin, Calendar, Target, TrendingUp } from 'lucide-react';
// import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
// import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Progress } from '@/components/ui/progress';
// import { Separator } from '@/components/ui/separator';
// import { Avatar } from '@/components/custom-ui/Avatar';

// // Import des composants UI utilisés uniquement dans ce fichier pour JobDetailDialog (ou à déplacer)

// import { Application, applicationStatusConfig } from '@/app/(admin)/dashboard/admin/recrutement/page';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@radix-ui/react-tabs';
// import ContentLayout from '@/layout/ContentLayout';

// // Dialog pour les détails de la candidature
// const ApplicationDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: Application | null }> = ({ open, onOpenChange, application }) => {
//   if (!application) return null;

//   const StatusIcon = applicationStatusConfig[application.status].icon;

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-[900px] max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <div className="flex items-center justify-between">
//             <div className="flex-1">
//               <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-3">
//                  <Avatar fallback={application.candidateName} size="xl" variant="info" className="shadow-lg" />
//                 {application.candidateName}
//               </DialogTitle>
//               <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//                 <span className="font-semibold text-blue-600">{application.jobTitle}</span> - Candidature reçue le {new Date(application.submittedAt).toLocaleDateString('fr-FR')}
//               </DialogDescription>
//             </div>
//             <Badge className={`${applicationStatusConfig[application.status].color} px-3 py-1.5 flex items-center gap-1.5`}>
//               <StatusIcon className="w-3.5 h-3.5" />
//               {applicationStatusConfig[application.status].label}
//             </Badge>
//           </div>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
//           {/* Score et Profil Résumé */}
//           <Card className="border-2">
//             <CardContent className="pt-6">
//               <div className="grid grid-cols-3 gap-6">
//                 <div className="col-span-1 border-r pr-6">
//                   <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Score d'Évaluation</h3>
//                   <div className="flex items-center space-x-3">
//                     <Progress value={application.score} className="h-2 flex-1" />
//                     <span className="font-bold text-lg text-blue-600">{application.score}%</span>
//                   </div>
//                   <p className="text-xs text-muted-foreground mt-1">Basé sur les critères du poste.</p>
//                 </div>
//                 <div className="col-span-2 space-y-3">
//                   <div className="flex items-center gap-4">
//                     <span className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-gray-500" />{application.location}</span>
//                     <span className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-gray-500" />{application.experience} d'expérience</span>
//                     <span className="flex items-center gap-2 text-sm"><DollarSign className="w-4 h-4 text-gray-500" />{application.salaryExpectation ? application.salaryExpectation.toLocaleString() + ' XAF/an' : 'Non spécifié'}</span>
//                   </div>
//                   <div className="flex items-center gap-4">
//                     <a href={`mailto:${application.candidateEmail}`} className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Mail className="w-4 h-4" />{application.candidateEmail}</a>
//                     <a href={`tel:${application.candidatePhone}`} className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Phone className="w-4 h-4" />{application.candidatePhone}</a>
//                     {application.linkedin && <a href={application.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline flex items-center gap-1.5 text-sm"><Linkedin className="w-4 h-4" />LinkedIn</a>}
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Onglets Candidature Détaillée */}
//           <Tabs defaultValue="overview">
//             <TabsList className="grid w-full grid-cols-4">
//               <TabsTrigger value="overview">Résumé</TabsTrigger>
//               <TabsTrigger value="documents">Documents</TabsTrigger>
//               <TabsTrigger value="evaluations">Évaluations ({application.evaluations?.length || 0})</TabsTrigger>
//               <TabsTrigger value="interviews">Entretiens ({application.interviews?.length || 0})</TabsTrigger>
//             </TabsList>

//             <TabsContent value="overview" className="mt-4 space-y-4">
//               <Card>
//                 <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-purple-600" />Lettre de Motivation</CardTitle></CardHeader>
//                 <CardContent className="pt-6"><p className="text-base italic text-gray-700">{application.coverLetter || 'Non fournie.'}</p></CardContent>
//               </Card>

//               <Card>
//                 <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GraduationCap className="w-5 h-5 text-orange-600" />Formation & Expérience</CardTitle></CardHeader>
//                 <CardContent className="pt-6 space-y-3">
//                   <p><span className="font-semibold">Poste actuel:</span> {application.currentPosition || 'N/A'}</p>
//                   <p><span className="font-semibold">Formation:</span> {application.education || 'N/A'}</p>
//                   <p><span className="font-semibold">Disponibilité:</span> {application.availabilityDate ? new Date(application.availabilityDate).toLocaleDateString('fr-FR') : 'Immédiate'}</p>
//                   <Separator />
//                   <p className="font-semibold mb-2">Compétences clés:</p>
//                   <div className="flex flex-wrap gap-2">
//                     {application.skills?.map((skill, idx) => (
//                       <Badge key={idx} variant="secondary" className="bg-blue-100 text-blue-800">{skill}</Badge>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             <TabsContent value="documents" className="mt-4 space-y-4">
//               <Card>
//                 <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Download className="w-5 h-5 text-green-600" />Documents</CardTitle></CardHeader>
//                 <CardContent className="pt-6 flex flex-wrap gap-4">
//                   <Button variant="outline" className="gap-2 text-green-600 border-green-600 hover:bg-green-50">
//                     <FileText className="w-4 h-4" /> Télécharger CV
//                   </Button>
//                   <Button variant="outline" className="gap-2">
//                     <FileText className="w-4 h-4" /> Dossier de Candidature
//                   </Button>
//                   {application.portfolio && (
//                     <a href={application.portfolio} target="_blank" rel="noopener noreferrer">
//                       <Button variant="outline" className="gap-2 text-blue-600 border-blue-600 hover:bg-blue-50">
//                         <ArrowUpRight className="w-4 h-4" /> Voir Portfolio
//                       </Button>
//                     </a>
//                   )}
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             <TabsContent value="evaluations" className="mt-4 space-y-4">
//               {application.evaluations && application.evaluations.length > 0 ? (
//                 application.evaluations.map((evalItem, index) => (
//                   <Card key={index} className="border-l-4 border-l-purple-500">
//                     <CardHeader>
//                       <CardTitle className="text-lg flex items-center justify-between">
//                         Évaluation par {evalItem.evaluator} ({evalItem.evaluatorRole})
//                         <Badge className="bg-purple-100 text-purple-800 text-base font-bold">Score: {evalItem.score}%</Badge>
//                       </CardTitle>
//                       <CardDescription>Évalué le {new Date(evalItem.date).toLocaleDateString('fr-FR')}</CardDescription>
//                     </CardHeader>
//                     <CardContent className="pt-4 space-y-3">
//                       <p className="font-semibold">Commentaire:</p>
//                       <blockquote className="border-l-4 pl-4 italic text-gray-700">{evalItem.comment}</blockquote>
//                       <Separator />
//                       <p className="font-semibold mb-2">Critères détaillés:</p>
//                       <div className="grid grid-cols-2 gap-4">
//                         {evalItem.criteria?.map((c, i) => (
//                           <div key={i} className="flex items-center justify-between text-sm">
//                             <span className="font-medium">{c.name}</span>
//                             <Badge className="bg-slate-100 text-slate-700">{c.score}%</Badge>
//                           </div>
//                         ))}
//                       </div>
//                     </CardContent>
//                   </Card>
//                 ))
//               ) : (
//                 <p className="text-muted-foreground text-center py-4">Aucune évaluation enregistrée pour cette candidature.</p>
//               )}
//             </TabsContent>

//             <TabsContent value="interviews" className="mt-4 space-y-4">
//               {application.interviews && application.interviews.length > 0 ? (
//                 application.interviews.map((interview, index) => (
//                   <Card key={index} className="border-l-4 border-l-yellow-500">
//                     <CardHeader>
//                       <CardTitle className="text-lg flex items-center justify-between">
//                         Entretien {index + 1} ({interview.type.charAt(0).toUpperCase() + interview.type.slice(1)})
//                         {interview.rating > 0 && <Badge className="bg-yellow-100 text-yellow-800 text-base font-bold">Note: {interview.rating}/10</Badge>}
//                       </CardTitle>
//                       <CardDescription>Prévu/Réalisé le {new Date(interview.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} avec {interview.interviewer}</CardDescription>
//                     </CardHeader>
//                     <CardContent className="pt-4 space-y-3">
//                       <p className="font-semibold">Notes:</p>
//                       <blockquote className="border-l-4 pl-4 italic text-gray-700">{interview.notes}</blockquote>
//                     </CardContent>
//                   </Card>
//                 ))
//               ) : (
//                 <p className="text-muted-foreground text-center py-4">Aucun entretien planifié pour cette candidature.</p>
//               )}
//             </TabsContent>

//           </Tabs>

//         </div>

//         <DialogFooter className="p-6 md:p-6 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
//           <Button variant="outline" className="gap-2 text-red-600 border-red-600 hover:bg-red-50">
//             <XCircle className="w-4 h-4" /> Refuser
//           </Button>
//           <div className="flex items-center space-x-3">
//             <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
//             <Button className="gap-2 bg-green-600 hover:bg-green-700">
//               <CheckCircle2 className="w-4 h-4" /> Accepter et Offrir
//             </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };


// // Composant principal de l'onglet Candidatures
// const ApplicationJobTab: React.FC<{ initialApplications: Application[]; applicationStatusConfig: any }> = ({ initialApplications, applicationStatusConfig }) => {
//   const [applications, setApplications] = useState<Application[]>(initialApplications);
//   const [isDetailOpen, setIsDetailOpen] = useState(false);
//   const [isConfirmOpen, setIsConfirmOpen] = useState(false);
//   const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
//   const [actionType, setActionType] = useState<'preselect' | 'interview' | 'reject' | 'accept' | null>(null);

//   const handleOpenApplicationDetail = (app: Application) => {
//     setSelectedApplication(app);
//     setIsDetailOpen(true);
//   };

//   const handleAction = (app: Application, action: 'preselect' | 'interview' | 'reject' | 'accept') => {
//     setSelectedApplication(app);
//     setActionType(action);
//     setIsConfirmOpen(true);
//   };

//   const confirmAction = () => {
//     if (!selectedApplication || !actionType) return;

//     let newStatus: 'new' | 'preselected' | 'interview' | 'accepted' | 'rejected' = selectedApplication.status;
//     switch (actionType) {
//       case 'preselect':
//         newStatus = 'preselected';
//         break;
//       case 'interview':
//         newStatus = 'interview';
//         break;
//       case 'accept':
//         newStatus = 'accepted';
//         break;
//       case 'reject':
//         newStatus = 'rejected';
//         break;
//     }

//     setApplications(applications.map(a => (a.id === selectedApplication.id ? { ...a, status: newStatus } : a)));
//     setIsConfirmOpen(false);
//     setSelectedApplication(null);
//     setActionType(null);
//   };

//   const columns: TableColumn<Application>[] = useMemo(() => [
//     {
//       key: 'candidateName',
//       label: 'Candidat',
//       render: (app) => (
//         <div className="flex items-center gap-3">
//            <Avatar 
//             fallback={app.candidateName} 
//             size='md' 
//             variant='info'
//             className="hidden md:flex"
//            />
//           <div className="font-semibold text-slate-800 cursor-pointer hover:text-blue-600" onClick={() => handleOpenApplicationDetail(app)}>
//             {app.candidateName}
//             <div className="text-xs text-muted-foreground">{app.jobTitle}</div>
//           </div>
//         </div>
//       ),
//       isSortable: true,
//       minWidth: '250px'
//     },
//     {
//       key: 'status',
//       label: 'Statut',
//       render: (app) => {
//         const config = applicationStatusConfig[app.status] || { label: 'Inconnu', color: 'bg-gray-100 text-gray-800', icon: XCircle };
//         const StatusIcon = config.icon;
//         return (
//           <Badge className={`${config.color} px-2 py-1 flex items-center justify-center gap-1.5 min-w-[120px]`}>
//             <StatusIcon className="w-3 h-3" />
//             {config.label}
//           </Badge>
//         );
//       },
//       isSortable: true,
//       minWidth: '130px'
//     },
//     {
//       key: 'score',
//       label: 'Score',
//       render: (app) => (
//         <div className="flex flex-col">
//           <span className="font-bold text-blue-600 text-lg">{app.score}%</span>
//           <Progress value={app.score} className="h-1.5" />
//         </div>
//       ),
//       isSortable: true,
//       align: 'center',
//       minWidth: '100px'
//     },
//     {
//       key: 'experience',
//       label: 'Expérience',
//       render: (app) => (
//         <div className="text-sm text-slate-600 flex items-center gap-1.5">
//           <TrendingUp className="w-4 h-4 text-orange-500" />
//           {app.experience}
//         </div>
//       ),
//       isSortable: true,
//       minWidth: '120px'
//     },
//     {
//       key: 'submittedAt',
//       label: 'Reçue le',
//       render: (app) => (
//         <div className="text-sm text-muted-foreground">
//           {new Date(app.submittedAt).toLocaleDateString('fr-FR')}
//         </div>
//       ),
//       isSortable: true,
//       minWidth: '100px'
//     },
//     {
//       key: 'actions',
//       label: 'Actions',
//       render: (app) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="h-8 w-8 p-0">
//               <span className="sr-only">Ouvrir le menu</span>
//               <MoreHorizontal className="h-4 w-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end">
//             <DropdownMenuLabel>Gérer {app.candidateName}</DropdownMenuLabel>
//             <DropdownMenuItem onClick={() => handleOpenApplicationDetail(app)} className="flex items-center gap-2">
//               <Eye className="w-4 h-4" /> Voir le profil
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => handleAction(app, 'preselect')} disabled={app.status === 'preselected' || app.status === 'accepted'} className="flex items-center gap-2">
//               <Star className="w-4 h-4 text-purple-600" /> Marquer comme Présélectionné
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => handleAction(app, 'interview')} disabled={app.status === 'interview' || app.status === 'accepted'} className="flex items-center gap-2">
//               <Video className="w-4 h-4 text-yellow-600" /> Planifier Entretien
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={() => handleAction(app, 'accept')} disabled={app.status === 'accepted'} className="flex items-center gap-2 text-green-600 font-semibold">
//               <CheckCircle2 className="w-4 h-4" /> Accepter
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => handleAction(app, 'reject')} disabled={app.status === 'rejected'} className="flex items-center gap-2 text-red-600">
//               <XCircle className="w-4 h-4" /> Refuser
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       ),
//       minWidth: '80px',
//       isSortable: false,
//       align: 'right'
//     },
//   ], [applicationStatusConfig]);

//   const confirmActionTexts = {
//     preselect: { title: "Confirmer la Présélection", description: `Voulez-vous vraiment marquer la candidature de **${selectedApplication?.candidateName}** comme **Présélectionnée**?` },
//     interview: { title: "Confirmer la Mise en Entretien", description: `Voulez-vous vraiment faire passer le statut de **${selectedApplication?.candidateName}** à **En entretien**?` },
//     accept: { title: "Confirmer l'Acceptation", description: `Voulez-vous vraiment **accepter** la candidature de **${selectedApplication?.candidateName}**?` },
//     reject: { title: "Confirmer le Refus", description: `Voulez-vous vraiment **refuser** la candidature de **${selectedApplication?.candidateName}**?` },
//     null: { title: "Confirmer l'action", description: "Voulez-vous vraiment effectuer cette action ?" }
//   };

//   return (
//     <>

//       <ContentLayout
//               title="Offres d'emploi"
//               description='Gérez vos postes ouverts et suivez leur performance'
//             >
//           <ResponsiveTable
//             data={applications}
//             columns={columns}
//             searchKey={["nom", "titre dee poste"]}
//           />
//       </ContentLayout>

//       {/* Dialogs */}
//       <ApplicationDetailDialog
//         open={isDetailOpen}
//         onOpenChange={setIsDetailOpen}
//         application={selectedApplication}
//       />

//       <ConfirmActionDialog
//         open={isConfirmOpen}
//         onOpenChange={setIsConfirmOpen}
//         onConfirm={confirmAction}
//         title={confirmActionTexts[actionType || 'null'].title}
//         description={confirmActionTexts[actionType || 'null'].description}
//         confirmLabel={actionType === 'reject' ? 'Refuser' : actionType === 'accept' ? 'Accepter' : 'Confirmer'}
//         variant={actionType === 'reject' ? 'danger' : actionType === 'accept' ? 'success' : 'warning'}
//       />
//     </>
//   );
// };

// export default ApplicationJobTab;