
// // * eslint-disable react/no-unescaped-entities 
// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";

// import React, { useState, useMemo } from 'react';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// import { Plus, Download, Calendar, Users, Briefcase, CheckCircle2, XCircle, Mail, Phone, MapPin, Building, Target, Award, Send, ExternalLink, Linkedin, Eye, MoreHorizontal, Edit, Trash2, Archive, UserPlus, FileText, Clock, TrendingUp, Star, MessageSquare, Video, Zap, Filter, ArrowUpRight, DollarSign, GraduationCap, Sparkles, AlertTriangle, ChevronRight, BarChart3 } from 'lucide-react';
// import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
// import PageHeader from '@/layout/PageHeader';
// import StatCard from '@/components/cards/StatCard';
// import ContentLayout from '@/layout/ContentLayout';
// import { Avatar } from '@/components/custom-ui/Avatar';
// import { Progress } from '@/components/ui/progress';
// import { Separator } from '@/components/ui/separator';
// import { Switch } from '@/components/ui/switch';
// import { DatePicker } from '@/components/DatePicker';
// import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';

// // Types étendus
// interface JobOffer {
//   id: string;
//   title: string;
//   department: string;
//   status: 'draft' | 'published' | 'expired';
//   deadline: string;
//   applicationsCount: number;
//   createdAt: string;
//   viewCount?: number;
//   description?: string;
//   jobType?: string;
//   salary?: { min: number; max: number; currency: string };
//   requirements?: string[];
//   responsibilities?: string[];
//   benefits?: string[];
//   location?: string;
//   contractType?: string;
//   experience?: string;
//   urgency?: 'low' | 'medium' | 'high';
// }

// interface Application {
//   id: string;
//   jobOfferId: string;
//   jobTitle: string;
//   candidateName: string;
//   candidateEmail: string;
//   candidatePhone: string;
//   status: 'new' | 'preselected' | 'interview' | 'accepted' | 'rejected';
//   submittedAt: string;
//   score: number;
//   experience: string;
//   location: string;
//   linkedin?: string;
//   portfolio?: string;
//   coverLetter?: string;
//   resume?: string;
//   skills?: string[];
//   education?: string;
//   currentPosition?: string;
//   availabilityDate?: string;
//   salaryExpectation?: number;
//   evaluations?: Array<{
//     evaluator: string;
//     evaluatorRole: string;
//     score: number;
//     comment: string;
//     date: string;
//     criteria?: { name: string; score: number }[];
//   }>;
//   interviews?: Array<{
//     date: string;
//     type: 'phone' | 'video' | 'onsite';
//     interviewer: string;
//     notes: string;
//     rating: number;
//   }>;
//   notes?: string;
// }

// // Mock Data enrichi
// const mockJobOffers: JobOffer[] = [
//   { 
//     id: '1', 
//     title: 'Enseignant Senior en Sciences Infirmières', 
//     department: 'Département Infirmier', 
//     status: 'published', 
//     deadline: '2025-12-15', 
//     applicationsCount: 24, 
//     createdAt: '2025-11-01', 
//     viewCount: 342, 
//     description: 'Nous recherchons un enseignant expérimenté pour rejoindre notre département infirmier et former la prochaine génération de professionnels de santé.',
//     jobType: 'permanent',
//     salary: { min: 800000, max: 1200000, currency: 'XAF' },
//     location: 'Yaoundé, Cameroun',
//     contractType: 'CDI',
//     experience: '5+ ans',
//     urgency: 'high',
//     requirements: [
//       'Doctorat en Sciences Infirmières ou équivalent',
//       'Minimum 5 ans d\'expérience en enseignement supérieur',
//       'Expertise en soins critiques et urgences',
//       'Publications scientifiques dans le domaine',
//       'Maîtrise du français et de l\'anglais'
//     ],
//     responsibilities: [
//       'Dispenser des cours théoriques et pratiques',
//       'Superviser les stages cliniques',
//       'Encadrer les mémoires et thèses',
//       'Participer à la recherche scientifique',
//       'Contribuer au développement des programmes'
//     ],
//     benefits: [
//       'Salaire compétitif',
//       'Assurance maladie complète',
//       'Formation continue',
//       'Environnement de recherche stimulant',
//       'Équipements modernes'
//     ]
//   },
//   { 
//     id: '2', 
//     title: 'Maître Assistant en Médecine Interne', 
//     department: 'Département Médical', 
//     status: 'published', 
//     deadline: '2025-12-20', 
//     applicationsCount: 18, 
//     createdAt: '2025-11-05', 
//     viewCount: 289, 
//     description: 'Poste de maître assistant pour contribuer à l\'excellence académique et clinique de notre département médical.',
//     jobType: 'permanent',
//     salary: { min: 1000000, max: 1500000, currency: 'XAF' },
//     location: 'Douala, Cameroun',
//     contractType: 'CDI',
//     experience: '7+ ans',
//     urgency: 'medium',
//     requirements: [
//       'Doctorat en Médecine avec spécialisation',
//       '7+ ans d\'expérience clinique',
//       'Expérience en enseignement médical',
//       'Compétences en recherche clinique'
//     ],
//     responsibilities: [
//       'Enseignement clinique et théorique',
//       'Supervision des internes',
//       'Consultations spécialisées',
//       'Recherche médicale'
//     ],
//     benefits: [
//       'Package salarial attractif',
//       'Activité clinique privée autorisée',
//       'Support à la recherche',
//       'Congrès internationaux'
//     ]
//   },
//   { 
//     id: '3', 
//     title: 'Chargé de Cours - Pharmacologie Clinique', 
//     department: 'Département Pharmacie', 
//     status: 'draft', 
//     deadline: '2025-12-30', 
//     applicationsCount: 0, 
//     createdAt: '2025-11-10', 
//     viewCount: 0, 
//     description: 'Nous préparons l\'ouverture d\'un poste en pharmacologie clinique pour la rentrée 2026.',
//     jobType: 'vacataire',
//     salary: { min: 500000, max: 800000, currency: 'XAF' },
//     location: 'Yaoundé, Cameroun',
//     contractType: 'Vacataire',
//     experience: '3+ ans',
//     urgency: 'low'
//   },
// ];

