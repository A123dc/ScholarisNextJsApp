/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Download, Calendar, Users, Briefcase, XCircle, Mail, Phone, MapPin, Building, Target, Award, Eye, MoreVertical, Edit2, Trash2, Archive, UserPlus } from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';
import ContentLayout from '@/layout/ContentLayout';
import { Avatar } from '@/components/custom-ui/Avatar';

// Recreate the userData shape based on the error message:
interface IUserDataHook {
    userList: any[]; 
    userDetail: any | null; 
    loadingUserData: boolean;
    fetchError: string | null;
    clearFetchError: () => void;
    // ... 6 more properties from useUserData hook ...
    processing: boolean;
    handleCreateUser: (data: any) => Promise<any>; 
}

interface UserSectionProps {
    roles: any[]; 
    userData: IUserDataHook;
}


interface JobOffer {
    id: string;
    title: string;
    department: string;
    status: 'draft' | 'published' | 'expired';
    deadline: string;
    applicationsCount: number;
    createdAt: string;
    viewCount?: number;
    description?: string;
    jobType?: string;
}

interface Application {
    id: string;
    jobOfferId: string;
    jobTitle: string;
    candidateName: string;
    candidateEmail: string;
    candidatePhone: string;
    status: 'new' | 'preselected' | 'interview' | 'accepted' | 'rejected';
    submittedAt: string;
    score: number;
    experience: string;
    location: string;
    linkedin?: string;
    evaluations?: Array<{
        evaluator: string;
        score: number;
        comment: string;
    }>;
}

// Mock Data
const mockJobOffers: JobOffer[] = [
    { id: '1', title: 'Enseignant en Sciences Infirmières', department: 'Département Infirmier', status: 'published', deadline: '2025-12-15', applicationsCount: 24, createdAt: '2025-11-01', viewCount: 342, description: 'Recherche enseignant expérimenté', jobType: 'permanent' },
    { id: '2', title: 'Maître Assistant en Médecine', department: 'Département Médical', status: 'published', deadline: '2025-12-20', applicationsCount: 18, createdAt: '2025-11-05', viewCount: 289, description: 'Poste assistant médical', jobType: 'vacataire' },
    { id: '3', title: 'Chargé de Cours - Pharmacie', department: 'Département Pharmacie', status: 'draft', deadline: '2025-12-30', applicationsCount: 0, createdAt: '2025-11-10', viewCount: 0, description: 'Cours de pharmacologie', jobType: 'permanent' },
];

