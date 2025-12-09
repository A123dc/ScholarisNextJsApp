/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft, Mail, Phone, MapPin, Briefcase, Download, Calendar, 
  Video, Star, Award, CheckCircle2, XCircle, UserPlus, MessageSquare,
  ExternalLink, Linkedin, Clock, GraduationCap, DollarSign, Zap,
  ChevronLeft, ChevronRight, FileText, Edit, Trash2, Send
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';

// Mock data (même structure que ton Application)
const mockApplication = {
  id: '2',
  jobOfferId: '1',
  jobTitle: 'Enseignant Sciences Infirmières',
  candidateName: 'Prof. Jean Kouam',
  candidateEmail: 'jean.kouam@email.com',
  candidatePhone: '+237 677 234 567',
  status: 'accepted',
  submittedAt: '2025-11-12T14:20:00',
  score: 92,
  experience: '10 ans',
  location: 'Douala',
  education: 'Doctorat en Sciences de la Santé - Université de Yaoundé I',
  currentPosition: 'Professeur Assistant - FMSP',
  availabilityDate: '2026-02-01',
  salaryExpectation: 1200000,
  skills: ['Leadership académique', 'Recherche clinique', 'Formation', 'Innovation pédagogique'],
  coverLetter: 'Passionné par l\'enseignement et la recherche, je souhaite apporter mon expertise au sein de votre prestigieuse institution...',
  linkedin: 'linkedin.com/in/jean-kouam',
  portfolio: 'jeankouam.com',
  evaluations: [
    {
      evaluator: 'Dr. Mbarga Pascal',
      evaluatorRole: 'Directeur du Département',
      score: 90,
      comment: 'Excellent profil avec une solide expérience en recherche et enseignement.',
      date: '2025-11-16',
      criteria: [
        { name: 'Expertise technique', score: 95 },
        { name: 'Compétences pédagogiques', score: 88 },
        { name: 'Recherche', score: 92 },
        { name: 'Leadership', score: 85 }
      ]
    }
  ],
  interviews: [
    {
      date: '2025-11-18T10:00:00',
      type: 'video',
      interviewer: 'Dr. Mbarga Pascal',
      notes: 'Candidat très impressionnant. Vision claire de l\'enseignement moderne.',
      rating: 9
    }
  ],
  notes: ''
};

const applicationStatusConfig = {
  new: { label: 'Nouvelles', color: 'bg-blue-100 text-blue-800' },
  preselected: { label: 'Présélectionnées', color: 'bg-purple-100 text-purple-800' },
  interview: { label: 'En entretien', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Acceptées', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Refusées', color: 'bg-red-100 text-red-800' },
};