// const mockApplications: Application[] = [
//   { 
//     id: '1', 
//     jobOfferId: '1', 
//     jobTitle: 'Enseignant Sciences Infirmières', 
//     candidateName: 'Dr. Marie Dupont', 
//     candidateEmail: 'marie.dupont@email.com', 
//     candidatePhone: '+237 690 123 456', 
//     status: 'new', 
//     submittedAt: '2025-11-15T10:30:00', 
//     score: 85, 
//     experience: '7 ans', 
//     location: 'Yaoundé',
//     education: 'Doctorat en Sciences Infirmières - Université de Montréal',
//     currentPosition: 'Enseignante à l\'IFSI de Douala',
//     availabilityDate: '2026-01-01',
//     salaryExpectation: 1000000,
//     skills: ['Soins critiques', 'Pédagogie', 'Recherche', 'Supervision clinique'],
//     coverLetter: 'Passionnée par l\'enseignement infirmier depuis plus de 7 ans, je souhaite rejoindre votre prestigieuse institution...',
//     linkedin: 'linkedin.com/in/marie-dupont',
//     portfolio: 'mariedupont.com/publications'
//   },
//   { 
//     id: '2', 
//     jobOfferId: '1', 
//     jobTitle: 'Enseignant Sciences Infirmières', 
//     candidateName: 'Prof. Jean Kouam', 
//     candidateEmail: 'jean.kouam@email.com', 
//     candidatePhone: '+237 677 234 567', 
//     status: 'preselected', 
//     submittedAt: '2025-11-12T14:20:00', 
//     score: 92, 
//     experience: '10 ans', 
//     location: 'Douala',
//     education: 'Doctorat en Sciences de la Santé - Université de Yaoundé I',
//     currentPosition: 'Professeur Assistant - FMSP',
//     availabilityDate: '2026-02-01',
//     salaryExpectation: 1200000,
//     skills: ['Leadership académique', 'Recherche clinique', 'Formation', 'Innovation pédagogique'],
//     evaluations: [
//       { 
//         evaluator: 'Dr. Mbarga Pascal', 
//         evaluatorRole: 'Directeur du Département',
//         score: 90, 
//         comment: 'Excellent profil avec une solide expérience en recherche et enseignement. Très bonnes références.',
//         date: '2025-11-16',
//         criteria: [
//           { name: 'Expertise technique', score: 95 },
//           { name: 'Compétences pédagogiques', score: 88 },
//           { name: 'Recherche', score: 92 },
//           { name: 'Leadership', score: 85 }
//         ]
//       }
//     ],
//     interviews: [
//       {
//         date: '2025-11-18T10:00:00',
//         type: 'video',
//         interviewer: 'Dr. Mbarga Pascal',
//         notes: 'Candidat très impressionnant. Vision claire de l\'enseignement moderne. Forte motivation.',
//         rating: 9
//       }
//     ]
//   },
//   { 
//     id: '3', 
//     jobOfferId: '1', 
//     jobTitle: 'Enseignant Sciences Infirmières', 
//     candidateName: 'Dr. Sarah Mbarga', 
//     candidateEmail: 'sarah.mbarga@email.com', 
//     candidatePhone: '+237 655 345 678', 
//     status: 'interview', 
//     submittedAt: '2025-11-10T09:15:00', 
//     score: 88, 
//     experience: '5 ans', 
//     location: 'Yaoundé',
//     education: 'PhD en Santé Publique - Université Laval',
//     currentPosition: 'Coordinatrice pédagogique - CHU Yaoundé',
//     skills: ['Santé publique', 'Épidémiologie', 'Formation', 'Gestion de projet'],
//     evaluations: [
//       { 
//         evaluator: 'Dr. Nkolo Jean', 
//         evaluatorRole: 'Responsable RH',
//         score: 88, 
//         comment: 'Bon profil avec un potentiel intéressant. Expérience un peu courte mais compensée par la qualité.',
//         date: '2025-11-14',
//         criteria: [
//           { name: 'Expertise technique', score: 85 },
//           { name: 'Compétences pédagogiques', score: 90 },
//           { name: 'Recherche', score: 88 },
//           { name: 'Leadership', score: 88 }
//         ]
//       }
//     ],
//     interviews: [
//       {
//         date: '2025-11-20T14:00:00',
//         type: 'onsite',
//         interviewer: 'Panel de 3 professeurs',
//         notes: 'Entretien prévu sur site avec présentation d\'un cours magistral',
//         rating: 0
//       }
//     ]
//   },
//   { 
//     id: '4', 
//     jobOfferId: '1', 
//     jobTitle: 'Enseignant Sciences Infirmières', 
//     candidateName: 'Dr. Paul Nkolo', 
//     candidateEmail: 'paul.nkolo@email.com', 
//     candidatePhone: '+237 699 456 789', 
//     status: 'accepted', 
//     submittedAt: '2025-11-08T16:45:00', 
//     score: 95, 
//     experience: '12 ans', 
//     location: 'Yaoundé',
//     education: 'Doctorat en Sciences Infirmières - McGill University',
//     currentPosition: 'Professeur Associé - Université de Buea',
//     salaryExpectation: 1400000,
//     skills: ['Excellence académique', 'Innovation pédagogique', 'Mentorat', 'Recherche internationale'],
//     evaluations: [
//       { 
//         evaluator: 'Dr. Mbarga Pascal', 
//         evaluatorRole: 'Directeur du Département',
//         score: 95, 
//         comment: 'Candidat exceptionnel. Profil idéal pour notre département. Forte recommandation d\'embauche.',
//         date: '2025-11-13',
//         criteria: [
//           { name: 'Expertise technique', score: 98 },
//           { name: 'Compétences pédagogiques', score: 95 },
//           { name: 'Recherche', score: 96 },
//           { name: 'Leadership', score: 92 }
//         ]
//       },
//       { 
//         evaluator: 'Prof. Atangana Marie', 
//         evaluatorRole: 'Doyenne de la Faculté',
//         score: 93, 
//         comment: 'Parcours impressionnant. Publications de haut niveau. Acceptation unanime du comité.',
//         date: '2025-11-14',
//         criteria: [
//           { name: 'Expertise technique', score: 95 },
//           { name: 'Compétences pédagogiques', score: 92 },
//           { name: 'Recherche', score: 94 },
//           { name: 'Leadership', score: 91 }
//         ]
//       }
//     ],
//     interviews: [
//       {
//         date: '2025-11-11T10:00:00',
//         type: 'video',
//         interviewer: 'Dr. Mbarga Pascal',
//         notes: 'Excellent premier contact. Candidat très professionnel.',
//         rating: 10
//       },
//       {
//         date: '2025-11-13T15:00:00',
//         type: 'onsite',
//         interviewer: 'Comité de sélection',
//         notes: 'Présentation magistrale impressionnante. Validation unanime.',
//         rating: 10
//       }
//     ]
//   },
//   { 
//     id: '5', 
//     jobOfferId: '2', 
//     jobTitle: 'Maître Assistant en Médecine', 
//     candidateName: 'Dr. Étienne Foka', 
//     candidateEmail: 'etienne.foka@email.com', 
//     candidatePhone: '+237 677 888 999', 
//     status: 'rejected', 
//     submittedAt: '2025-11-09T11:20:00', 
//     score: 62, 
//     experience: '4 ans', 
//     location: 'Douala',
//     education: 'Doctorat en Médecine - Université de Yaoundé I',
//     currentPosition: 'Médecin Généraliste',
//     evaluations: [
//       { 
//         evaluator: 'Dr. Ondoa Pierre', 
//         evaluatorRole: 'Chef de Service',
//         score: 62, 
//         comment: 'Profil intéressant mais expérience insuffisante pour le poste de maître assistant.',
//         date: '2025-11-12',
//         criteria: [
//           { name: 'Expertise technique', score: 70 },
//           { name: 'Compétences pédagogiques', score: 55 },
//           { name: 'Recherche', score: 60 },
//           { name: 'Leadership', score: 63 }
//         ]
//       }
//     ]
//   }
// ];

// const statusConfig = {
//   draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800', icon: FileText },
//   published: { label: 'Publiée', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
//   expired: { label: 'Expirée', color: 'bg-red-100 text-red-800', icon: XCircle },
// };

// const applicationStatusConfig = {
//   new: { label: 'Nouvelles', color: 'bg-blue-100 text-blue-800', icon: Sparkles },
//   preselected: { label: 'Présélectionnées', color: 'bg-purple-100 text-purple-800', icon: Star },
//   interview: { label: 'En entretien', color: 'bg-yellow-100 text-yellow-800', icon: Video },
//   accepted: { label: 'Acceptées', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
//   rejected: { label: 'Refusées', color: 'bg-red-100 text-red-800', icon: XCircle },
// };

// const urgencyConfig = {
//   low: { label: 'Faible', color: 'bg-blue-100 text-blue-800' },
//   medium: { label: 'Moyenne', color: 'bg-yellow-100 text-yellow-800' },
//   high: { label: 'Haute', color: 'bg-red-100 text-red-800' },
// };

// // Dialog moderne pour les détails du job
// const JobDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null }> = ({ open, onOpenChange, job }) => {
//   if (!job) return null;

//   const StatusIcon = statusConfig[job.status].icon;

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <div className="flex items-start justify-between">
//             <div className="flex-1">
//               <DialogTitle className="text-left text-2xl font-bold text-slate-900">{job.title}</DialogTitle>
//               <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//                 <span className="flex items-center gap-1.5">
//                   <Building className="w-4 h-4" />
//                   {job.department}
//                 </span>
//                 <span className="flex items-center gap-1.5">
//                   <MapPin className="w-4 h-4" />
//                   {job.location}
//                 </span>
//                 {/* <span className="flex items-center gap-1.5">
//                   <Clock className="w-4 h-4" />
//                   {job.contractType}
//                 </span> */}
//               </DialogDescription>
//             </div>
//             <Badge className={`${statusConfig[job.status].color} px-3 py-1.5 flex items-center gap-1.5`}>
//               <StatusIcon className="w-3.5 h-3.5" />
//               {statusConfig[job.status].label}
//             </Badge>
//           </div>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//           <form className="space-y-4">
//           {/* Stats rapides */}
//           <div className="grid grid-cols-3 gap-4">
//             <Card className="border-2 hover:border-blue-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2">
//                   <Users className="w-8 h-8 text-blue-600" />
//                 </div>
//                 <p className="text-3xl font-bold text-blue-600">{job.applicationsCount}</p>
//                 <p className="text-sm text-muted-foreground mt-1">Candidatures</p>
//               </CardContent>
//             </Card>
//             <Card className="border-2 hover:border-green-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2">
//                   <Eye className="w-8 h-8 text-green-600" />
//                 </div>
//                 <p className="text-3xl font-bold text-green-600">{job.viewCount}</p>
//                 <p className="text-sm text-muted-foreground mt-1">Vues</p>
//               </CardContent>
//             </Card>
//             <Card className="border-2 hover:border-purple-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2">
//                   <Calendar className="w-8 h-8 text-purple-600" />
//                 </div>
//                 <p className="text-lg font-bold text-purple-600">
//                   {Math.ceil((new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} jours
//                 </p>
//                 <p className="text-sm text-muted-foreground mt-1">Restants</p>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Informations principales */}
//           <Card className="border-2">
//             <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <Briefcase className="w-5 h-5 text-blue-600" />
//                 Informations du Poste
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="pt-6">
//               <div className="grid grid-cols-2 gap-6">
//                 <div className="space-y-4">
//                   <div>
//                     <Label className="text-xs text-muted-foreground uppercase tracking-wide">Type de poste</Label>
//                     <p className="font-semibold mt-1 text-lg capitalize">{job.jobType}</p>
//                   </div>
//                   <div>
//                     <Label className="text-xs text-muted-foreground uppercase tracking-wide">Expérience requise</Label>
//                     <p className="font-semibold mt-1 text-lg">{job.experience}</p>
//                   </div>
//                   {job.urgency && (
//                     <div>
//                       <Label className="text-xs text-muted-foreground uppercase tracking-wide">Urgence</Label>
//                       <Badge className={`${urgencyConfig[job.urgency].color} mt-1`}>
//                         {urgencyConfig[job.urgency].label}
//                       </Badge>
//                     </div>
//                   )}
//                 </div>
//                 <div className="space-y-4">
//                   <div>
//                     <Label className="text-xs text-muted-foreground uppercase tracking-wide">Date limite</Label>
//                     <p className="font-semibold mt-1 text-lg">{new Date(job.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
//                   </div>
//                   {job.salary && (
//                     <div>
//                       <Label className="text-xs text-muted-foreground uppercase tracking-wide">Fourchette salariale</Label>
//                       <p className="font-semibold mt-1 text-lg">
//                         {job.salary.min.toLocaleString()} - {job.salary.max.toLocaleString()} {job.salary.currency}
//                       </p>
//                     </div>
//                   )}
//                   <div>
//                     <Label className="text-xs text-muted-foreground uppercase tracking-wide">Créée le</Label>
//                     <p className="font-semibold mt-1">{new Date(job.createdAt).toLocaleDateString('fr-FR')}</p>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Description */}
//           {job.description && (
//             <Card className="border-2">
//               <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <FileText className="w-5 h-5 text-purple-600" />
//                   Description
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <p className="text-base leading-relaxed text-gray-700">{job.description}</p>
//               </CardContent>
//             </Card>
//           )}