const mockApplications: Application[] = [
    { id: '1', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Marie Dupont', candidateEmail: 'marie.dupont@email.com', candidatePhone: '+237 690 123 456', status: 'new', submittedAt: '2025-11-15', score: 85, experience: '7 ans', location: 'Yaoundé' },
    { id: '2', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Prof. Jean Kouam', candidateEmail: 'jean.kouam@email.com', candidatePhone: '+237 677 234 567', status: 'preselected', submittedAt: '2025-11-12', score: 92, experience: '10 ans', location: 'Douala', evaluations: [{ evaluator: 'Dr. Mbarga', score: 90, comment: 'Excellent profil' }] },
    { id: '3', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Sarah Mbarga', candidateEmail: 'sarah.mbarga@email.com', candidatePhone: '+237 655 345 678', status: 'preselected', submittedAt: '2025-11-10', score: 88, experience: '5 ans', location: 'Yaoundé' },
    { id: '4', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Paul Nkolo', candidateEmail: 'paul.nkolo@email.com', candidatePhone: '+237 699 456 789', status: 'accepted', submittedAt: '2025-11-08', score: 95, experience: '12 ans', location: 'Yaoundé', evaluations: [{ evaluator: 'Dr. Mbarga', score: 95, comment: 'Candidat exceptionnel' }] },
];

const statusConfig = {
    draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
    published: { label: 'Publiée', color: 'bg-green-100 text-green-800' },
    expired: { label: 'Expirée', color: 'bg-red-100 text-red-800' },
};

const applicationStatusConfig = {
    new: { label: 'Nouvelles', color: 'bg-blue-100 text-blue-800' },
    preselected: { label: 'Présélectionnées', color: 'bg-purple-100 text-purple-800' },
    interview: { label: 'En entretien', color: 'bg-yellow-100 text-yellow-800' },
    accepted: { label: 'Acceptées', color: 'bg-green-100 text-green-800' },
    rejected: { label: 'Refusées', color: 'bg-red-100 text-red-800' },
};


// Job Detail Dialog
const JobDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null; onEdit: () => void }> = ({ open, onOpenChange, job, onEdit }) => {
    if (!job) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{job.title}</DialogTitle>
                    <DialogDescription>Détails de l&apos;offre d&apos;emploi</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label className="text-sm text-gray-600">Département</Label>
                            <p className="font-medium">{job.department}</p>
                        </div>
                        <div>
                            <Label className="text-sm text-gray-600">Type de poste</Label>
                            <p className="font-medium capitalize">{job.jobType}</p>
                        </div>
                        <div>
                            <Label className="text-sm text-gray-600">Date limite</Label>
                            <p className="font-medium">{new Date(job.deadline).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div>
                            <Label className="text-sm text-gray-600">Statut</Label>
                            <Badge className={statusConfig[job.status].color}>{statusConfig[job.status].label}</Badge>
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <Label className="text-sm text-gray-600">Description</Label>
                        <p className="mt-2 text-gray-700">{job.description}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <p className="text-2xl font-bold text-blue-600">{job.applicationsCount}</p>
                            <p className="text-sm text-gray-600">Candidatures</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                            <p className="text-2xl font-bold text-green-600">{job.viewCount}</p>
                            <p className="text-sm text-gray-600">Vues</p>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
                    <Button onClick={onEdit} className="gap-2">
                        <Edit2 className="w-4 h-4" />
                        Modifier
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Job Form Dialog (simplifié en 2 étapes)
const JobFormDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null }> = ({ open, onOpenChange, job }) => {
    const [formData, setFormData] = useState({
        title: job?.title || '',
        department: job?.department || '',
        jobType: job?.jobType || '',
        description: job?.description || '',
        deadline: job?.deadline || '',
    });

    const updateField = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    {/* FIXED: Unescaped apostrophe on line 628 */}
                    <DialogTitle>{job ? 'Modifier l\'offre' : 'Nouvelle offre'}</DialogTitle>
                    <DialogDescription>Remplissez les informations de l&apos;offre d&apos;emploi</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Titre du poste *</Label>
                        <Input id="title" value={formData.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Ex: Enseignant en Sciences Infirmières" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="department">Département *</Label>
                            <Select value={formData.department} onValueChange={(value) => updateField('department', value)}>
                                <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
                                    <SelectItem value="Département Médical">Département Médical</SelectItem>
                                    <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="jobType">Type de poste *</Label>
                            <Select value={formData.jobType} onValueChange={(value) => updateField('jobType', value)}>
                                <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="permanent">Permanent</SelectItem>
                                    <SelectItem value="vacataire">Vacataire</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description *</Label>
                        <Textarea id="description" value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Décrivez le poste..." rows={6} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="deadline">Date limite *</Label>
                        <Input id="deadline" type="date" value={formData.deadline} onChange={(e) => updateField('deadline', e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button variant="outline">Enregistrer en brouillon</Button>
                    <Button className="bg-blue-600 hover:bg-blue-700">
                        {job ? 'Mettre à jour' : 'Publier'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Application Detail Dialog (layout amélioré)
const ApplicationDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: Application | null }> = ({ open, onOpenChange, application }) => {
    if (!application) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle className="text-2xl">Détails de la candidature</DialogTitle>
                    <DialogDescription>{application.jobTitle}</DialogDescription>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto space-y-6 py-4">
                    {/* Candidat Info */}
                    <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                        <Avatar fallback={application.candidateName} size="lg" variant="info" />
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-gray-900">{application.candidateName}</h3>
                            <p className="text-gray-600">{application.experience} d&apos;expérience</p>
                            <div className="flex flex-wrap gap-4 mt-3 text-sm">
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Mail className="w-4 h-4" />
                                    <span>{application.candidateEmail}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Phone className="w-4 h-4" />
                                    <span>{application.candidatePhone}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <MapPin className="w-4 h-4" />
                                    <span>{application.location}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-bold text-blue-600">{application.score}%</div>
                            <p className="text-sm text-gray-600">Score</p>
                        </div>
                    </div>

                    {/* Statut & Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Statut actuel</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Select defaultValue={application.status}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(applicationStatusConfig).map(([value, config]) => (
                                            <SelectItem key={value} value={value}>{config.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Actions rapides</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button className="w-full" variant="outline" size="sm">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    Planifier entretien
                                </Button>
                                {application.status === 'accepted' && (
                                    <Button className="w-full bg-green-600 hover:bg-green-700 text-white" size="sm">
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Intégrer
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Évaluations */}
                    {application.evaluations && application.evaluations.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="w-5 h-5" />
                                    Évaluations ({application.evaluations.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {application.evaluations.map((item, index) => (
                                    <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-semibold">{item.evaluator}</span>
                                            <Badge variant="secondary">{item.score}%</Badge>
                                        </div>
                                        <p className="text-sm text-gray-600">{item.comment}</p>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>

                <DialogFooter className="border-t pt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
                    <Button variant="destructive">
                        <XCircle className="w-4 h-4 mr-2" />
                        Refuser
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Main Component (Component must be renamed or given the props signature)
// Since this file is imported as 'UserSection', we'll rename it locally 
// or keep the default export name and apply the props interface.
export default function RecruitmentManagement({ 
    roles, // FIXED: Destructure the prop to prevent unused-vars error
    userData // FIXED: Destructure the prop to prevent unused-vars error
}: UserSectionProps) {
   void roles;
   void userData;

    const [activeTab, setActiveTab] = useState<'offers' | 'applications'>('offers');
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
    const [selectedJob, setSelectedJob] = useState<JobOffer | null>(null);
    const [showApplicationModal, setShowApplicationModal] = useState(false);
    const [showJobDetailModal, setShowJobDetailModal] = useState(false);
    const [showJobFormModal, setShowJobFormModal] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [jobToDelete, setJobToDelete] = useState<JobOffer | null>(null);

    const stats = useMemo(() => ({
        totalOffers: mockJobOffers.length,
        publishedOffers: mockJobOffers.filter(o => o.status === 'published').length,
        totalApplications: mockApplications.length,
        newApplications: mockApplications.filter(a => a.status === 'new').length,
        preselected: mockApplications.filter(a => a.status === 'preselected').length,
        conversionRate: Math.round((mockApplications.filter(a => a.status === 'accepted').length / mockApplications.length) * 100),
    }), []);

    const handleViewJob = (job: JobOffer) => {
        setSelectedJob(job);
        setShowJobDetailModal(true);
    };

    const handleEditJob = (job: JobOffer) => {
        setSelectedJob(job);
        setShowJobDetailModal(false);
        setShowJobFormModal(true);
    };

    const handleDeleteJob = (job: JobOffer) => {
        setJobToDelete(job);
        setShowDeleteDialog(true);
    };

    const handleMoveToDraft = (job: JobOffer) => {
        console.log('Moving to draft:', job.id);
        // API call here
    };

    // Colonnes pour la table des offres
    const jobColumns: TableColumn<JobOffer>[] = [
        { key: 'title', label: 'Titre', priority: 'high' },
        { key: 'department', label: 'Département', priority: 'high', render: (val) => <div className="flex items-center gap-2"><Building className="w-4 h-4 text-gray-400" />{val}</div> },
        { key: 'status', label: 'Statut', priority: 'high', render: (val) => <Badge className={statusConfig[val as keyof typeof statusConfig].color}>{statusConfig[val as keyof typeof statusConfig].label}</Badge> },
        { key: 'deadline', label: 'Date limite', priority: 'medium', render: (val) => new Date(val).toLocaleDateString('fr-FR') },
        { key: 'applicationsCount', label: 'Candidatures', priority: 'high', render: (val) => <Badge variant="secondary" className="font-semibold">{val}</Badge> },
        { 
            key: 'id', 
            label: 'Actions', 
            priority: 'high',
            render: (val, row) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => handleViewJob(row)}>
                            <Eye className="w-4 h-4 mr-2" />
                            Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditJob(row)}>
                            <Edit2 className="w-4 h-4 mr-2" />
                            Modifier
                        </DropdownMenuItem>
                        {row.status === 'published' && (
                            <DropdownMenuItem onClick={() => handleMoveToDraft(row)}>
                                <Archive className="w-4 h-4 mr-2" />
                                Mettre en brouillon
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteJob(row)} className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    ];

    // Colonnes pour la table des candidatures
    const appColumns: TableColumn<Application>[] = [
        { 
            key: 'candidateName', 
            label: 'Candidat', 
            priority: 'high', 
            render: (val, row) => (
                <div className="flex items-center gap-3">
                    <Avatar fallback={row.candidateName} size='sm' variant='info'/>
                    <div>
                        <div className="font-medium">{val}</div>
                        <div className="text-xs text-gray-500">{row.candidateEmail}</div>
                    </div>
                </div>
            )
        },
        { key: 'jobTitle', label: 'Poste', priority: 'high' },
        { key: 'status', label: 'Statut', priority: 'high', render: (val) => <Badge className={applicationStatusConfig[val as keyof typeof applicationStatusConfig].color}>{applicationStatusConfig[val as keyof typeof applicationStatusConfig].label}</Badge> },
        { 
            key: 'score', 
            label: 'Score', 
            priority: 'high', 
            render: (val) => (
                <div className="flex items-center gap-2">
                    <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full ${val >= 80 ? 'bg-green-500' : val >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${val}%` }} />
                    </div>
                    <span className="font-semibold text-sm">{val}%</span>
                </div>
            )
        },
        { key: 'location', label: 'Localisation', priority: 'medium' },
        { 
            key: 'id', 
            label: 'Actions', 
            priority: 'high',
            render: (val, row) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => { setSelectedApplication(row); setShowApplicationModal(true); }}>
                            <Eye className="w-4 h-4 mr-2" />
                            Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <Calendar className="w-4 h-4 mr-2" />
                            Planifier entretien
                        </DropdownMenuItem>
                        {row.status === 'accepted' && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-green-600">
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Intégrer
                                </DropdownMenuItem>
                            </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                            <XCircle className="w-4 h-4 mr-2" />
                            Refuser
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    ];

    return (
        <div>
            <PageHeader title='Gestion du Recrutement' description='Pilotez vos offres et candidatures'>
                <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
                    <Button variant="outline" className="gap-2 flex-1 sm:flex-none" size="sm">
                        <Download className="w-4 h-4" />
                        <span>Exporter</span>
                    </Button>
                    <Button onClick={() => { setSelectedJob(null); setShowJobFormModal(true); }} className="gap-2 bg-blue-600 hover:bg-blue-700 flex-1 sm:flex-none" size="sm">
                        <Plus className="w-4 h-4" />
                        Nouvelle offre
                    </Button>
                </div>
            </PageHeader>

            <div className='p-2 md:p-4 lg:p-6'>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                    <StatCard title='Offres actives' value={stats.publishedOffers} icon={Briefcase} variant='info' compact />
                    <StatCard title='Candidatures' value={stats.totalApplications} icon={Users} variant='success' compact />
                    <StatCard title='Entretient' value={stats.preselected} icon={Target} variant='purple' compact />
                    <StatCard title='Taux conversion' value={stats.conversionRate} icon={Award} variant='warning' compact />
                </div>

                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'offers' | 'applications')} className="space-y-4 md:space-y-6 mt-4">
                    <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mb-2">
                        <TabsTrigger value="offers" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
                            <Briefcase className="w-4 h-4" />
                            <span>Offres</span>
                            <Badge variant="secondary" className="ml-1 md:ml-2 text-xs">{mockJobOffers.length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="applications" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
                            <Users className="w-4 h-4" />
                            <span>Candidatures</span>
                            <Badge variant="secondary" className="ml-1 md:ml-2 text-xs">{mockApplications.length}</Badge>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="offers">
                        <ContentLayout title='Liste des offres'>
                            <ResponsiveTable
                                columns={jobColumns}
                                data={mockJobOffers}
                                searchKey={['title', 'department']}
                                paginate={10}
                                filters={[
                                    { key: 'status', values: [
                                        { label: 'Brouillon', value: 'draft' },
                                        { label: 'Publiée', value: 'published' },
                                        { label: 'Expirée', value: 'expired' },
                                    ]},
                                    { key: 'department', values: [
                                        { label: 'Département Infirmier', value: 'Département Infirmier' },
                                        { label: 'Département Médical', value: 'Département Médical' },
                                        { label: 'Département Pharmacie', value: 'Département Pharmacie' },
                                    ]},
                                ]}
                            />
                        </ContentLayout>
                    </TabsContent>

                    <TabsContent value="applications">
                        <ContentLayout title='Liste des candidatures'>
                            <ResponsiveTable
                                columns={appColumns}
                                data={mockApplications}
                                searchKey={['candidateName', 'candidateEmail', 'jobTitle']}
                                paginate={10}
                                filters={[
                                    { key: 'status', values: [
                                        { label: 'Nouvelles', value: 'new' },
                                        { label: 'Présélectionnées', value: 'preselected' },
                                        { label: 'En entretien', value: 'interview' },
                                        { label: 'Acceptées', value: 'accepted' },
                                        { label: 'Refusées', value: 'rejected' },
                                    ]},
                                ]}
                            />
                            <ApplicationDetailDialog 
                                open={showApplicationModal} 
                                onOpenChange={setShowApplicationModal} 
                                application={selectedApplication} 
                            />
                        </ContentLayout>
                    </TabsContent>
                </Tabs>

                {/* Modals/Dialogs */}
                <JobDetailDialog
                    open={showJobDetailModal}
                    onOpenChange={setShowJobDetailModal}
                    job={selectedJob}
                    onEdit={() => {
                        setShowJobDetailModal(false);
                        setShowJobFormModal(true);
                    }}
                />

                <JobFormDialog 
                    open={showJobFormModal} 
                    onOpenChange={setShowJobFormModal} 
                    job={selectedJob} 
                />
                
                <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                            <AlertDialogDescription>
                                {/* FIXED: Unescaped apostrophe on line 681 */}
                                Êtes-vous sûr de vouloir supprimer l&apos;offre d&apos;emploi : **{jobToDelete?.title}** ? Cette action est irréversible.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => {
                                console.log('Deleting job:', jobToDelete?.id);
                                setJobToDelete(null);
                            }}>
                                Supprimer
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
}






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
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Separator } from '@/components/ui/separator';
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
// import { Plus, Download, Calendar, Users, Briefcase, XCircle, Mail, Phone, MapPin, Building, Target, Award, Eye, MoreVertical, Edit2, Trash2, Archive, UserPlus } from 'lucide-react';
// import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
// import PageHeader from '@/layout/PageHeader';
// import StatCard from '@/components/cards/StatCard';
// import ContentLayout from '@/layout/ContentLayout';
// import { Avatar } from '@/components/custom-ui/Avatar';
// import { useUserData } from '@/hooks/feature/users/useUserData';

// // Types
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
//   evaluations?: Array<{
//     evaluator: string;
//     score: number;
//     comment: string;
//   }>;
// }

// // Mock Data
// const mockJobOffers: JobOffer[] = [
//   { id: '1', title: 'Enseignant en Sciences Infirmières', department: 'Département Infirmier', status: 'published', deadline: '2025-12-15', applicationsCount: 24, createdAt: '2025-11-01', viewCount: 342, description: 'Recherche enseignant expérimenté', jobType: 'permanent' },
//   { id: '2', title: 'Maître Assistant en Médecine', department: 'Département Médical', status: 'published', deadline: '2025-12-20', applicationsCount: 18, createdAt: '2025-11-05', viewCount: 289, description: 'Poste assistant médical', jobType: 'vacataire' },
//   { id: '3', title: 'Chargé de Cours - Pharmacie', department: 'Département Pharmacie', status: 'draft', deadline: '2025-12-30', applicationsCount: 0, createdAt: '2025-11-10', viewCount: 0, description: 'Cours de pharmacologie', jobType: 'permanent' },
// ];

// const mockApplications: Application[] = [
//   { id: '1', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Marie Dupont', candidateEmail: 'marie.dupont@email.com', candidatePhone: '+237 690 123 456', status: 'new', submittedAt: '2025-11-15', score: 85, experience: '7 ans', location: 'Yaoundé' },
//   { id: '2', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Prof. Jean Kouam', candidateEmail: 'jean.kouam@email.com', candidatePhone: '+237 677 234 567', status: 'preselected', submittedAt: '2025-11-12', score: 92, experience: '10 ans', location: 'Douala', evaluations: [{ evaluator: 'Dr. Mbarga', score: 90, comment: 'Excellent profil' }] },
//   { id: '3', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Sarah Mbarga', candidateEmail: 'sarah.mbarga@email.com', candidatePhone: '+237 655 345 678', status: 'preselected', submittedAt: '2025-11-10', score: 88, experience: '5 ans', location: 'Yaoundé' },
//   { id: '4', jobOfferId: '1', jobTitle: 'Enseignant Sciences Infirmières', candidateName: 'Dr. Paul Nkolo', candidateEmail: 'paul.nkolo@email.com', candidatePhone: '+237 699 456 789', status: 'accepted', submittedAt: '2025-11-08', score: 95, experience: '12 ans', location: 'Yaoundé', evaluations: [{ evaluator: 'Dr. Mbarga', score: 95, comment: 'Candidat exceptionnel' }] },
// ];

// const statusConfig = {
//   draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
//   published: { label: 'Publiée', color: 'bg-green-100 text-green-800' },
//   expired: { label: 'Expirée', color: 'bg-red-100 text-red-800' },
// };

// const applicationStatusConfig = {
//   new: { label: 'Nouvelles', color: 'bg-blue-100 text-blue-800' },
//   preselected: { label: 'Présélectionnées', color: 'bg-purple-100 text-purple-800' },
//   interview: { label: 'En entretien', color: 'bg-yellow-100 text-yellow-800' },
//   accepted: { label: 'Acceptées', color: 'bg-green-100 text-green-800' },
//   rejected: { label: 'Refusées', color: 'bg-red-100 text-red-800' },
// };



// // Job Detail Dialog
// const JobDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null; onEdit: () => void }> = ({ open, onOpenChange, job, onEdit }) => {
//   if (!job) return null;

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-2xl">
//         <DialogHeader>
//           <DialogTitle className="text-2xl">{job.title}</DialogTitle>
//           <DialogDescription>Détails de l&apos;offre d&apos;emploi</DialogDescription>
//         </DialogHeader>
//         <div className="space-y-4">
//           <div className="grid grid-cols-2 gap-4">
//             <div>
//               <Label className="text-sm text-gray-600">Département</Label>
//               <p className="font-medium">{job.department}</p>
//             </div>
//             <div>
//               <Label className="text-sm text-gray-600">Type de poste</Label>
//               <p className="font-medium capitalize">{job.jobType}</p>
//             </div>
//             <div>
//               <Label className="text-sm text-gray-600">Date limite</Label>
//               <p className="font-medium">{new Date(job.deadline).toLocaleDateString('fr-FR')}</p>
//             </div>
//             <div>
//               <Label className="text-sm text-gray-600">Statut</Label>
//               <Badge className={statusConfig[job.status].color}>{statusConfig[job.status].label}</Badge>
//             </div>
//           </div>
//           <Separator />
//           <div>
//             <Label className="text-sm text-gray-600">Description</Label>
//             <p className="mt-2 text-gray-700">{job.description}</p>
//           </div>
//           <div className="grid grid-cols-2 gap-4 pt-4 border-t">
//             <div className="text-center p-3 bg-blue-50 rounded-lg">
//               <p className="text-2xl font-bold text-blue-600">{job.applicationsCount}</p>
//               <p className="text-sm text-gray-600">Candidatures</p>
//             </div>
//             <div className="text-center p-3 bg-green-50 rounded-lg">
//               <p className="text-2xl font-bold text-green-600">{job.viewCount}</p>
//               <p className="text-sm text-gray-600">Vues</p>
//             </div>
//           </div>
//         </div>
//         <DialogFooter>
//           <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
//           <Button onClick={onEdit} className="gap-2">
//             <Edit2 className="w-4 h-4" />
//             Modifier
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Job Form Dialog (simplifié en 2 étapes)
// const JobFormDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; job: JobOffer | null }> = ({ open, onOpenChange, job }) => {
//   const [formData, setFormData] = useState({
//     title: job?.title || '',
//     department: job?.department || '',
//     jobType: job?.jobType || '',
//     description: job?.description || '',
//     deadline: job?.deadline || '',
//   });

//   const updateField = (field: string, value: string) => {
//     setFormData(prev => ({ ...prev, [field]: value }));
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
//         <DialogHeader>
//           <DialogTitle>{job ? 'Modifier l\'offre' : 'Nouvelle offre'}</DialogTitle>
//           <DialogDescription>Remplissez les informations de l&apos;offre d&apos;emploi</DialogDescription>
//         </DialogHeader>
//         <div className="space-y-4 py-4">
//           <div className="space-y-2">
//             <Label htmlFor="title">Titre du poste *</Label>
//             <Input id="title" value={formData.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Ex: Enseignant en Sciences Infirmières" />
//           </div>
//           <div className="grid grid-cols-2 gap-4">
//             <div className="space-y-2">
//               <Label htmlFor="department">Département *</Label>
//               <Select value={formData.department} onValueChange={(value) => updateField('department', value)}>
//                 <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
//                   <SelectItem value="Département Médical">Département Médical</SelectItem>
//                   <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="jobType">Type de poste *</Label>
//               <Select value={formData.jobType} onValueChange={(value) => updateField('jobType', value)}>
//                 <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="permanent">Permanent</SelectItem>
//                   <SelectItem value="vacataire">Vacataire</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>
//           <div className="space-y-2">
//             <Label htmlFor="description">Description *</Label>
//             <Textarea id="description" value={formData.description} onChange={(e) => updateField('description', e.target.value)} placeholder="Décrivez le poste..." rows={6} />
//           </div>
//           <div className="space-y-2">
//             <Label htmlFor="deadline">Date limite *</Label>
//             <Input id="deadline" type="date" value={formData.deadline} onChange={(e) => updateField('deadline', e.target.value)} />
//           </div>
//         </div>
//         <DialogFooter>
//           <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
//           <Button variant="outline">Enregistrer en brouillon</Button>
//           <Button className="bg-blue-600 hover:bg-blue-700">
//             {job ? 'Mettre à jour' : 'Publier'}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Application Detail Dialog (layout amélioré)
// const ApplicationDetailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: Application | null }> = ({ open, onOpenChange, application }) => {
//   if (!application) return null;

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
//         <DialogHeader>
//           <DialogTitle className="text-2xl">Détails de la candidature</DialogTitle>
//           <DialogDescription>{application.jobTitle}</DialogDescription>
//         </DialogHeader>
        
//         <div className="flex-1 overflow-y-auto space-y-6 py-4">
//           {/* Candidat Info */}
//           <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
//             <Avatar fallback={application.candidateName} size="lg" variant="info" />
//             <div className="flex-1">
//               <h3 className="text-xl font-bold text-gray-900">{application.candidateName}</h3>
//               <p className="text-gray-600">{application.experience} d&apos;expérience</p>
//               <div className="flex flex-wrap gap-4 mt-3 text-sm">
//                 <div className="flex items-center gap-2 text-gray-700">
//                   <Mail className="w-4 h-4" />
//                   <span>{application.candidateEmail}</span>
//                 </div>
//                 <div className="flex items-center gap-2 text-gray-700">
//                   <Phone className="w-4 h-4" />
//                   <span>{application.candidatePhone}</span>
//                 </div>
//                 <div className="flex items-center gap-2 text-gray-700">
//                   <MapPin className="w-4 h-4" />
//                   <span>{application.location}</span>
//                 </div>
//               </div>
//             </div>
//             <div className="text-right">
//               <div className="text-4xl font-bold text-blue-600">{application.score}%</div>
//               <p className="text-sm text-gray-600">Score</p>
//             </div>
//           </div>

//           {/* Statut & Actions */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Statut actuel</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <Select defaultValue={application.status}>
//                   <SelectTrigger>
//                     <SelectValue />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {Object.entries(applicationStatusConfig).map(([value, config]) => (
//                       <SelectItem key={value} value={value}>{config.label}</SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </CardContent>
//             </Card>

//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Actions rapides</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-2">
//                 <Button className="w-full" variant="outline" size="sm">
//                   <Calendar className="w-4 h-4 mr-2" />
//                   Planifier entretien
//                 </Button>
//                 {application.status === 'accepted' && (
//                   <Button className="w-full bg-green-600 hover:bg-green-700 text-white" size="sm">
//                     <UserPlus className="w-4 h-4 mr-2" />
//                     Intégrer
//                   </Button>
//                 )}
//               </CardContent>
//             </Card>
//           </div>

//           {/* Évaluations */}
//           {application.evaluations && application.evaluations.length > 0 && (
//             <Card>
//               <CardHeader>
//                 <CardTitle className="flex items-center gap-2">
//                   <Award className="w-5 h-5" />
//                   Évaluations ({application.evaluations.length})
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-3">
//                 {application.evaluations.map((item, index) => (
//                   <div key={index} className="p-3 bg-gray-50 rounded-lg border">
//                     <div className="flex items-center justify-between mb-2">
//                       <span className="font-semibold">{item.evaluator}</span>
//                       <Badge variant="secondary">{item.score}%</Badge>
//                     </div>
//                     <p className="text-sm text-gray-600">{item.comment}</p>
//                   </div>
//                 ))}
//               </CardContent>
//             </Card>
//           )}
//         </div>

//         <DialogFooter className="border-t pt-4">
//           <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
//           <Button variant="destructive">
//             <XCircle className="w-4 h-4 mr-2" />
//             Refuser
//           </Button>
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
//   const [jobToDelete, setJobToDelete] = useState<JobOffer | null>(null);

//   const stats = useMemo(() => ({
//     totalOffers: mockJobOffers.length,
//     publishedOffers: mockJobOffers.filter(o => o.status === 'published').length,
//     totalApplications: mockApplications.length,
//     newApplications: mockApplications.filter(a => a.status === 'new').length,
//     preselected: mockApplications.filter(a => a.status === 'preselected').length,
//     conversionRate: Math.round((mockApplications.filter(a => a.status === 'accepted').length / mockApplications.length) * 100),
//   }), []);

//   const handleViewJob = (job: JobOffer) => {
//     setSelectedJob(job);
//     setShowJobDetailModal(true);
//   };

//   const handleEditJob = (job: JobOffer) => {
//     setSelectedJob(job);
//     setShowJobDetailModal(false);
//     setShowJobFormModal(true);
//   };

//   const handleDeleteJob = (job: JobOffer) => {
//     setJobToDelete(job);
//     setShowDeleteDialog(true);
//   };

//   const handleMoveToDraft = (job: JobOffer) => {
//     console.log('Moving to draft:', job.id);
//     // API call here
//   };

//   // Colonnes pour la table des offres
//   const jobColumns: TableColumn<JobOffer>[] = [
//     { key: 'title', label: 'Titre', priority: 'high' },
//     { key: 'department', label: 'Département', priority: 'high', render: (val) => <div className="flex items-center gap-2"><Building className="w-4 h-4 text-gray-400" />{val}</div> },
//     { key: 'status', label: 'Statut', priority: 'high', render: (val) => <Badge className={statusConfig[val as keyof typeof statusConfig].color}>{statusConfig[val as keyof typeof statusConfig].label}</Badge> },
//     { key: 'deadline', label: 'Date limite', priority: 'medium', render: (val) => new Date(val).toLocaleDateString('fr-FR') },
//     { key: 'applicationsCount', label: 'Candidatures', priority: 'high', render: (val) => <Badge variant="secondary" className="font-semibold">{val}</Badge> },
//     { 
//       key: 'id', 
//       label: 'Actions', 
//       priority: 'high',
//       render: (val, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
//               <MoreVertical className="w-4 h-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-48">
//             <DropdownMenuItem onClick={() => handleViewJob(row)}>
//               <Eye className="w-4 h-4 mr-2" />
//               Voir détails
//             </DropdownMenuItem>
//             <DropdownMenuItem onClick={() => handleEditJob(row)}>
//               <Edit2 className="w-4 h-4 mr-2" />
//               Modifier
//             </DropdownMenuItem>
//             {row.status === 'published' && (
//               <DropdownMenuItem onClick={() => handleMoveToDraft(row)}>
//                 <Archive className="w-4 h-4 mr-2" />
//                 Mettre en brouillon
//               </DropdownMenuItem>
//             )}
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={() => handleDeleteJob(row)} className="text-red-600">
//               <Trash2 className="w-4 h-4 mr-2" />
//               Supprimer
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
//       priority: 'high', 
//       render: (val, row) => (
//         <div className="flex items-center gap-3">
//           <Avatar fallback={row.candidateName} size='sm' variant='info'/>
//           <div>
//             <div className="font-medium">{val}</div>
//             <div className="text-xs text-gray-500">{row.candidateEmail}</div>
//           </div>
//         </div>
//       )
//     },
//     { key: 'jobTitle', label: 'Poste', priority: 'high' },
//     { key: 'status', label: 'Statut', priority: 'high', render: (val) => <Badge className={applicationStatusConfig[val as keyof typeof applicationStatusConfig].color}>{applicationStatusConfig[val as keyof typeof applicationStatusConfig].label}</Badge> },
//     { 
//       key: 'score', 
//       label: 'Score', 
//       priority: 'high', 
//       render: (val) => (
//         <div className="flex items-center gap-2">
//           <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
//             <div className={`h-full ${val >= 80 ? 'bg-green-500' : val >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${val}%` }} />
//           </div>
//           <span className="font-semibold text-sm">{val}%</span>
//         </div>
//       )
//     },
//     { key: 'location', label: 'Localisation', priority: 'medium' },
//     { 
//       key: 'id', 
//       label: 'Actions', 
//       priority: 'high',
//       render: (val, row) => (
//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
//               <MoreVertical className="w-4 h-4" />
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end" className="w-48">
//             <DropdownMenuItem onClick={() => { setSelectedApplication(row); setShowApplicationModal(true); }}>
//               <Eye className="w-4 h-4 mr-2" />
//               Voir détails
//             </DropdownMenuItem>
//             <DropdownMenuItem>
//               <Calendar className="w-4 h-4 mr-2" />
//               Planifier entretien
//             </DropdownMenuItem>
//             {row.status === 'accepted' && (
//               <>
//                 <DropdownMenuSeparator />
//                 <DropdownMenuItem className="text-green-600">
//                   <UserPlus className="w-4 h-4 mr-2" />
//                   Intégrer
//                 </DropdownMenuItem>
//               </>
//             )}
//             <DropdownMenuSeparator />
//             <DropdownMenuItem className="text-red-600">
//               <XCircle className="w-4 h-4 mr-2" />
//               Refuser
//             </DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       )
//     },
//   ];

//   return (
//     <div>
//       <PageHeader title='Gestion du Recrutement' description='Pilotez vos offres et candidatures'>
//         <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
//           <Button variant="outline" className="gap-2 flex-1 sm:flex-none" size="sm">
//             <Download className="w-4 h-4" />
//             <span>Exporter</span>
//           </Button>
//           <Button onClick={() => { setSelectedJob(null); setShowJobFormModal(true); }} className="gap-2 bg-blue-600 hover:bg-blue-700 flex-1 sm:flex-none" size="sm">
//             <Plus className="w-4 h-4" />
//             Nouvelle offre
//           </Button>
//         </div>
//       </PageHeader>

//       <div className='p-2 md:p-4 lg:p-6'>
//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
//           <StatCard title='Offres actives' value={stats.publishedOffers} icon={Briefcase} variant='info' compact />
//           <StatCard title='Candidatures' value={stats.totalApplications} icon={Users} variant='success' compact />
//           <StatCard title='Entretient' value={stats.preselected} icon={Target} variant='purple' compact />
//           <StatCard title='Taux conversion' value={stats.conversionRate} icon={Award} variant='warning' compact />
//         </div>

//         <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'offers' | 'applications')} className="space-y-4 md:space-y-6 mt-4">
//           <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mb-2">
//             <TabsTrigger value="offers" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
//               <Briefcase className="w-4 h-4" />
//               <span>Offres</span>
//               <Badge variant="secondary" className="ml-1 md:ml-2 text-xs">{mockJobOffers.length}</Badge>
//             </TabsTrigger>
//             <TabsTrigger value="applications" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
//               <Users className="w-4 h-4" />
//               <span>Candidatures</span>
//               <Badge variant="secondary" className="ml-1 md:ml-2 text-xs">{mockApplications.length}</Badge>
//             </TabsTrigger>
//           </TabsList>

//           <TabsContent value="offers">
//             <ContentLayout title='Liste des offres'>
//               <ResponsiveTable
//                 columns={jobColumns}
//                 data={mockJobOffers}
//                 searchKey={['title', 'department']}
//                 paginate={10}
//                 filters={[
//                   { key: 'status', values: [
//                     { label: 'Brouillon', value: 'draft' },
//                     { label: 'Publiée', value: 'published' },
//                     { label: 'Expirée', value: 'expired' },
//                   ]},
//                   { key: 'department', values: [
//                     { label: 'Département Infirmier', value: 'Département Infirmier' },
//                     { label: 'Département Médical', value: 'Département Médical' },
//                     { label: 'Département Pharmacie', value: 'Département Pharmacie' },
//                   ]},
//                 ]}
//               />
//             </ContentLayout>
//           </TabsContent>

//           <TabsContent value="applications">
//             <ContentLayout title='Liste des candidatures'>
//               <ResponsiveTable
//                 columns={appColumns}
//                 data={mockApplications}
//                 searchKey={['candidateName', 'candidateEmail', 'jobTitle']}
//                 paginate={10}
//                 filters={[
//                   { key: 'status', values: [
//                     { label: 'Nouvelles', value: 'new' },
//                     { label: 'Présélectionnées', value: 'preselected' },
//                     { label: 'En entretien', value: 'interview' },
//                     { label: 'Acceptées', value: 'accepted' },
//                     { label: 'Refusées', value: 'rejected' },
//                   ]},
//                 ]}
//               />
//             </ContentLayout>
//           </TabsContent>
//         </Tabs>

//         {/* Dialogs */}
//         <JobDetailDialog open={showJobDetailModal} onOpenChange={setShowJobDetailModal} job={selectedJob} onEdit={() => handleEditJob(selectedJob!)} />
//         <JobFormDialog open={showJobFormModal} onOpenChange={setShowJobFormModal} job={selectedJob} />
//         <ApplicationDetailDialog open={showApplicationModal} onOpenChange={setShowApplicationModal} application={selectedApplication} />

//         {/* Delete Confirmation */}
//         <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
//           <AlertDialogContent>
//             <AlertDialogHeader>
//               <AlertDialogTitle>Supprimer cette offre ?</AlertDialogTitle>
//               <AlertDialogDescription>
//                 Cette action est irréversible. L&apos;offre &quot;{jobToDelete?.title}&quot; sera définitivement supprimée.
//               </AlertDialogDescription>
//             </AlertDialogHeader>
//             <AlertDialogFooter>
//               <AlertDialogCancel>Annuler</AlertDialogCancel>
//               <AlertDialogAction onClick={() => console.log('Delete:', jobToDelete?.id)} className="bg-red-600 hover:bg-red-700">
//                 Supprimer
//               </AlertDialogAction>
//             </AlertDialogFooter>
//           </AlertDialogContent>
//         </AlertDialog>
//       </div>
//     </div>
//   );
// }