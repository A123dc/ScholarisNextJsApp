/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, Clock, CheckCircle2, AlertCircle, Star, Award,
  Eye, Building, GraduationCap, FileText, Send, Target, 
  Zap, Mail, Phone, MapPin, Download, ExternalLink,
  Linkedin, Calendar, Briefcase, TrendingUp, MessageSquare,
  CheckCheck, XCircle, Edit, History, User, Flag
} from 'lucide-react';

// Types
type EvaluationStatus = 'pending' | 'in_progress' | 'completed';
type Priority = 'high' | 'medium' | 'low';

interface Evaluation {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  position: string;
  department: string;
  submittedAt: string;
  status: EvaluationStatus;
  score: number | null;
  assignedAt: string;
  evaluatedAt?: string;
  dueDate: string;
  priority: Priority;
  experience: string;
  matchScore: number;
  comment?: string;
  education: string;
  currentPosition: string;
  availabilityDate: string;
  salaryExpectation: number;
  skills: string[];
  coverLetter: string;
  linkedin?: string;
  portfolio?: string;
  documents: Array<{ name: string; type: string; url: string }>;
  evaluationHistory: Array<{
    date: string;
    evaluator: string;
    action: string;
    comment?: string;
  }>;
}

// Mock Data
const mockEvaluation: Evaluation = {
  id: '1',
  candidateId: '1',
  candidateName: 'Dr. Marie Dupont',
  candidateEmail: 'marie.dupont@email.com',
  candidatePhone: '+237 690 123 456',
  position: 'Enseignant Sciences Infirmières',
  department: 'Département Infirmier',
  submittedAt: '2025-11-15T10:30:00',
  status: 'pending',
  score: null,
  assignedAt: '2025-11-16T09:00:00',
  dueDate: '2025-11-25',
  priority: 'high',
  experience: '7 ans',
  matchScore: 85,
  education: 'Doctorat en Sciences Infirmières - Université de Montréal',
  currentPosition: 'Enseignante à l\'IFSI de Douala',
  availabilityDate: '2026-01-01',
  salaryExpectation: 1000000,
  skills: ['Soins critiques', 'Pédagogie avancée', 'Recherche clinique', 'Supervision d\'équipe', 'Gestion de projet'],
  coverLetter: 'Passionnée par l\'enseignement infirmier depuis plus de 7 ans, je souhaite rejoindre votre prestigieuse institution pour contribuer à la formation d\'excellence des futurs professionnels de santé. Mon parcours m\'a permis de développer une expertise solide en soins critiques et en pédagogie innovante.\n\nAu cours de ma carrière, j\'ai supervisé plus de 50 étudiants en stage clinique et publié 8 articles dans des revues scientifiques reconnues. Je suis convaincue que mon expérience et ma passion pour l\'enseignement seront des atouts précieux pour votre département.',
  linkedin: 'linkedin.com/in/marie-dupont',
  portfolio: 'mariedupont.com/publications',
  documents: [
    { name: 'CV_Marie_Dupont.pdf', type: 'CV', url: '#' },
    { name: 'Diplome_Doctorat.pdf', type: 'Diplôme', url: '#' },
    { name: 'Lettres_Recommandation.pdf', type: 'Recommandation', url: '#' },
    { name: 'Publications_Scientifiques.pdf', type: 'Publications', url: '#' },
  ],
  evaluationHistory: [
    {
      date: '2025-11-16T09:00:00',
      evaluator: 'Système',
      action: 'Candidature assignée pour évaluation',
    },
    {
      date: '2025-11-15T10:30:00',
      evaluator: 'Dr. Marie Dupont',
      action: 'Candidature soumise',
    },
  ],
};