//           {/* Responsabilités */}
//           {job.responsibilities && job.responsibilities.length > 0 && (
//             <Card className="border-2">
//               <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <Target className="w-5 h-5 text-green-600" />
//                   Responsabilités
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <ul className="space-y-3">
//                   {job.responsibilities.map((resp, idx) => (
//                     <li key={idx} className="flex items-start gap-3 text-gray-700">
//                       <ChevronRight className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
//                       <span>{resp}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </CardContent>
//             </Card>
//           )}

//           {/* Exigences */}
//           {job.requirements && job.requirements.length > 0 && (
//             <Card className="border-2">
//               <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <GraduationCap className="w-5 h-5 text-orange-600" />
//                   Exigences
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <ul className="space-y-3">
//                   {job.requirements.map((req, idx) => (
//                     <li key={idx} className="flex items-start gap-3 text-gray-700">
//                       <CheckCircle2 className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
//                       <span>{req}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </CardContent>
//             </Card>
//           )}

//           {/* Avantages */}
//           {job.benefits && job.benefits.length > 0 && (
//             <Card className="border-2">
//               <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <Award className="w-5 h-5 text-blue-600" />
//                   Avantages
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 <ul className="space-y-3">
//                   {job.benefits.map((benefit, idx) => (
//                     <li key={idx} className="flex items-start gap-3 text-gray-700">
//                       <Sparkles className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
//                       <span>{benefit}</span>
//                     </li>
//                   ))}
//                 </ul>
//               </CardContent>
//             </Card>
//           )}
//           </form>
//         </div>

//         <DialogFooter className="p-6 md:p-6 border-t border-slate-200 bg-slate-50">
//             <div className="flex items-center space-x-3 justify-end">
//               <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
//               <Button variant="outline" className="gap-2">
//                 <Download className="w-4 h-4" />
//                 Exporter PDF
//               </Button>
//               {job.status === 'published' && (
//                 <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
//                   <ExternalLink className="w-4 h-4" />
//                   Voir l'offre publique
//                 </Button>
//               )}
//             </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };
// // Dialog de formulaire amélioré
// const JobFormDialog: React.FC<{ 
//   open: boolean; 
//   onOpenChange: (open: boolean) => void; 
//   job: JobOffer | null 
// }> = ({ open, onOpenChange, job }) => {
//   const [formData, setFormData] = useState({
//     title: job?.title || '',
//     department: job?.department || '',
//     jobType: job?.jobType || '',
//     description: job?.description || '',
//     deadline: job?.deadline || '',
//     location: job?.location || '',
//     contractType: job?.contractType || '',
//     experience: job?.experience || '',
//     urgency: job?.urgency || 'medium',
//     requirements: job?.requirements || '',
//     responsibilities: job?.responsibilities || '',
//   });

//   const updateField = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   const handleSubmit = () => {
//     console.log('Form submitted:', formData);
//     onOpenChange(false);
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             {job ? 'Modifier l\'offre d\'emploi' : 'Créer une nouvelle offre'}
//           </DialogTitle>
//           <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//             {job ? 'Mettez à jour les informations de l\'offre' : 'Remplissez les informations pour publier l\'offre'}
//           </DialogDescription>
//         </DialogHeader>

// <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//     {/* Section 1: Informations de base */}
//     <form className="space-y-4">
//         <div>
//             {/* Titre du poste - Always full width */}
//             <div className="space-y-2">
//                 <Label htmlFor="title" className="text-sm font-semibold">
//                     Titre du poste *
//                 </Label>
//                 <Input 
//                     id="title" 
//                     value={formData.title} 
//                     onChange={(e) => updateField('title', e.target.value)}
//                     placeholder="ex: Enseignant Senior en Sciences Infirmières"
//                 />
//             </div>

//             {/* Département & Type de poste: Changed to grid-cols-1 */}
//             <div className="grid grid-cols-1 gap-4"> 
//                 {/* Département */}
//                 <div className="space-y-2">
//                     <Label htmlFor="department" className="text-sm font-semibold">
//                         Département *
//                     </Label>
//                     <Select value={formData.department} onValueChange={(value) => updateField('department', value)}>
//                         <SelectTrigger className="w-full">
//                             <SelectValue placeholder="Sélectionner" />
//                         </SelectTrigger>
//                         <SelectContent>
//                             <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
//                             <SelectItem value="Département Médical">Département Médical</SelectItem>
//                             <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
//                             <SelectItem value="Département Dentaire">Département Dentaire</SelectItem>
//                             <SelectItem value="Département Sciences de Laboratoire">Sciences de Laboratoire</SelectItem>
//                         </SelectContent>
//                     </Select>
//                 </div>

//                 {/* Type de poste */}
//                 <div className="space-y-2">
//                     <Label htmlFor="jobType" className="text-sm font-semibold">
//                         Type de poste *
//                     </Label>
//                     <Select value={formData.jobType} onValueChange={(value) => updateField('jobType', value)}>
//                         <SelectTrigger className="w-full">
//                             <SelectValue placeholder="Sélectionner" />
//                         </SelectTrigger>
//                         <SelectContent>
//                             <SelectItem value="permanent">Permanent</SelectItem>
//                             <SelectItem value="vacataire">Vacataire</SelectItem>
//                             <SelectItem value="contractuel">Contractuel</SelectItem>
//                         </SelectContent>
//                     </Select>
//                 </div>
//             </div>

//             {/* Localisation - Always full width */}
//             <div className="space-y-2">
//                 <Label htmlFor="location" className="text-sm font-semibold">
//                     Localisation *
//                 </Label>
//                 <Input 
//                     id="location" 
//                     value={formData.location} 
//                     onChange={(e) => updateField('location', e.target.value)}
//                     placeholder="ex: Yaoundé, Cameroun"
//                 />
//             </div>
//         </div>

//         {/* Section 2: Détails du poste */}
//         <div>
//             {/* Description du poste - Always full width */}
//             <div className="space-y-2">
//                 <Label htmlFor="description" className="text-sm font-semibold">
//                     Description du poste *
//                 </Label>
//                 <Textarea 
//                     id="description" 
//                     value={formData.description} 
//                     onChange={(e) => updateField('description', e.target.value)}
//                     rows={5}
//                     placeholder="Décrivez le poste, le contexte, les missions principales..."
//                     className="resize-none"
//                 />
//             </div>

//             {/* Contract Type, Experience, Urgency: Changed to grid-cols-1 */}
//             <div className="grid grid-cols-1 gap-4"> 
//                 {/* Type de contrat */}
//                 <div className="space-y-2">
//                     <Label htmlFor="contractType" className="text-sm font-semibold">
//                         Type de contrat *
//                     </Label>
//                     <Select value={formData.contractType} onValueChange={(value) => updateField('contractType', value)}>
//                         <SelectTrigger className="w-full">
//                             <SelectValue placeholder="Sélectionner" />
//                         </SelectTrigger>
//                         <SelectContent>
//                             <SelectItem value="CDI">CDI</SelectItem>
//                             <SelectItem value="CDD">CDD</SelectItem>
//                             <SelectItem value="Vacation">Vacation</SelectItem>
//                         </SelectContent>
//                     </Select>
//                 </div>

//                 {/* Expérience requise */}
//                 <div className="space-y-2">
//                     <Label htmlFor="experience" className="text-sm font-semibold">
//                         Expérience requise *
//                     </Label>
//                     <Select value={formData.experience} onValueChange={(value) => updateField('experience', value)}>
//                         <SelectTrigger className="w-full">
//                             <SelectValue placeholder="Sélectionner" />
//                         </SelectTrigger>
//                         <SelectContent>
//                             <SelectItem value="0-2 ans">0-2 ans</SelectItem>
//                             <SelectItem value="3-5 ans">3-5 ans</SelectItem>
//                             <SelectItem value="5+ ans">5+ ans</SelectItem>
//                             <SelectItem value="7+ ans">7+ ans</SelectItem>
//                             <SelectItem value="10+ ans">10+ ans</SelectItem>
//                         </SelectContent>
//                     </Select>
//                 </div>