// Wizard Component
const IntegrationWizard: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; application: any }> = ({ open, onOpenChange, application }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: application?.candidateName?.split(' ')[1] || '',
    lastName: application?.candidateName?.split(' ')[0]?.replace('Dr.', '').replace('Prof.', '').trim() || '',
    email: application?.candidateEmail || '',
    phone: application?.candidatePhone || '',
    address: application?.location || '',
    matricule: `ENS${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`,
    grade: '',
    status: 'permanent',
    hireDate: new Date().toISOString().split('T')[0],
    department: '',
    subjects: [] as string[],
    hourlyRate: '',
    sendWelcomeEmail: true,
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const steps = [
    { id: 1, title: 'Informations', icon: FileText },
    { id: 2, title: 'Administratif', icon: Briefcase },
    { id: 3, title: 'Affectation', icon: Award },
    { id: 4, title: 'Confirmation', icon: CheckCircle2 },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
            <div className="flex items-center gap-3">
              <UserPlus className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              <div className="flex flex-col">
                <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                  Intégration enseignant
                </DialogTitle>
            </div>
          </div>
          <DialogDescription className="text-sm">{application?.candidateName}</DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form className="space-y-4">
            <div className="px-4 sm:px-6 pt-4">
              <div className="flex items-center justify-between mb-2">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = step.id === currentStep;
                  const isCompleted = step.id < currentStep;
                  
                  return (
                    <React.Fragment key={step.id}>
                      <div className="flex flex-col items-center flex-1">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all ${
                          isCompleted ? 'bg-green-600 text-white' :
                          isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
                        }`}>
                          {isCompleted ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </div>
                        <p className={`text-xs mt-2 text-center font-medium hidden lg:block ${
                          isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                        }`}>
                          {step.title}
                        </p>
                      </div>
                      {idx < steps.length - 1 && (
                        <div className={`h-1 flex-1 mx-1 sm:mx-2 rounded transition-all ${
                          isCompleted ? 'bg-green-600' : 'bg-gray-200'
                        }`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              <Progress value={(currentStep / steps.length) * 100} className="h-2" />
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label>Prénom *</Label>
                      <Input value={formData.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Nom *</Label>
                      <Input value={formData.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input type="email" value={formData.email} onChange={(e) => updateField('email', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label>Téléphone *</Label>
                      <Input value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Adresse *</Label>
                      <Input value={formData.address} onChange={(e) => updateField('address', e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Matricule *</Label>
                    <div className="flex gap-2">
                      <Input value={formData.matricule} onChange={(e) => updateField('matricule', e.target.value)} className="flex-1" />
                      <Button variant="outline" onClick={() => updateField('matricule', `ENS${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`)}>
                        Regénérer
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Grade *</Label>
                    <Select value={formData.grade} onValueChange={(value) => updateField('grade', value)}>
                      <SelectTrigger className="w-full"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="professeur">Professeur</SelectItem>
                        <SelectItem value="maitre-conferences">Maître de conférences</SelectItem>
                        <SelectItem value="assistant">Assistant</SelectItem>
                        <SelectItem value="vacataire">Vacataire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Statut *</Label>
                    <RadioGroup value={formData.status} onValueChange={(value) => updateField('status', value)}>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg">
                        <RadioGroupItem value="permanent" id="permanent" />
                        <Label htmlFor="permanent" className="cursor-pointer flex-1 text-sm">
                          <span className="font-medium">Permanent</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 border rounded-lg">
                        <RadioGroupItem value="vacataire" id="vacataire" />
                        <Label htmlFor="vacataire" className="cursor-pointer flex-1 text-sm">
                          <span className="font-medium">Vacataire</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-2">
                    <Label>Date d'embauche *</Label>
                    <Input type="date" value={formData.hireDate} onChange={(e) => updateField('hireDate', e.target.value)} />
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Département *</Label>
                    <Select value={formData.department} onValueChange={(value) => updateField('department', value)}>
                      <SelectTrigger className="w-full"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
                        <SelectItem value="Département Médical">Département Médical</SelectItem>
                        <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Matières enseignées *</Label>
                    <div className="border rounded-lg p-4 space-y-2 max-h-48 overflow-y-auto">
                      {['Anatomie', 'Physiologie', 'Soins infirmiers', 'Pharmacologie'].map((subject) => (
                        <div key={subject} className="flex items-center space-x-2">
                          <Checkbox 
                            id={subject}
                            checked={formData.subjects.includes(subject)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                updateField('subjects', [...formData.subjects, subject]);
                              } else {
                                updateField('subjects', formData.subjects.filter(s => s !== subject));
                              }
                            }}
                          />
                          <Label htmlFor={subject} className="cursor-pointer text-sm">{subject}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  {formData.status === 'vacataire' && (
                    <div className="space-y-2">
                      <Label>Taux horaire (XAF) *</Label>
                      <Input type="number" placeholder="15000" value={formData.hourlyRate} onChange={(e) => updateField('hourlyRate', e.target.value)} />
                    </div>
                  )}
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <Card>
                    <CardContent className="pt-6 space-y-4">
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between"><span className="text-muted-foreground">Nom:</span> <span className="font-medium">{formData.lastName} {formData.firstName}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Matricule:</span> <Badge variant="secondary">{formData.matricule}</Badge></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Grade:</span> <span className="font-medium capitalize">{formData.grade}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Département:</span> <span className="font-medium">{formData.department}</span></div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-2 border-blue-200">
                    <CardContent className="pt-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id="welcome"
                          checked={formData.sendWelcomeEmail}
                          onCheckedChange={(checked) => updateField('sendWelcomeEmail', checked)}
                        />
                        <Label htmlFor="welcome" className="cursor-pointer text-sm">
                          Envoyer un email de bienvenue avec identifiants
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </form>
        </div>
       
        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
          <Button variant="outline" onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))} disabled={currentStep === 1} size="sm">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)} size="sm">Annuler</Button>
            {currentStep < 4 ? (
              <Button 
              onClick={() => setCurrentStep(prev => Math.min(4, prev + 1))} 
              size="sm"
              variant="info"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
                Suivant <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
               onClick={() => { console.log('Create teacher'); 
               onOpenChange(false); }} 
               variant="info"
               className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
               size="sm">
                <CheckCircle2 className="w-4 h-4 mr-1" />Créer
              </Button>
            )}
          </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
 

// Autres dialogs (évaluation, entretien, email, rejet)
const EvaluationDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
      <DialogHeader  className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        <div className="flex items-center gap-3">
          <Award className="w-5 h-5" />
          <div className="flex flex-col">
            <DialogTitle className="text-left text-2xl font-bold text-slate-900">
              Nouvelle évaluation
            </DialogTitle>
          </div>
        </div>
      </DialogHeader>

      <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
        <form className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2"><Label>Évaluateur</Label><Input /></div>
            <div className="space-y-2"><Label>Fonction</Label><Input /></div>
          </div>
          <div className="space-y-2"><Label>Commentaire</Label><Textarea rows={4} /></div>
        </form>
      </div>
      <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button
            type="button"
            variant="info"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          > Enregistrer</Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const InterviewDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
      <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        <div className="flex items-center gap-3">
            <Video className="w-5 h-5" />
            <div className="flex flex-col">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                Planifier un entretien
              </DialogTitle>
            </div>
          </div>
      </DialogHeader>

      <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
        <form className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Select><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent>
              <SelectItem value="phone">Téléphonique</SelectItem>
              <SelectItem value="video">Visioconférence</SelectItem>
              <SelectItem value="onsite">Sur site</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2"><Label>Date</Label><Input type="date" /></div>
            <div className="space-y-2"><Label>Heure</Label><Input type="time" /></div>
          </div>
          <div className="space-y-2"><Label>Intervieweur</Label><Input /></div>
        </form>
      </div>

      <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3 justify-end">
          <Button 
          variant="outline" 
          onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button
            type="button"
            variant="info"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Planifier
            </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
 

const EmailDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
     <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
      <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        <div className="flex items-center gap-3">
            <Mail className="w-5 h-5" />
            <div className="flex flex-col">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                Envoyer un email
              </DialogTitle>
            </div>
          </div>
      </DialogHeader>

     <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
      <form className="space-y-4">
        <div className="space-y-2"><Label>Objet</Label><Input placeholder="Objet de l'email" /></div>
        <div className="space-y-2"><Label>Message</Label><Textarea rows={6} placeholder="Votre message..." /></div>
      </form>
     </div>
      <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center space-x-3 justify-end">
          <Button 
          variant="outline" 
          onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button
            type="button"
            variant="info"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            <Send className="w-4 h-4 mr-2" />
            Envoyer
            </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const RejectDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><XCircle className="w-5 h-5 text-red-600" />Refuser la candidature</DialogTitle>
        <DialogDescription>Cette action informera le candidat par email</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2"><Label>Motif du refus (optionnel)</Label><Textarea rows={4} placeholder="Raison du refus..." /></div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
        <Button variant="destructive">Confirmer le refus</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// Main Page Component
export default function ApplicationDetailPage() {
  const [application] = useState(mockApplication);
  const [showIntegrationWizard, setShowIntegrationWizard] = useState(false);
  const [showEvaluationDialog, setShowEvaluationDialog] = useState(false);
  const [showInterviewDialog, setShowInterviewDialog] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 85) return { text: 'text-green-600', bg: 'bg-green-100' };
    if (score >= 70) return { text: 'text-blue-600', bg: 'bg-blue-100' };
    return { text: 'text-yellow-600', bg: 'bg-yellow-100' };
  };

  const scoreColors = getScoreColor(application.score);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader title="Détail de la candidature" description={`Candidature pour: ${application.jobTitle}`} backUrl='/dashboard/admin/recrutement/' backLabel='Retour'>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto">
       
        {/* Header Card */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row items-start gap-6">

              {/* Avatar */}
              <Avatar
                fallback={application.candidateName}
                size="xl"
                variant="info"
                className="shadow-lg"
              />

              {/* Main Information */}
              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">{application.candidateName}</h2>
                    {application.currentPosition && (
                      <p className="text-muted-foreground">{application.currentPosition}</p>
                    )}
                  </div>

                  <Badge
                    className={`${applicationStatusConfig[
                      application.status as keyof typeof applicationStatusConfig
                    ].color} px-3 py-1 w-fit`}
                  >
                    {applicationStatusConfig[
                      application.status as keyof typeof applicationStatusConfig
                    ].label}
                  </Badge>
                </div>

                {/* Contact + Location Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm">
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <span className="truncate">{application.candidateEmail}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
                    <Phone className="w-4 h-4 text-green-600" />
                    <span>{application.candidatePhone}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
                    <MapPin className="w-4 h-4 text-purple-600" />
                    <span>{application.location}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg">
                    <Briefcase className="w-4 h-4 text-orange-600" />
                    <span>{application.experience}</span>
                  </div>
                </div>

                {/* Social Links */}
                {(application.linkedin || application.portfolio) && (
                  <div className="flex gap-2 mt-4">
                    {application.linkedin && (
                      <Button variant="outline" size="sm" className="gap-2">
                        <Linkedin className="w-4 h-4" /> LinkedIn
                      </Button>
                    )}
                    {application.portfolio && (
                      <Button variant="outline" size="sm" className="gap-2">
                        <ExternalLink className="w-4 h-4" /> Portfolio
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* SCORE USING StatCard */}
              <div className="w-full lg:w-auto">
                <StatCard
                  title="Score"
                  value={application.score}
                  variant="info"
                  main
                  className="w-40"
                  compact
                >
        <span className="text-xs font-medium opacity-80">System Rating</span>
        </StatCard>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="profile" className="space-y-6">
              <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mt-6 mb-2">
                <TabsTrigger value="profile" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Profil</TabsTrigger>
                <TabsTrigger value="evaluations" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Évaluations</TabsTrigger>
                <TabsTrigger value="interviews" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Entretiens</TabsTrigger>
              </TabsList>
{/* 
              <TabsContent value="profile" className="space-y-4 mt-4">
                <Card>
                  <CardHeader><CardTitle className="text-lg flex items-center gap-2"><GraduationCap className="w-5 h-5" />Formation</CardTitle></CardHeader>
                  <CardContent><p className="text-sm">{application.education}</p></CardContent>
                </Card>

                {application.skills && application.skills.length > 0 && (
                  <Card>
                    <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Zap className="w-5 h-5" />Compétences</CardTitle></CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {application.skills.map((skill, idx) => (
                          <Badge key={idx} variant="secondary">{skill}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {application.coverLetter && (
                  <Card>
                    <CardHeader><CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="w-5 h-5" />Lettre de motivation</CardTitle></CardHeader>
                    <CardContent><p className="text-sm leading-relaxed">{application.coverLetter}</p></CardContent>
                  </Card>
                )}
              </TabsContent> */}
              <TabsContent value="profile" className="space-y-4 mt-4">

                {/* FORMATION */}
                <StatCard
                  title="Formation"
                  icon={GraduationCap}
                value={application.education}    
                  variant="info"
                  compact
                />

                {/* COMPÉTENCES */}
                {application.skills && application.skills.length > 0 && (
                  <StatCard
                    title= " Compétences"
                    icon={Zap}
                    value={application.skills.length} 
                    variant="purple"
                    compact
                  />
                )}

                {/* LETTRE DE MOTIVATION */}
                {application.coverLetter && (
                  <StatCard
                    title= "Lettre de motivation"
                    icon={MessageSquare}
                    value={application.coverLetter}
                    variant="neutral"
                    compact
                  />
                )}

              </TabsContent>

              {/* <TabsContent value="evaluations" className="mt-4">
                {application.evaluations && application.evaluations.length > 0 ? (
                  <div className="space-y-4">
                    {application.evaluations.map((item, index) => (
                      <Card key={index}>
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-semibold">{item.evaluator}</p>
                              <p className="text-sm text-muted-foreground">{item.evaluatorRole}</p>
                            </div>
                            <Badge className="bg-orange-600 text-white">{item.score}%</Badge>
                          </div>
                          {item.criteria && (
                            <div className="space-y-2 mb-3">
                              {item.criteria.map((c, i) => (
                                <div key={i} className="flex items-center justify-between text-sm">
                                  <span>{c.name}</span>
                                  <div className="flex items-center gap-2">
                                    <Progress value={c.score} className="w-20 h-2" />
                                    <span className="font-semibold w-10">{c.score}%</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{item.comment}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card><CardContent className="pt-6 text-center text-muted-foreground">Aucune évaluation</CardContent></Card>
                )}
              </TabsContent> */}
              <TabsContent value="evaluations" className="mt-4">
                {application.evaluations && application.evaluations.length > 0 ? (
                  <div className="space-y-4">
                    {application.evaluations.map((item, index) => (
                      <StatCard
                        key={index}
                        title={item.evaluator}
                        value={item.score + "%"}
                        icon={Zap}
                        variant="warning"
                        compact
                        className="w-full"
                      >
                        {/* Subtitle (evaluator role) */}
                        <p className="text-xs text-muted-foreground">{item.evaluatorRole}</p>

                        {/* Criteria List */}
                        {item.criteria && item.criteria.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {item.criteria.map((c, i) => (
                              <div key={i} className="flex items-center justify-between text-xs">
                                <span>{c.name}</span>
                                <div className="flex items-center gap-2">
                                  <Progress value={c.score} className="w-16 h-2" />
                                  <span className="font-semibold">{c.score}%</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Comment */}
                        <p className="text-xs text-gray-700 bg-gray-100 p-2 rounded mt-3">
                          {item.comment}
                        </p>
                      </StatCard>
                    ))}
                  </div>
                ) : (
                  <StatCard
                    title="Évaluations"
                    value="Aucune"
                    variant="neutral"
                    compact
                    className="text-center"
                  />
                )}
              </TabsContent>


              {/* <TabsContent value="interviews" className="mt-4">
                {application.interviews && application.interviews.length > 0 ? (
                  <div className="space-y-4">
                    {application.interviews.map((interview, index) => (
                      <Card key={index}>
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <Badge className="mb-2">
                                {interview.type === 'phone' && 'Téléphonique'}
                                {interview.type === 'video' && 'Visioconférence'}
                                {interview.type === 'onsite' && 'Sur site'}
                              </Badge>
                              <p className="font-semibold">{interview.interviewer}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(interview.date).toLocaleDateString('fr-FR', { 
                                  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                                })}
                              </p>
                            </div>
                            {interview.rating > 0 && (
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                <span className="font-bold">{interview.rating}/10</span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm">{interview.notes}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card><CardContent className="pt-6 text-center text-muted-foreground">Aucun entretien planifié</CardContent></Card>
                )}
              </TabsContent> */}
              <TabsContent value="interviews" className="mt-4">
                {application.interviews && application.interviews.length > 0 ? (
                  <div className="space-y-4">
                    {application.interviews.map((interview, index) => (
                      <StatCard
                        key={index}
                        title={interview.interviewer}
                        value={interview.rating > 0 ? `${interview.rating}/10` : "—"}
                        icon={Star}
                        variant="info"
                        compact
                      >
                        {/* Type of interview */}
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">
                            {interview.type === 'phone' && 'Téléphonique'}
                            {interview.type === 'video' && 'Visioconférence'}
                            {interview.type === 'onsite' && 'Sur site'}
                          </Badge>
                        </div>

                        {/* Date & time */}
                        <p className="text-xs text-muted-foreground">
                          {new Date(interview.date).toLocaleDateString('fr-FR', { 
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>

                        {/* Notes */}
                        {interview.notes && (
                          <p className="mt-2 text-xs text-gray-700 bg-gray-100 p-2 rounded">
                            {interview.notes}
                          </p>
                        )}
                      </StatCard>
                    ))}
                  </div>
                ) : (
                  <StatCard
                    title="Entretiens"
                    value="Aucun entretien planifié"
                    variant="neutral"
                    compact
                    className="text-center"
                  />
                )}
              </TabsContent>

            </Tabs>
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-4">
            <Card className="border-2">
              <CardHeader><CardTitle className="text-base">Actions rapides</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setShowInterviewDialog(true)}>
                  <Calendar className="w-4 h-4" />Planifier entretien
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setShowEvaluationDialog(true)}>
                  <Award className="w-4 h-4" />Ajouter évaluation
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setShowEmailDialog(true)}>
                  <Mail className="w-4 h-4" />Envoyer email
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Download className="w-4 h-4" />Télécharger CV
                </Button>

                <Separator className="my-4" />

                {application.status === 'accepted' && (
                  <Button className="w-full gap-2 bg-green-600 hover:bg-green-700" onClick={() => setShowIntegrationWizard(true)}>
                    <UserPlus className="w-4 h-4" />Intégrer au personnel
                  </Button>
                )}

                {application.status !== 'accepted' && application.status !== 'rejected' && (
                  <>
                    <Button className="w-full gap-2 bg-green-600 hover:bg-green-700">
                      <CheckCircle2 className="w-4 h-4" />Accepter
                    </Button>
                    <Button variant="destructive" className="w-full gap-2" onClick={() => setShowRejectDialog(true)}>
                      <XCircle className="w-4 h-4" />Refuser
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>

            {/* <Card>
              <CardHeader><CardTitle className="text-base">Notes internes</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Textarea rows={4} placeholder="Ajoutez des notes..." defaultValue={application.notes} />
                <Button size="sm" className="w-full">Sauvegarder</Button>
              </CardContent>
            </Card> */}
            <StatCard
              title="Notes internes"
              value=""
              icon={MessageSquare}
              variant="neutral"
              compact
            >
          <div className="space-y-3 mt-2">
              <Textarea
                rows={4}
                placeholder="Ajoutez des notes..."
                defaultValue={application.notes}
              />

            <Button 
            size="sm" 
            variant="info"
            className=" w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              Sauvegarder
            </Button>
          </div>
        </StatCard>

          </div>
        </div>
      </div>

      {/* Dialogs */}
      <IntegrationWizard open={showIntegrationWizard} onOpenChange={setShowIntegrationWizard} application={application} />
      <EvaluationDialog open={showEvaluationDialog} onOpenChange={setShowEvaluationDialog} />
      <InterviewDialog open={showInterviewDialog} onOpenChange={setShowInterviewDialog} />
      <EmailDialog open={showEmailDialog} onOpenChange={setShowEmailDialog} />
      <RejectDialog open={showRejectDialog} onOpenChange={setShowRejectDialog} />
    </div>
  );
}