const statusConfig = {
  pending: { label: 'À évaluer', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  in_progress: { label: 'En cours', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: AlertCircle },
  completed: { label: 'Complétée', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 },
};

const priorityConfig = {
  high: { label: 'Haute', color: 'bg-red-100 text-red-800 border-red-200' },
  medium: { label: 'Moyenne', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  low: { label: 'Basse', color: 'bg-green-100 text-green-800 border-green-200' },
};

// Evaluation Dialog
const EvaluationDialog: React.FC<{ 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  evaluation: Evaluation 
}> = ({ open, onOpenChange, evaluation }) => {
  
  const [currentScore, setCurrentScore] = useState(0);
  const [recommendation, setRecommendation] = useState<'approved' | 'reserved' | 'rejected' | null>(null);

  const scoreColor = currentScore >= 80 ? 'text-green-600' : currentScore >= 60 ? 'text-blue-600' : 'text-amber-600';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Star className="w-5 h-5 text-blue-600" />
            </div>
            Soumettre votre évaluation
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Candidate Summary */}
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border-2 border-blue-200">
            <Avatar fallback={evaluation.candidateName} size="lg" variant="info" className="ring-4 ring-white" />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg truncate">{evaluation.candidateName}</h3>
              <p className="text-sm text-muted-foreground truncate">{evaluation.position}</p>
            </div>
            <div className="text-center px-4">
              <p className="text-xs text-muted-foreground mb-1">AI Match</p>
              <p className="text-2xl font-bold text-blue-600">{evaluation.matchScore}%</p>
            </div>
          </div>

          {/* Score Slider */}
          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-semibold">Score global</Label>
                <div className={`text-5xl font-bold ${scoreColor}`}>
                  {currentScore}
                </div>
              </div>
              
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentScore}
                  onChange={(e) => setCurrentScore(parseInt(e.target.value))}
                  className="w-full h-3 bg-gradient-to-r from-red-200 via-blue-200 to-green-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-blue-600 [&::-webkit-slider-thumb]:cursor-pointer"
                />
                <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
                  <span>0 - Faible</span>
                  <span>50 - Moyen</span>
                  <span>100 - Excellent</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  {currentScore >= 80 && "Profil excellent - Fortement recommandé"}
                  {currentScore >= 60 && currentScore < 80 && "Profil solide - Bon candidat"}
                  {currentScore >= 40 && currentScore < 60 && "Profil moyen - À discuter"}
                  {currentScore < 40 && "Profil faible - Non recommandé"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Comment */}
          <div className="space-y-2">
            <Label>Commentaire détaillé *</Label>
            <Textarea rows={4} placeholder="Partagez votre évaluation détaillée du candidat..." className="resize-none" />
            <p className="text-xs text-muted-foreground">Ce commentaire sera visible par le comité de sélection</p>
          </div>

          {/* Recommendation */}
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant={recommendation === 'approved' ? 'default' : 'outline'}
              onClick={() => setRecommendation('approved')}
              className={`h-auto py-4 flex-col gap-2 ${recommendation === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'hover:border-green-500 hover:bg-green-50'}`}
            >
              <CheckCheck className="w-6 h-6" />
              <span className="font-semibold text-xs">Recommandé</span>
            </Button>
            <Button
              variant={recommendation === 'reserved' ? 'default' : 'outline'}
              onClick={() => setRecommendation('reserved')}
              className={`h-auto py-4 flex-col gap-2 ${recommendation === 'reserved' ? 'bg-amber-600 hover:bg-amber-700' : 'hover:border-amber-500 hover:bg-amber-50'}`}
            >
              <AlertCircle className="w-6 h-6" />
              <span className="font-semibold text-xs">Réservé</span>
            </Button>
            <Button
              variant={recommendation === 'rejected' ? 'default' : 'outline'}
              onClick={() => setRecommendation('rejected')}
              className={`h-auto py-4 flex-col gap-2 ${recommendation === 'rejected' ? 'bg-red-600 hover:bg-red-700' : 'hover:border-red-500 hover:bg-red-50'}`}
            >
              <XCircle className="w-6 h-6" />
              <span className="font-semibold text-xs">Non recommandé</span>
            </Button>
          </div>
        </div>

        <Separator />
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button 
            disabled={!recommendation || currentScore === 0}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 gap-2"
          >
            <Send className="w-4 h-4" />
            Soumettre l'évaluation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export default function EvaluationDetailPage() {
  const [evaluation] = useState<Evaluation>(mockEvaluation);
  const [showEvalDialog, setShowEvalDialog] = useState(false);

  const daysRemaining = Math.ceil((new Date(evaluation.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysRemaining <= 2;

  const statusInfo = statusConfig[evaluation.status];
  const StatusIcon = statusInfo.icon;
  const priorityInfo = priorityConfig[evaluation.priority];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Détail de l'évaluation" 
        description={`Candidature pour: ${evaluation.position}`}
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
          {evaluation.status === 'pending' && (
            <Button size="sm" onClick={() => setShowEvalDialog(true)} className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600">
              <Star className="w-4 h-4" />
              Évaluer maintenant
            </Button>
          )}
        </div>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header Card */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-xl">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row items-start gap-6">
              <div className="relative">
                <Avatar fallback={evaluation.candidateName} size="xl" variant="info" className="ring-4 ring-white shadow-2xl" />
                <div className="absolute -bottom-2 -right-2 p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                  <Zap className="w-5 h-5 text-white" />
                </div>
              </div>
              
              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">{evaluation.candidateName}</h2>
                    <p className="text-lg text-muted-foreground mb-3">{evaluation.position}</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className={`${statusInfo.color} border px-3 py-1 text-sm`}>
                        <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
                        {statusInfo.label}
                      </Badge>
                      <Badge className={`${priorityInfo.color} border px-3 py-1 text-sm`}>
                        <Flag className="w-3.5 h-3.5 mr-1.5" />
                        Priorité {priorityInfo.label}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="font-medium truncate text-sm">{evaluation.candidateEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm">
                    <Phone className="w-5 h-5 text-green-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Téléphone</p>
                      <p className="font-medium text-sm">{evaluation.candidatePhone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl shadow-sm">
                    <Building className="w-5 h-5 text-purple-600" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Département</p>
                      <p className="font-medium truncate text-sm">{evaluation.department}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:text-right space-y-4">
                <div className="p-4 bg-white rounded-2xl shadow-lg text-center">
                  <p className="text-sm text-muted-foreground mb-1">AI Match Score</p>
                  <p className="text-5xl font-bold text-blue-600 mb-2">{evaluation.matchScore}</p>
                  <div className="flex justify-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < Math.round(evaluation.matchScore / 20) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                </div>

                <div className={`p-3 rounded-xl border-2 ${isUrgent ? 'bg-red-50 border-red-300' : 'bg-white border-slate-200'}`}>
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Clock className={`w-4 h-4 ${isUrgent ? 'text-red-600' : 'text-slate-600'}`} />
                    <span className="text-xs font-semibold text-muted-foreground">Date limite</span>
                  </div>
                  <p className={`font-bold text-center ${isUrgent ? 'text-red-600' : 'text-slate-900'}`}>
                    {new Date(evaluation.dueDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                  <p className={`text-xs text-center mt-1 ${isUrgent ? 'text-red-700 font-semibold' : 'text-muted-foreground'}`}>
                    {daysRemaining}j restants
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-white border-2 rounded-xl p-1">
                <TabsTrigger value="profile" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <User className="w-4 h-4 mr-2" />
                  Profil
                </TabsTrigger>
                <TabsTrigger value="documents" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <FileText className="w-4 h-4 mr-2" />
                  Documents
                </TabsTrigger>
                <TabsTrigger value="evaluation" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <Star className="w-4 h-4 mr-2" />
                  Évaluation
                </TabsTrigger>
                <TabsTrigger value="history" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                  <History className="w-4 h-4 mr-2" />
                  Historique
                </TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4 mt-4">
                {/* Academic Profile */}
                <Card className="border-2 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-purple-600" />
                      Profil académique
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Formation</Label>
                      <p className="text-base leading-relaxed">{evaluation.education}</p>
                    </div>
                    <Separator />
                    <div>
                      <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Poste actuel</Label>
                      <p className="text-base leading-relaxed">{evaluation.currentPosition}</p>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Expérience</Label>
                        <p className="text-lg font-bold text-blue-600">{evaluation.experience}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Disponibilité</Label>
                        <p className="text-base font-semibold">{new Date(evaluation.availabilityDate).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Skills */}
                <Card className="border-2 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      Compétences clés
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-2">
                      {evaluation.skills.map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="px-3 py-1.5 text-sm bg-blue-100 text-blue-800 border border-blue-200">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Cover Letter */}
                <Card className="border-2 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                      Lettre de motivation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-base leading-relaxed whitespace-pre-line text-gray-700">
                      {evaluation.coverLetter}
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-4 mt-4">
                <Card className="border-2 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-orange-600" />
                      Documents joints
                    </CardTitle>
                    <CardDescription>
                      {evaluation.documents.length} document(s) disponible(s)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      {evaluation.documents.map((doc, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border-2 border-slate-200 hover:border-blue-400 transition-all group">
                          <div className="flex items-center gap-3 flex-1">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm group-hover:text-blue-600 transition-colors">{doc.name}</p>
                              <p className="text-xs text-muted-foreground">{doc.type}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="gap-2">
                              <Eye className="w-4 h-4" />
                              Voir
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2">
                              <Download className="w-4 h-4" />
                              Télécharger
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="evaluation" className="space-y-4 mt-4">
                {evaluation.status === 'pending' ? (
                  <Card className="border-2 shadow-lg border-amber-200 bg-amber-50/50">
                    <CardContent className="pt-12 pb-12 text-center">
                      <div className="inline-flex p-4 bg-amber-100 rounded-full mb-4">
                        <Clock className="w-12 h-12 text-amber-600" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Évaluation en attente</h3>
                      <p className="text-muted-foreground mb-6">Cette candidature n'a pas encore été évaluée</p>
                      <Button onClick={() => setShowEvalDialog(true)} size="lg" className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600">
                        <Star className="w-5 h-5" />
                        Commencer l'évaluation
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-2 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        Évaluation complétée
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="text-center mb-6">
                        <p className="text-6xl font-bold text-green-600 mb-2">{evaluation.score}</p>
                        <p className="text-sm text-muted-foreground">Score attribué</p>
                      </div>
                      <Separator className="my-6" />
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase tracking-wide mb-2 block">Commentaire</Label>
                        <p className="text-base leading-relaxed">{evaluation.comment}</p>
                      </div>
                      <Separator className="my-6" />
                      <div className="text-sm text-muted-foreground">
                        Évalué le {evaluation.evaluatedAt && new Date(evaluation.evaluatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4 mt-4">
                <Card className="border-2 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <History className="w-5 h-5 text-slate-600" />
                      Historique des actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {evaluation.evaluationHistory.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${idx === 0 ? 'bg-blue-100' : 'bg-slate-100'}`}>
                            <Clock className={`w-5 h-5 ${idx === 0 ? 'text-blue-600' : 'text-slate-600'}`} />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-sm">{item.action}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {item.evaluator} • {new Date(item.date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                            {item.comment && (
                              <p className="text-sm mt-2 text-gray-700">{item.comment}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card className="border-2 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <CardTitle className="text-base">Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-2">
                {evaluation.status === 'pending' && (
                  <Button className="w-full justify-start gap-2 bg-gradient-to-r from-blue-600 to-indigo-600" onClick={() => setShowEvalDialog(true)}>
                    <Star className="w-4 h-4" />
                    Évaluer maintenant
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Mail className="w-4 h-4" />
                  Contacter le candidat
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Download className="w-4 h-4" />
                  Télécharger le dossier
                </Button>
                {evaluation.linkedin && (
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Linkedin className="w-4 h-4" />
                    Voir LinkedIn
                  </Button>
                )}
                {evaluation.portfolio && (
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Portfolio
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Key Info */}
            <Card className="border-2 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
                <CardTitle className="text-base">Informations clés</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Statut</span>
                  <Badge className={`${statusInfo.color} border`}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {statusInfo.label}
                  </Badge>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Priorité</span>
                  <Badge className={`${priorityInfo.color} border`}>
                    {priorityInfo.label}
                  </Badge>
                </div>
                <Separator />
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">Candidature soumise</span>
                  <p className="text-sm font-semibold">{new Date(evaluation.submittedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <Separator />
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">Assignée le</span>
                  <p className="text-sm font-semibold">{new Date(evaluation.assignedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <Separator />
                <div>
                  <span className="text-sm text-muted-foreground block mb-2">Prétention salariale</span>
                  <p className="text-lg font-bold text-blue-600">{evaluation.salaryExpectation.toLocaleString()} XAF</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <EvaluationDialog
        open={showEvalDialog}
        onOpenChange={setShowEvalDialog}
        evaluation={evaluation}
      />
    </div>
  );
}