//                 {/* Niveau d'urgence */}
//                 <div className="space-y-2">
//                     <Label htmlFor="urgency" className="text-sm font-semibold">
//                         Niveau d'urgence *
//                     </Label>
//                     <Select value={formData.urgency} onValueChange={(value) => updateField('urgency', value)}>
//                         <SelectTrigger className="w-full">
//                             <SelectValue />
//                         </SelectTrigger >
//                         <SelectContent>
//                             <SelectItem value="low">Faible</SelectItem>
//                             <SelectItem value="medium">Moyenne</SelectItem>
//                             <SelectItem value="high">Haute</SelectItem>
//                         </SelectContent>
//                     </Select>
//                 </div>
//             </div>

//             {/* Date limite - Always full width */}
//             <div className="space-y-2">
//                 <Label htmlFor="deadline" className="text-sm font-semibold">
//                     Date limite de candidature *
//                 </Label>
//                 <Input 
//                     id="deadline" 
//                     type="date" 
//                     value={formData.deadline} 
//                     onChange={(e) => updateField('deadline', e.target.value)}
//                 />
//             </div>
//         </div>

//         {/* Section 3: Exigences et Responsabilités - Always full width */}
//         <div>
//             <div className="space-y-2">
//                 <Label htmlFor="requirements" className="text-sm font-semibold">
//                     Exigences et qualifications *
//                 </Label>
//                 <Textarea 
//                     id="requirements"
//                     value={formData.requirements}
//                     onChange={(e) => updateField('requirements', e.target.value)}
//                     rows={6}
//                     placeholder="Listez les exigences (une par ligne)&#10;ex:&#10;- Doctorat en Sciences Infirmières&#10;- 5+ ans d'expérience en enseignement&#10;- Publications scientifiques&#10;- Maîtrise du français et de l'anglais"
//                     className="font-mono text-sm resize-none"
//                 />
//                 {/* <p className="text-xs text-muted-foreground">Utilisez des tirets (-) pour créer une liste</p> */}
//             </div>

//             <div className="space-y-2">
//                 <Label htmlFor="responsibilities" className="text-sm font-semibold">
//                     Responsabilités principales *
//                 </Label>
//                 <Textarea 
//                     id="responsibilities"
//                     value={formData.responsibilities}
//                     onChange={(e) => updateField('responsibilities', e.target.value)}
//                     rows={6}
//                     placeholder="Listez les responsabilités (une par ligne)&#10;ex:&#10;- Dispenser des cours théoriques et pratiques&#10;- Superviser les stages cliniques&#10;- Encadrer les mémoires de fin d'études&#10;- Participer aux activités de recherche"
//                     className="font-mono text-sm resize-none"
//                 />
//             </div>
//         </div>
//     </form>
// </div>
//          <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//           <div className="flex items-center space-x-3 justify-end">
//             <Button 
//               variant="outline" 
//               onClick={() => onOpenChange(false)}
//               className="w-full sm:w-auto"
//             >
//               Annuler
//             </Button>
//             {!job && (
//               <Button 
//                 variant="outline" 
//                 className="gap-2 w-full sm:w-auto"
//               >
//                 <FileText className="w-4 h-4" />
//                 Sauvegarder comme brouillon
//               </Button>
//             )}
//             <Button 
//               onClick={handleSubmit}
//               className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 w-full sm:w-auto"
//             >
//               <CheckCircle2 className="w-4 h-4" />
//               {job ? 'Mettre à jour' : 'Publier l\'offre'}
//             </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };





// // Dialog de détail de candidature - Premium
// const ApplicationDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: Application | null }> = ({ open, onOpenChange, application }) => {
//   const [selectedStatus, setSelectedStatus] = useState<string>(application?.status || 'new');
//   const [showEvaluationForm, setShowEvaluationForm] = useState(false);
//   const [showInterviewForm, setShowInterviewForm] = useState(false);

//   if (!application) return null;

//   const getScoreColor = (score: number) => {
//     if (score >= 85) return 'text-green-600';
//     if (score >= 70) return 'text-blue-600';
//     if (score >= 60) return 'text-yellow-600';
//     return 'text-red-600';
//   };

//   const getScoreBgColor = (score: number) => {
//     if (score >= 85) return 'bg-green-100';
//     if (score >= 70) return 'bg-blue-100';
//     if (score >= 60) return 'bg-yellow-100';
//     return 'bg-red-100';
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <div className="flex items-start justify-between">
//             <div className="flex-1">
//               <DialogTitle className="text-left text-2xl font-bold text-slate-900">{application.candidateName}</DialogTitle>
//               <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//                 Candidature pour: <span className="font-semibold text-foreground">{application.jobTitle}</span>
//               </DialogDescription>
//             </div>
//             <Badge className={`${applicationStatusConfig[application.status].color} px-3 py-1.5 text-sm`}>
//               {applicationStatusConfig[application.status].label}
//             </Badge>
//           </div>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//           <form className="space-y-4">
//           {/* En-tête du candidat */}
//           <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
//             <CardContent className="pt-6">
//               <div className="flex items-start gap-6">
//                 <Avatar fallback={application.candidateName} size="xl" variant="info" className="shadow-lg" />
                
//                 <div className="flex-1">
//                   <h3 className="text-xl font-bold">{application.candidateName}</h3>
//                   {application.currentPosition && (
//                     <p className="text-sm text-muted-foreground mt-1">{application.currentPosition}</p>
//                   )}
                  
//                   <div className="flex flex-wrap gap-4 mt-4 text-sm">
//                     <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm">
//                       <Mail className="w-4 h-4 text-blue-600" />
//                       {application.candidateEmail}
//                     </span>
//                     <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm">
//                       <Phone className="w-4 h-4 text-green-600" />
//                       {application.candidatePhone}
//                     </span>
//                     <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm">
//                       <MapPin className="w-4 h-4 text-purple-600" />
//                       {application.location}
//                     </span>
//                     <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg shadow-sm">
//                       <Briefcase className="w-4 h-4 text-orange-600" />
//                       {application.experience}
//                     </span>
//                   </div>

//                   {(application.linkedin || application.portfolio) && (
//                     <div className="flex gap-2 mt-3">
//                       {application.linkedin && (
//                         <Button variant="outline" size="sm" className="gap-2">
//                           <Linkedin className="w-4 h-4" />
//                           LinkedIn
//                         </Button>
//                       )}
//                       {application.portfolio && (
//                         <Button variant="outline" size="sm" className="gap-2">
//                           <ExternalLink className="w-4 h-4" />
//                           Portfolio
//                         </Button>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* Score */}
//                 <div className={`text-center p-6 rounded-2xl shadow-lg ${getScoreBgColor(application.score)}`}>
//                   <div className={`text-5xl font-bold ${getScoreColor(application.score)}`}>
//                     {application.score}
//                   </div>
//                   <p className="text-xs font-semibold mt-2 uppercase tracking-wide text-gray-700">Score Global</p>
//                   <div className="w-24 h-2 bg-white/50 rounded-full mt-3 overflow-hidden">
//                     <div 
//                       className={`h-full ${application.score >= 85 ? 'bg-green-600' : application.score >= 70 ? 'bg-blue-600' : application.score >= 60 ? 'bg-yellow-600' : 'bg-red-600'}`}
//                       style={{ width: `${application.score}%` }}
//                     />
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//             {/* Stats rapides */}
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-4"> {/* Ajustement du layout pour la réactivité */}
                
//                 {/* Soumise le */}
//                 <StatCard
//                     title="Soumise le"
//                     value={new Date(application.submittedAt).toLocaleDateString('fr-FR')}
//                     icon={Clock}
//                     variant="info"
//                     compact={true}
//                     className="hover:shadow-md transition-shadow"
//                 />
                
//                 {/* Évaluations */}
//                 {application.evaluations && (
//                     <StatCard
//                         title="Évaluations"
//                         value={application.evaluations.length}
//                         icon={Award}
//                         variant="purple"
//                         compact={true}
//                         className="hover:shadow-md transition-shadow"
//                     />
//                 )}
                
//                 {/* Entretiens */}
//                 {application.interviews && (
//                     <StatCard
//                         title="Entretiens"
//                         value={application.interviews.length}
//                         icon={Video}
//                         variant="success"
//                         compact={true}
//                         className="hover:shadow-md transition-shadow"
//                     />
//                 )}
                
//                 {/* Disponible */}
//                 {application.availabilityDate && (
//                     <StatCard
//                         title="Disponible"
//                         value={new Date(application.availabilityDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
//                         icon={Calendar}
//                         variant="warning"
//                         compact={true}
//                         className="hover:shadow-md transition-shadow"
//                     />
//                 )}
//             </div>

//           <div className="grid grid-cols-3 gap-6">
//             {/* Colonne gauche - Informations */}
//             <div className="col-span-2 space-y-6">
//               {/* Profil */}
//               <Card className="border-2">
//                 <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
//                   <CardTitle className="text-lg flex items-center gap-2">
//                     <GraduationCap className="w-5 h-5 text-blue-600" />
//                     Profil académique et professionnel
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent className="pt-6 space-y-4">
//                   {application.education && (
//                     <div>
//                       <Label className="text-xs text-muted-foreground uppercase tracking-wide">Formation</Label>
//                       <p className="font-medium mt-1.5 text-base">{application.education}</p>
//                     </div>
//                   )}

//                   {application.currentPosition && (
//                     <div>
//                       <Label className="text-xs text-muted-foreground uppercase tracking-wide">Poste actuel</Label>
//                       <p className="font-medium mt-1.5 text-base">{application.currentPosition}</p>
//                     </div>
//                   )}

//                   <div>
//                     <Label className="text-xs text-muted-foreground uppercase tracking-wide">Expérience totale</Label>
//                     <p className="font-medium mt-1.5 text-base">{application.experience}</p>
//                   </div>

//                   {application.salaryExpectation && (
//                     <div>
//                       <Label className="text-xs text-muted-foreground uppercase tracking-wide">Prétention salariale</Label>
//                       <p className="font-medium mt-1.5 text-base flex items-center gap-2">
//                         <DollarSign className="w-4 h-4" />
//                         {application.salaryExpectation.toLocaleString()} XAF / mois
//                       </p>
//                     </div>
//                   )}
//                 </CardContent>
//               </Card>

//               {/* Compétences */}
//               {application.skills && application.skills.length > 0 && (
//                 <Card className="border-2">
//                   <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
//                     <CardTitle className="text-lg flex items-center gap-2">
//                       <Zap className="w-5 h-5 text-purple-600" />
//                       Compétences clés
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent className="pt-6">
//                     <div className="flex flex-wrap gap-2">
//                       {application.skills.map((skill, idx) => (
//                         <Badge 
//                           key={idx} 
//                           variant="secondary" 
//                           className="px-3 py-1.5 text-sm bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 border border-purple-200"
//                         >
//                           {skill}
//                         </Badge>
//                       ))}
//                     </div>
//                   </CardContent>
//                 </Card>
//               )}

//               {/* Lettre de motivation */}
//               {application.coverLetter && (
//                 <Card className="border-2">
//                   <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
//                     <CardTitle className="text-lg flex items-center gap-2">
//                       <MessageSquare className="w-5 h-5 text-green-600" />
//                       Lettre de motivation
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent className="pt-6">
//                     <p className="text-base leading-relaxed text-gray-700 whitespace-pre-line">
//                       {application.coverLetter}
//                     </p>
//                   </CardContent>
//                 </Card>
//               )}

//               {/* Évaluations */}
//               {application.evaluations && application.evaluations.length > 0 && (
//                 <Card className="border-2">
//                   <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
//                     <div className="flex items-center justify-between">
//                       <CardTitle className="text-lg flex items-center gap-2">
//                         <Award className="w-5 h-5 text-orange-600" />
//                         Évaluations ({application.evaluations.length})
//                       </CardTitle>
//                       <Button size="sm" variant="outline" onClick={() => setShowEvaluationForm(true)} className="gap-2">
//                         <Plus className="w-4 h-4" />
//                         Ajouter
//                       </Button>
//                     </div>
//                   </CardHeader>
//                   <CardContent className="pt-6 space-y-4">
//                     {application.evaluations.map((item, index) => (
//                       <div key={index} className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border-2 border-orange-200">
//                         <div className="flex items-start justify-between mb-3">
//                           <div>
//                             <p className="font-semibold text-base">{item.evaluator}</p>
//                             <p className="text-sm text-muted-foreground">{item.evaluatorRole}</p>
//                             <p className="text-xs text-muted-foreground mt-1">
//                               {new Date(item.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
//                             </p>
//                           </div>
//                           <Badge className="bg-orange-600 text-white px-3 py-1 text-base font-bold">
//                             {item.score}%
//                           </Badge>
//                         </div>

//                         {item.criteria && item.criteria.length > 0 && (
//                           <div className="space-y-2 mb-3 bg-white/50 p-3 rounded-lg">
//                             {item.criteria.map((criterion, idx) => (
//                               <div key={idx} className="flex items-center justify-between text-sm">
//                                 <span className="text-gray-700">{criterion.name}</span>
//                                 <div className="flex items-center gap-2">
//                                   <Progress value={criterion.score} className="w-20 h-2" />
//                                   <span className="font-semibold w-10 text-right">{criterion.score}%</span>
//                                 </div>
//                               </div>
//                             ))}
//                           </div>
//                         )}

//                         <p className="text-sm text-gray-700 leading-relaxed bg-white/70 p-3 rounded-lg">
//                           {item.comment}
//                         </p>
//                       </div>
//                     ))}
//                   </CardContent>
//                 </Card>
//               )}

//               {/* Entretiens */}
//               {application.interviews && application.interviews.length > 0 && (
//                 <Card className="border-2">
//                   <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
//                     <div className="flex items-center justify-between">
//                       <CardTitle className="text-lg flex items-center gap-2">
//                         <Video className="w-5 h-5 text-blue-600" />
//                         Historique des entretiens ({application.interviews.length})
//                       </CardTitle>
//                       <Button size="sm" variant="outline" onClick={() => setShowInterviewForm(true)} className="gap-2">
//                         <Plus className="w-4 h-4" />
//                         Planifier
//                       </Button>
//                     </div>
//                   </CardHeader>
//                   <CardContent className="pt-6 space-y-4">
//                     {application.interviews.map((interview, index) => {
//                       const interviewTypeConfig = {
//                         phone: { label: 'Téléphonique', icon: Phone, color: 'bg-green-100 text-green-800' },
//                         video: { label: 'Visioconférence', icon: Video, color: 'bg-blue-100 text-blue-800' },
//                         onsite: { label: 'Sur site', icon: Building, color: 'bg-purple-100 text-purple-800' },
//                       };
                      
//                       const config = interviewTypeConfig[interview.type];
//                       const InterviewIcon = config.icon;

//                       return (
//                         <div key={index} className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
//                           <div className="flex items-start justify-between mb-3">
//                             <div className="flex items-start gap-3">
//                               <div className={`p-2 rounded-lg ${config.color}`}>
//                                 <InterviewIcon className="w-5 h-5" />
//                               </div>
//                               <div>
//                                 <Badge className={`${config.color} mb-2`}>
//                                   {config.label}
//                                 </Badge>
//                                 <p className="font-semibold text-base">{interview.interviewer}</p>
//                                 <p className="text-sm text-muted-foreground">
//                                   {new Date(interview.date).toLocaleDateString('fr-FR', { 
//                                     weekday: 'long',
//                                     day: 'numeric', 
//                                     month: 'long', 
//                                     year: 'numeric',
//                                     hour: '2-digit',
//                                     minute: '2-digit'
//                                   })}
//                                 </p>
//                               </div>
//                             </div>
//                             {interview.rating > 0 && (
//                               <div className="flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-lg">
//                                 <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
//                                 <span className="font-bold text-yellow-800">{interview.rating}/10</span>
//                               </div>
//                             )}
//                           </div>

//                           <p className="text-sm text-gray-700 leading-relaxed bg-white/70 p-3 rounded-lg">
//                             {interview.notes}
//                           </p>
//                         </div>
//                       );
//                     })}
//                   </CardContent>
//                 </Card>
//               )}
//             </div>

//             {/* Colonne droite - Actions */}
//             <div className="space-y-6">
//               {/* --- StatCard remplacant l'ancienne Card --- */}
//               <StatCard
//                 title="Gestion de candidature"
//                 value=""
//                 icon={BarChart3}
//                 variant="purple"
//                 main={false} 
//               >
//                 <div className="space-y-4 mt-4">

//                   {/* Statut */}
//                   <div className="space-y-2">
//                     <Label className="text-xs font-semibold uppercase tracking-wide">
//                       Statut actuel
//                     </Label>

//                     <Select value={selectedStatus} onValueChange={setSelectedStatus}>
//                       <SelectTrigger className="h-11">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {Object.entries(applicationStatusConfig).map(([value, config]) => {
//                           const Icon = config.icon;
//                           return (
//                             <SelectItem key={value} value={value}>
//                               <div className="flex items-center gap-2">
//                                 <Icon className="w-4 h-4" />
//                                 {config.label}
//                               </div>
//                             </SelectItem>
//                           );
//                         })}
//                       </SelectContent>
//                     </Select>
//                   </div>

//                   {/* Bouton */}
//                   <Button
//                     className="w-full gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
//                     size="sm"
//                   >
//                     Mettre à jour le statut
//                   </Button>
//                 </div>
//               </StatCard>

//               {/* Actions rapides */}
//               <StatCard
//               title="Actions rapides"
//               value=""
//               variant="info"
//               main={false}
//               icon={Zap}
//               // compact
//             >
//               {/* All your previous content goes here */}
//               <div className="pt-4 space-y-3">

//                 <Button 
//                   className="w-fit justify-start gap-3 h-12 hover:bg-blue-50 transition-colors " 
//                   variant="outline"
//                   onClick={() => setShowInterviewForm(true)}
//                 >
//                   <div className=" bg-blue-100 rounded-lg ">
//                     <Calendar className="w-4 h-4 text-blue-600" />
//                   </div>
//                   <span className="font-medium">Planifier entretien</span>
//                 </Button>

//                 <Button 
//                   className="w-fit  justify-start gap-3 h-12 hover:bg-purple-50 transition-colors" 
//                   variant="outline"
//                   onClick={() => setShowEvaluationForm(true)}
//                 >
//                   <div className=" bg-purple-100 rounded-lg">
//                     <Award className="w-4 h-4 text-purple-600" />
//                   </div>
//                   <span className="font-medium">Ajouter évaluation</span>
//                 </Button>

//                 <Button 
//                   className="w-fit  justify-start gap-3 h-12 hover:bg-green-50 transition-colors" 
//                   variant="outline"
//                 >
//                   <div className=" bg-green-100 rounded-lg">
//                     <Mail className="w-4 h-4 text-green-600" />
//                   </div>
//                   <span className="font-medium">Envoyer email</span>
//                 </Button>

//                 <Button 
//                   className="w-fit justify-start gap-3 h-12 hover:bg-orange-50 transition-colors" 
//                   variant="outline"
//                 >
//                   <div className=" bg-orange-100 rounded-lg">
//                     <Download className="w-4 h-4 text-orange-600" />
//                   </div>
//                   <span className="font-medium">Télécharger CV</span>
//                 </Button>

//                 <Separator className="my-4" />

//                 {/* {application.status === 'accepted' && (
//                   <Button 
//                     className="w-full gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
//                     size="lg"
//                   >
//                     <UserPlus className="w-4 h-4" />
//                     Intégrer au personnel
//                   </Button>
//                 )} */}

//                 {application.status !== 'rejected' && application.status !== 'accepted' && (
//                   <>
//                     <Button 
//                       className="w-full gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
//                       size="sm"
//                     >
//                       Accepter la candidature
//                     </Button>

//                     <Button 
//                       variant="destructive" 
//                       className="w-full gap-2"
//                       size="sm"
//                     >
//                       Refuser la candidature
//                     </Button>
//                   </>
//                 )}

//               </div>
//               </StatCard>


//               {/* Notes internes */}
//              <StatCard
//                 title="Notes internes"
//                 value=""
//                 icon={MessageSquare}
//                 variant="warning"
//                 main={false}
//                 className="border border-yellow-200"
//               >
//               <div className="space-y-3 mt-3">
//                 <Textarea
//                   placeholder="Ajoutez des notes sur cette candidature..."
//                   rows={4}
//                   defaultValue={application.notes}
//                 />

//                 <Button size="sm" className="w-full gap-2">
//                   Sauvegarder les notes
//                 </Button>
//               </div>
//             </StatCard>

//             </div>
//           </div>
//           </form>
//         </div>

//        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//         <div className="flex items-center space-x-3 justify-end">
//             <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
//             <Button variant="outline" className="gap-2">
//               <Download className="w-4 h-4" />
//               Exporter le dossier
//             </Button>
//         </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Dialog pour ajouter une évaluation
// const EvaluationFormDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => {
//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             Nouvelle évaluation
//           </DialogTitle>
//           <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//             Évaluez le candidat selon plusieurs critères
//           </DialogDescription>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//           <form className="space-y-4">
//           <div className="grid grid-cols-1 gap-4">
//             <div className="space-y-2">
//               <Label>Évaluateur *</Label>
//               <Input placeholder="Votre nom complet" />
//             </div>
//             <div className="space-y-2">
//               <Label>Fonction *</Label>
//               <Input placeholder="ex: Directeur du département" />
//             </div>
//           </div>

//           <Separator />

//           <div className="space-y-4">
//             <Label className="text-base font-semibold">Critères d'évaluation</Label>
            
//             {['Expertise technique', 'Compétences pédagogiques', 'Recherche et publications', 'Leadership et management'].map((criterion) => (
//               <div key={criterion} className="space-y-2">
//                 <div className="flex items-center justify-between">
//                   <Label className="text-sm">{criterion}</Label>
//                   <span className="text-sm font-semibold">75%</span>
//                 </div>
//                 <Progress value={75} className="h-3" />
//               </div>
//             ))}
//           </div>

//           <Separator />

//           <div className="space-y-2">
//             <Label>Commentaire général *</Label>
//             <Textarea 
//               rows={4}
//               placeholder="Partagez votre évaluation détaillée du candidat..."
//             />
//           </div>

//           <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
//             <p className="text-sm text-blue-800">
//               💡 Cette évaluation sera visible par tous les membres du comité de recrutement
//             </p>
//           </div>
//           </form>
//         </div>

//         <DialogFooter className="p-4 md:p-3.5 border-t border-slate-200 bg-slate-50">
//           <div className="flex items-center space-x-3 justify-end">
//             <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
//             <Button className="gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
//               <CheckCircle2 className="w-4 h-4" />
//               Enregistrer l'évaluation
//             </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Dialog pour planifier un entretien
// const InterviewFormDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => {
//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <DialogTitle className="text-left text-2xl font-bold text-slate-900">
//             {/* <Video className="w-6 h-6 text-blue-600" /> */}
//             Planifier un entretien
//           </DialogTitle>
//           <DialogDescription className="text-left text-sm text-slate-500 mt-1">
//             Organisez un entretien avec le candidat
//           </DialogDescription>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
         
//          <form className="space-y-4">
//             {/* Type + Interviewer (Full width) */}
//             <div className="grid grid-cols-1 gap-4">
//               <div className="space-y-2 w-full">
//                 <Label>Type d'entretien *</Label>
//                 <Select>
//                   <SelectTrigger className="w-full">
//                     <SelectValue placeholder="Sélectionner" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="phone">
//                       <div className="flex items-center gap-2">
//                         <Phone className="w-4 h-4" />
//                         Téléphonique
//                       </div>
//                     </SelectItem>
//                     <SelectItem value="video">
//                       <div className="flex items-center gap-2">
//                         <Video className="w-4 h-4" />
//                         Visioconférence
//                       </div>
//                     </SelectItem>
//                     <SelectItem value="onsite">
//                       <div className="flex items-center gap-2">
//                         <Building className="w-4 h-4" />
//                         Sur site
//                       </div>
//                     </SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-2 w-full">
//                 <Label>Intervieweur(s) *</Label>
//                 <Input className="w-full" placeholder="Nom de l'intervieweur" />
//               </div>
//             </div>

//             {/* Date + Time — force full width */}
//             {/* DATE PICKER */}
//             <div className="space-y-2 w-full">
//               <DatePicker 
//                 label="Date *"
//                 onChange={(d) => console.log("Selected date:", d)}
//               />
//             </div>

//             {/* TIME INPUT */}
//             <div className="space-y-2 w-full">
//               <Label>Heure *</Label>
//               <Input type="time" className="w-full" />
//             </div>

//             {/* Location */}
//             <div className="space-y-2 w-full">
//               <Label>Lieu / Lien de réunion</Label>
//               <Input
//                 className="w-full"
//                 placeholder="ex: https://meet.google.com/xxx ou Salle A, Bâtiment principal"
//               />
//             </div>

//             {/* Notes */}
//             <div className="space-y-2 w-full">
//               <Label>Notes / Agenda</Label>
//               <Textarea
//                 className="w-full"
//                 rows={4}
//                 placeholder="Points à aborder lors de l'entretien..."
//               />
//             </div>

//             {/* Switch */}
//             <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
//               <div className="flex items-center gap-3">
//                 <Mail className="w-5 h-5 text-green-600" />
//                 <div>
//                   <p className="font-medium text-sm text-green-900">Envoyer une invitation</p>
//                   <p className="text-xs text-green-700">Email automatique au candidat</p>
//                 </div>
//               </div>
//               <Switch defaultChecked />
//             </div>
//          </form>

//         </div>
//         <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
//           <div className="flex items-center space-x-3 justify-end">
//             <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
//             <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
//               <Calendar className="w-4 h-4" />
//               Planifier l'entretien
//             </Button>
//           </div>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Main Component
// export default function RecruitmentManagement() {
//   const [activeTab, setActiveTab] = useState<'offers' | 'applications'>('offers');
//   const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
//   const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null);
//   const [showApplicationModal, setShowApplicationModal] = useState(false);
//   const [showJobDetailModal, setShowJobDetailModal] = useState(false);
//   const [showJobFormModal, setShowJobFormModal] = useState(false);
//   const [showDeleteDialog, setShowDeleteDialog] = useState(false);
//   const [showEvaluationForm, setShowEvaluationForm] = useState(false);
//   const [showInterviewForm, setShowInterviewForm] = useState(false);
//   const [itemToDelete, setItemToDelete] = useState<{ type: 'job' | 'app'; id: string; title: string } | null>(null);

//   const stats = useMemo(() => {
//     const accepted = mockApplications.filter(a => a.status === 'accepted').length;
//     const total = mockApplications.length;
    
//     return {
//       totalOffers: mockJobOffers.length,
//       publishedOffers: mockJobOffers.filter(o => o.status === 'published').length,
//       totalApplications: total,
//       newApplications: mockApplications.filter(a => a.status === 'new').length,
//       preselected: mockApplications.filter(a => a.status === 'preselected').length,
//       interviews: mockApplications.filter(a => a.status === 'interview').length,
//       accepted,
//       conversionRate: total > 0 ? Math.round((accepted / total) * 100) : 0,
//     };
//   }, []);

//    const handleDeleteConfirm = () => {
//           setShowDeleteDialog(false);
//         }

//   // Colonnes pour la table des offres
//   const jobColumns: TableColumn<JobOffer>[] = [
//     { 
//       key: 'title', 
//       label: 'Poste', 
//       priority: 'medium',
//       render: (val, row) => (
//         <div>
//           <div className="font-semibold text-base">{val}</div>
//           <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
//             <Building className="w-3 h-3" />
//             {row.department}
//           </div>
//         </div>
//       )
//     },
//     { 
//       key: 'status', 
//       label: 'Statut', 
//       priority: 'low', 
//       render: (val) => {
//         const config = statusConfig[val as keyof typeof statusConfig];
//         const Icon = config.icon;
//         return (
//           <Badge className={`${config.color} px-2.5 py-1 flex items-center gap-1.5 w-fit`}>
//             <Icon className="w-3.5 h-3.5" />
//             {config.label}
//           </Badge>
//         );
//       }
//     },
//     { 
//       key: 'deadline', 
//       label: 'Date limite', 
//       priority: 'medium', 
//       render: (val) => {
//         const daysRemaining = Math.ceil((new Date(val).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
//         return (
//           <div>
//             <div className="font-medium">{new Date(val).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</div>
//             <div className={`text-xs ${daysRemaining < 7 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>
//               {daysRemaining > 0 ? `${daysRemaining}j restants` : 'Expirée'}
//             </div>
//           </div>
//         );
//       }
//     },
//     { 
//       key: 'applicationsCount', 
//       label: 'Candidatures', 
//       priority: 'medium', 
//       render: (val, row) => (
//         <div className="flex items-center gap-2">
//           <div className="flex items-center gap-1.5">
//             <Users className="w-4 h-4 text-blue-600" />
//             <span className="font-semibold text-blue-600">{val}</span>
//           </div>
//           {row.viewCount && (
//             <div className="flex items-center gap-1.5 text-muted-foreground">
//               <Eye className="w-3.5 h-3.5" />
//               <span className="text-sm">{row.viewCount}</span>
//             </div>
//           )}
//         </div>
//       )
//     },
//     { 
//       key: 'id', 
//       label: 'Actions', 
//       priority: 'high',
//       render: (val, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="h-8 w-8 p-0">
//               <MoreHorizontal className="h-4 w-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-48">
//             <DropdownMenuLabel>Actions</DropdownMenuLabel>
//             <DropdownMenuItem onClick={() => { setSelectedJob(row); setShowJobDetailModal(true); }}>
//               <Eye className="mr-2 h-4 w-4" />Voir les détails
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => { setSelectedJob(row); setShowJobFormModal(true); }}>
//               <Edit className="mr-2 h-4 w-4" />Modifier
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             {row.status === 'published' && (
//               <DropdownMenuItem>
//                 <Archive className="mr-2 h-4 w-4" />Mettre en brouillon
//               </DropdownMenuItem>
//             )}
//             {row.status === 'draft' && (
//               <DropdownMenuItem>
//                 <Send className="mr-2 h-4 w-4 text-green-600" />Publier
//               </DropdownMenuItem>
//             )}
//             <DropdownMenuItem>
//               <ExternalLink className="mr-2 h-4 w-4" />Page publique
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem 
//               onClick={() => { setItemToDelete({ type: 'job', id: row.id, title: row.title }); setShowDeleteDialog(true); }}
//               className="text-red-600"
//             >
//               <Trash2 className="mr-2 h-4 w-4" />Supprimer
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       )
//     },
//   ];

//   // Colonnes pour la table des candidatures
//   const appColumns: TableColumn<Application>[] = [
//     { 
//       key: 'candidateName', 
//       label: 'Candidat', 
//       priority: 'medium', 
//       render: (val, row) => (
//         <div className="flex items-center gap-3">
//           <Avatar 
//             fallback={row.candidateName} 
//             size='md' 
//             variant='info'
//             className="hidden md:flex"
//            />
//           <div>
//             <div className="font-semibold text-base">{val}</div>
//             <div className="text-xs text-muted-foreground">{row.candidateEmail}</div>
//             {row.currentPosition && (
//               <div className="text-xs text-muted-foreground mt-0.5">{row.currentPosition}</div>
//             )}
//           </div>
//         </div>
//       )
//     },
//     { 
//       key: 'jobTitle', 
//       label: 'Poste', 
//       priority: 'medium',
//       render: (val, row) => (
//         <div>
//           <div className="font-medium">{val}</div>
//           <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
//             <MapPin className="w-3 h-3" />
//             {row.location}
//           </div>
//         </div>
//       )
//     },
//     { 
//       key: 'status', 
//       label: 'Statut', 
//       priority: 'low', 
//       render: (val) => {
//         const config = applicationStatusConfig[val as keyof typeof applicationStatusConfig];
//         const Icon = config.icon;
//         return (
//           <Badge className={`${config.color} px-2.5 py-1 flex items-center gap-1.5 w-fit`}>
//             <Icon className="w-3.5 h-3.5" />
//             {config.label}
//           </Badge>
//         );
//       }
//     },
//     { 
//       key: 'score', 
//       label: 'Score', 
//       priority: 'medium', 
//       render: (val) => {
//         const getScoreColor = (score: number) => {
//           if (score >= 85) return { bg: 'bg-green-500', text: 'text-green-600', ring: 'ring-green-200' };
//           if (score >= 70) return { bg: 'bg-blue-500', text: 'text-blue-600', ring: 'ring-blue-200' };
//           if (score >= 60) return { bg: 'bg-yellow-500', text: 'text-yellow-600', ring: 'ring-yellow-200' };
//           return { bg: 'bg-red-500', text: 'text-red-600', ring: 'ring-red-200' };
//         };
//         const colors = getScoreColor(val);
        
//         return (
//           <div className="flex items-center gap-3">
//             <div className="relative w-12 h-12">
//               <svg className="w-12 h-12 transform -rotate-90">
//                 <circle
//                   cx="24"
//                   cy="24"
//                   r="20"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                   fill="none"
//                   className="text-gray-200"
//                 />
//                 <circle
//                   cx="24"
//                   cy="24"
//                   r="20"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                   fill="none"
//                   strokeDasharray={`${2 * Math.PI * 20}`}
//                   strokeDashoffset={`${2 * Math.PI * 20 * (1 - val / 100)}`}
//                   className={colors.text}
//                   strokeLinecap="round"
//                 />
//               </svg>
//               <div className="absolute inset-0 flex items-center justify-center">
//                 <span className={`text-xs font-bold ${colors.text}`}>{val}</span>
//               </div>
//             </div>
//           </div>
//         );
//       }
//     },
//     { 
//       key: 'submittedAt', 
//       label: 'Soumise', 
//       priority: 'medium',
//       render: (val) => {
//         const date = new Date(val);
//         const now = new Date();
//         const diffTime = Math.abs(now.getTime() - date.getTime());
//         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
//         return (
//           <div>
//             <div className="font-medium">{date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</div>
//             <div className="text-xs text-muted-foreground">Il y a {diffDays}j</div>
//           </div>
//         );
//       }
//     },
//     { 
//       key: 'id', 
//       label: 'Actions', 
//       priority: 'high',
//       render: (val, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="h-8 w-8 p-0">
//               <MoreHorizontal className="h-4 w-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-52">
//             <DropdownMenuLabel>Actions</DropdownMenuLabel>
//             <DropdownMenuItem onClick={() => { setSelectedApplication(row); setShowApplicationModal(true); }}>
//               <Eye className="mr-2 h-4 w-4" />Voir le dossier complet
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => setShowInterviewForm(true)}>
//               <Calendar className="mr-2 h-4 w-4" />Planifier un entretien
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => setShowEvaluationForm(true)}>
//               <Award className="mr-2 h-4 w-4" />Ajouter une évaluation
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem>
//               <Download className="mr-2 h-4 w-4" />Télécharger le CV
//             </DropdownMenuItem>
//             <DropdownMenuItem>
//               <Mail className="mr-2 h-4 w-4" />Envoyer un email
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             {row.status === 'accepted' && (
//               <DropdownMenuItem className="text-green-600">
//                 <UserPlus className="mr-2 h-4 w-4" />Intégrer au personnel
//               </DropdownMenuItem>
//             )}
//             {row.status !== 'accepted' && row.status !== 'rejected' && (
//               <>
//                 <DropdownMenuItem className="text-green-600">
//                   <CheckCircle2 className="mr-2 h-4 w-4" />Accepter
//                 </DropdownMenuItem>
//                 <DropdownMenuItem className="text-red-600">
//                   <XCircle className="mr-2 h-4 w-4" />Refuser
//                 </DropdownMenuItem>
//               </>
//             )}
//           </DropdownMenuContent>
//         </DropdownMenu>
//       )
//     },
//   ];

//   return (
//     <>
//       <PageHeader 
//         title='Gestion du Recrutement' 
//         description='Pilotez vos offres et candidatures avec intelligence'
//       >
//         <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
//           <Button variant="outline" className="gap-2 hover:bg-white" size="sm">
//             <Download className="w-4 h-4" />
//             <span className="hidden sm:inline">Exporter</span>
//           </Button>
//           <Button 
//             onClick={() => { setSelectedJob(null); setShowJobFormModal(true); }} 
//             className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all" 
//             size="sm"
//           >
//             <Plus className="w-4 h-4" />
//             Nouvelle offre
//           </Button>
//         </div>
//       </PageHeader>

//       <div className='p-2 md:p-4 xl:p-6'>
//         {/* Stats Cards - Version améliorée */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
//           <StatCard title='Offres actives' value={stats.publishedOffers} icon={TrendingUp} variant='info' compact/>
//           <StatCard title='Candidatures' value={stats.totalApplications} icon={Sparkles} variant='success' compact/>
//           <StatCard title='En entretien' value={stats.preselected + stats.interviews} icon={Video} variant='purple' compact/>
//           <StatCard title='Validé' value={`${stats.conversionRate}`} icon={CheckCircle2} variant='info' compact/>
//         </div>

//         <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'offers' | 'applications')} className="space-y-6">
//           <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
//               <TabsTrigger value="offers" 
//                 className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
//               >
//               <Briefcase className="w-5 h-5" />Offres d'emploi
//               </TabsTrigger>
//               <TabsTrigger value="applications" 
//                 className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
//               >
//                 <Users className="w-5 h-5" />Candidatures
//                  <Badge variant="secondary" className="ml-2 bg-gray-100 data-[state=active]:bg-white">{mockApplications.length}</Badge>
//               </TabsTrigger>
//           </TabsList>
          
//           <TabsContent value="offers">
//             <ContentLayout 
//               title="Offres d'emploi"
//               description='Gérez vos postes ouverts et suivez leur performance'
//             >
//               <ResponsiveTable
//                 columns={jobColumns}
//                 data={mockJobOffers}
//                 searchKey={['title', 'department']}
//                 paginate={10}
//                 filters={[
//                   { 
//                     key: 'status', 
//                     values: [
//                       { label: 'Brouillon', value: 'draft' },
//                       { label: 'Publiée', value: 'published' },
//                       { label: 'Expirée', value: 'expired' },
//                     ]
//                   },
//                   { 
//                     key: 'department',
//                     values: [
//                       { label: 'Département Infirmier', value: 'Département Infirmier' },
//                       { label: 'Département Médical', value: 'Département Médical' },
//                       { label: 'Département Pharmacie', value: 'Département Pharmacie' },
//                     ]
//                   },
//                 ]}
//               />
//             </ContentLayout>
//           </TabsContent>

//           <TabsContent value="applications">
//             <ContentLayout 
//               title='Candidatures'
//               description='Gérez et évaluez les candidats pour vos postes ouverts'
//             >
//               <ResponsiveTable
//                 columns={appColumns}
//                 data={mockApplications}
//                 searchKey={['candidateName', 'candidateEmail', 'jobTitle', 'location']}
//                 paginate={10}
//                 filters={[
//                   { 
//                     key: 'status',
//                     values: [
//                       { label: 'Nouvelles', value: 'new' },
//                       { label: 'Présélectionnées', value: 'preselected' },
//                       { label: 'En entretien', value: 'interview' },
//                       { label: 'Acceptées', value: 'accepted' },
//                       { label: 'Refusées', value: 'rejected' },
//                     ]
//                   },
//                   {
//                     key: 'jobTitle',
//                     values: [
//                       { label: 'Enseignant Sciences Infirmières', value: 'Enseignant Sciences Infirmières' },
//                       { label: 'Maître Assistant en Médecine', value: 'Maître Assistant en Médecine' },
//                     ]
//                   },
//                 ]}
//               />
//             </ContentLayout>
//           </TabsContent>
//         </Tabs>

//         {/* Dialogs */}
//         <JobDetailDialog open={showJobDetailModal} onOpenChange={setShowJobDetailModal} job={selectedJob} />
//         <JobFormDialog open={showJobFormModal} onOpenChange={setShowJobFormModal} job={selectedJob} />
//         <ApplicationDetailDialog open={showApplicationModal} onOpenChange={setShowApplicationModal} application={selectedApplication} />
//         <EvaluationFormDialog open={showEvaluationForm} onOpenChange={setShowEvaluationForm} />
//         <InterviewFormDialog open={showInterviewForm} onOpenChange={setShowInterviewForm} />

//               {/* Delete Confirmation */}
//               <ConfirmActionDialog
//                 open={showDeleteDialog}
//                 onOpenChange={setShowDeleteDialog}
//                 onConfirm={handleDeleteConfirm}
//                 title="Confirmer la suppression"
//                 // description="Cette action est irréversible"
//                description={
//                   `Êtes-vous sûr de vouloir supprimer "${itemToDelete?.title}" ?\n` +
//                   `Cette action est irréversible.\n` + 
//                   (itemToDelete?.type === 'job' 
//                     ? 'Toutes les candidatures associées seront également supprimées.' 
//                     : ''
//                   )
//                 }
//                 confirmLabel="  Supprimer définitivement"
//                 cancelLabel=" Annuler"
//               />
                
//       </div>
//     </>
//   );
// }





// // Dialog moderne pour les détails du job (peut être déplacé dans un fichier séparé si complexe)
// const JobDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null; urgencyConfig: any }> = ({ open, onOpenChange, job, urgencyConfig }) => {
//   if (!job) return null;

//   const StatusIcon = statusConfig[job.status].icon;
//   const daysRemaining = Math.ceil((new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="md:min-w-[800px] max-h-[95vh] p-0 gap-0 overflow-hidden">
//         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//           <div className="flex items-start justify-between">
//             <div className="flex-1">
//               <DialogTitle className="text-left text-2xl font-bold text-slate-900">{job.title}</DialogTitle>
//               <DialogDescription className="text-left text-sm text-slate-500 mt-1 space-y-1">
//                 <span className="flex items-center gap-1.5"><Building className="w-4 h-4" />{job.department}</span>
//                 <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}</span>
//                 <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{job.contractType}</span>
//               </DialogDescription>
//             </div>
//             <Badge className={`${statusConfig[job.status].color} px-3 py-1.5 flex items-center gap-1.5`}>
//               <StatusIcon className="w-3.5 h-3.5" />
//               {statusConfig[job.status].label}
//             </Badge>
//           </div>
//         </DialogHeader>

//         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
//           {/* Stats rapides */}
//           <div className="grid grid-cols-3 gap-4">
//             <Card className="border-2 hover:border-blue-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2"><Users className="w-8 h-8 text-blue-600" /></div>
//                 <p className="text-3xl font-bold text-blue-600">{job.applicationsCount}</p>
//                 <p className="text-sm text-muted-foreground mt-1">Candidatures</p>
//               </CardContent>
//             </Card>
//             <Card className="border-2 hover:border-green-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2"><Eye className="w-8 h-8 text-green-600" /></div>
//                 <p className="text-3xl font-bold text-green-600">{job.viewCount}</p>
//                 <p className="text-sm text-muted-foreground mt-1">Vues</p>
//               </CardContent>
//             </Card>
//             <Card className="border-2 hover:border-purple-200 transition-colors">
//               <CardContent className="pt-6 text-center">
//                 <div className="flex items-center justify-center mb-2"><Calendar className="w-8 h-8 text-purple-600" /></div>
//                 <p className="text-lg font-bold text-purple-600">{daysRemaining > 0 ? `${daysRemaining} jours` : 'Expirée'}</p>
//                 <p className="text-sm text-muted-foreground mt-1">Restants</p>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Informations principales et Description (le reste du contenu détaillé) */}
//           <Card className="border-2">
//             <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
//               <CardTitle className="text-lg flex items-center gap-2"><Briefcase className="w-5 h-5 text-blue-600" />Détails Clés</CardTitle>
//             </CardHeader>
//             <CardContent className="pt-6">
//               <div className="grid grid-cols-2 gap-6">
//                 <div>
//                   <h4 className="text-sm font-semibold text-gray-500 uppercase">Type de Poste</h4>
//                   <p className="font-bold text-lg capitalize">{job.jobType}</p>
//                 </div>
//                 <div>
//                   <h4 className="text-sm font-semibold text-gray-500 uppercase">Expérience</h4>
//                   <p className="font-bold text-lg">{job.experience}</p>
//                 </div>
//                 <div>
//                   <h4 className="text-sm font-semibold text-gray-500 uppercase">Date Limite</h4>
//                   <p className="font-bold text-lg">{new Date(job.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
//                 </div>
//                 {job.salary && (
//                   <div>
//                     <h4 className="text-sm font-semibold text-gray-500 uppercase">Salaire (Min - Max)</h4>
//                     <p className="font-bold text-lg">{job.salary.min.toLocaleString()} - {job.salary.max.toLocaleString()} {job.salary.currency}</p>
//                   </div>
//                 )}
//               </div>
//             </CardContent>
//           </Card>

//           {job.description && (
//             <Card className="border-2">
//               <CardHeader><CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-purple-600" />Description</CardTitle></CardHeader>
//               <CardContent className="pt-6"><p className="text-base leading-relaxed text-gray-700">{job.description}</p></CardContent>
//             </Card>
//           )}

//           {/* ... Ajouter les autres sections (Responsabilités, Exigences, Avantages) de la même manière ... */}
//         </div>

//         <DialogFooter className="p-6 md:p-6 border-t border-slate-200 bg-slate-50 flex justify-end">
//           {job.status === 'published' && (
//             <Button variant="outline" className="gap-2 text-blue-600 border-blue-600 hover:bg-blue-50">
//               <ExternalLink className="w-4 h-4" />
//               Voir l'offre publique
//             </Button>
//           )}
//           <Button variant="outline" className="gap-2">
//             <Download className="w-4 h-4" />
//             Exporter PDF
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };
