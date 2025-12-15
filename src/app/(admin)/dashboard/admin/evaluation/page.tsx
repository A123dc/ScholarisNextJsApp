/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  ClipboardList, TrendingUp, Clock, CheckCircle2, 
  AlertCircle, Star, Award, BarChart3, 
  Eye, Building, GraduationCap, FileText, Send, Target, 
  Filter, Zap, TrendingDown, CheckCheck, XCircle, 
  Flame, ArrowUpRight
} from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';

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
}

// Mock Data
const mockEvaluations: Evaluation[] = [
  {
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
  },
  {
    id: '2',
    candidateId: '2',
    candidateName: 'Prof. Jean Kouam',
    candidateEmail: 'jean.kouam@email.com',
    candidatePhone: '+237 677 234 567',
    position: 'Maître Assistant Médecine',
    department: 'Département Médical',
    submittedAt: '2025-11-12T14:20:00',
    status: 'completed',
    score: 92,
    assignedAt: '2025-11-13T08:00:00',
    evaluatedAt: '2025-11-18T16:30:00',
    dueDate: '2025-11-23',
    priority: 'medium',
    experience: '10 ans',
    matchScore: 92,
    comment: 'Excellent profil avec solide expérience recherche',
  },
  {
    id: '3',
    candidateId: '3',
    candidateName: 'Dr. Sarah Mbarga',
    candidateEmail: 'sarah.mbarga@email.com',
    candidatePhone: '+237 655 345 678',
    position: 'Enseignant Sciences Infirmières',
    department: 'Département Infirmier',
    submittedAt: '2025-11-10T09:15:00',
    status: 'in_progress',
    score: null,
    assignedAt: '2025-11-11T10:00:00',
    dueDate: '2025-11-22',
    priority: 'medium',
    experience: '5 ans',
    matchScore: 78,
  },
  {
    id: '4',
    candidateId: '4',
    candidateName: 'Dr. Paul Nkolo',
    candidateEmail: 'paul.nkolo@email.com',
    candidatePhone: '+237 699 456 789',
    position: 'Enseignant Pharmacologie',
    department: 'Département Pharmacie',
    submittedAt: '2025-11-08T11:20:00',
    status: 'completed',
    score: 88,
    assignedAt: '2025-11-09T08:00:00',
    evaluatedAt: '2025-11-14T10:15:00',
    dueDate: '2025-11-20',
    priority: 'low',
    experience: '6 ans',
    matchScore: 81,
  },
  {
    id: '5',
    candidateId: '5',
    candidateName: 'Dr. Élise Fotso',
    candidateEmail: 'elise.fotso@email.com',
    candidatePhone: '+237 688 222 333',
    position: 'Chargé de Cours Médecine',
    department: 'Département Médical',
    submittedAt: '2025-11-05T14:45:00',
    status: 'completed',
    score: 75,
    assignedAt: '2025-11-06T09:00:00',
    evaluatedAt: '2025-11-12T11:20:00',
    dueDate: '2025-11-18',
    priority: 'medium',
    experience: '4 ans',
    matchScore: 72,
  },
  {
    id: '6',
    candidateId: '6',
    candidateName: 'Prof. Bernard Atangana',
    candidateEmail: 'bernard.atangana@email.com',
    candidatePhone: '+237 677 444 555',
    position: 'Professeur Assistant Pharmacie',
    department: 'Département Pharmacie',
    submittedAt: '2025-11-18T09:30:00',
    status: 'pending',
    score: null,
    assignedAt: '2025-11-19T08:00:00',
    dueDate: '2025-11-26',
    priority: 'medium',
    experience: '8 ans',
    matchScore: 83,
  },
];

const statusConfig = {
  pending: { label: 'À évaluer', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Clock },
  in_progress: { label: 'En cours', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: AlertCircle },
  completed: { label: 'Complétée', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2 },
};

const priorityConfig = {
  high: { label: 'Haute', color: 'bg-red-100 text-red-800', dot: 'bg-red-500' },
  medium: { label: 'Moyenne', color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500' },
  low: { label: 'Basse', color: 'bg-green-100 text-green-800', dot: 'bg-green-500' },
};

// Quick Stat Card
const QuickStatCard: React.FC<{ 
  title: string; 
  value: number | string; 
  icon: any; 
  trend?: { value: string; direction: 'up' | 'down' }; 
  color: string; 
  subtitle?: string;
}> = ({ title, value, icon: Icon, trend, color, subtitle }) => (
  <Card className="group border-2 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
    <div className={`absolute inset-0 ${color} opacity-5 group-hover:opacity-10 transition-opacity`} />
    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full -mr-16 -mt-16" />
    <CardContent className="pt-6 relative">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wide">{title}</p>
          <div className="flex items-baseline gap-3 mb-2">
            <p className="text-4xl font-bold tracking-tight">{value}</p>
            {trend && (
              <span className={`text-sm font-semibold flex items-center gap-1 ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend.direction === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-muted-foreground font-medium">{subtitle}</p>}
        </div>
        <div className={`p-4 ${color} rounded-2xl group-hover:scale-110 transition-transform shadow-lg`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

// Quick Evaluation Card - Compact
const QuickEvaluationCard: React.FC<{ 
  evaluation: Evaluation; 
  onEvaluate: () => void;
}> = ({ evaluation, onEvaluate }) => {
  
  const daysRemaining = Math.ceil((new Date(evaluation.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
  const isUrgent = daysRemaining <= 2;
  const priorityInfo = priorityConfig[evaluation.priority];

  return (
    <Card className={`group border-2 hover:shadow-lg transition-all cursor-pointer ${isUrgent ? 'border-red-300 bg-red-50/50' : 'hover:border-blue-400'}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative">
            <Avatar fallback={evaluation.candidateName} size="md" variant="info" />
            {isUrgent && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
                <Flame className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate group-hover:text-blue-600 transition-colors">
              {evaluation.candidateName}
            </h3>
            <p className="text-xs text-muted-foreground truncate">{evaluation.position}</p>
          </div>
          <Button 
            size="sm" 
            onClick={onEvaluate}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shrink-0"
          >
            <Star className="w-3.5 h-3.5 mr-1.5" />
            Évaluer
          </Button>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${priorityInfo.dot}`} />
            <span className="text-muted-foreground">Score : <span className="font-bold text-blue-600">{evaluation.matchScore}%</span></span>
          </div>
          <span className={`font-semibold ${isUrgent ? 'text-red-600' : 'text-slate-600'}`}>
            {daysRemaining}j restants
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

// Evaluation Dialog - Compact
const EvaluationDialog: React.FC<{ 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  evaluation: Evaluation | null 
}> = ({ open, onOpenChange, evaluation }) => {
  
  const [currentScore, setCurrentScore] = useState(0);
  const [recommendation, setRecommendation] = useState<'approved' | 'reserved' | 'rejected' | null>(null);

  if (!evaluation) return null;

  const scoreColor = currentScore >= 80 ? 'text-green-600' : currentScore >= 60 ? 'text-blue-600' : 'text-amber-600';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
        
            <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-blue-600" />
                <div className="flex flex-col">
                  <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                    Évaluation rapide
                  </DialogTitle>
                </div>
            </div>
            
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form className="space-y-4">
            {/* Candidate Header */}
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border-2 border-blue-200">
              <Avatar fallback={evaluation.candidateName} size="lg" variant="info" className="ring-4 ring-white" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg truncate">{evaluation.candidateName}</h3>
                <p className="text-sm text-muted-foreground truncate">{evaluation.position}</p>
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
              <Label>Commentaire (optionnel)</Label>
              <Textarea rows={3} placeholder="Ajoutez vos observations..." className="resize-none" />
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
          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
            <Button 
              disabled={!recommendation || currentScore === 0}
              variant="info"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              <Send className="w-4 h-4" />
              Soumettre l'évaluation
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export default function CommissionDashboard() {
  const [evaluations] = useState<Evaluation[]>(mockEvaluations);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);
  const [showEvalDialog, setShowEvalDialog] = useState(false);

  const stats = useMemo(() => {
    const completedWithScores = evaluations.filter(e => e.score !== null);
    const avgScore = completedWithScores.length > 0 
      ? Math.round(completedWithScores.reduce((acc, e) => acc + (e.score || 0), 0) / completedWithScores.length)
      : 0;

    return {
      pending: evaluations.filter(e => e.status === 'pending').length,
      inProgress: evaluations.filter(e => e.status === 'in_progress').length,
      completed: evaluations.filter(e => e.status === 'completed').length,
      avgScore,
      total: evaluations.length,
    };
  }, [evaluations]);

  const pendingEvaluations = evaluations.filter(e => e.status === 'pending').slice(0, 3);

  const tableColumns: TableColumn<Evaluation>[] = [
    {
      key: 'candidateName',
      label: 'Candidat',
      priority: 'medium',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <Avatar 
          fallback={val} 
          size="sm" 
          variant="info"
          className="hidden md:flex" 
          />
          <div>
            <p className="font-medium">{val}</p>
            <p className="text-xs text-muted-foreground">{row.position}</p>
          </div>
        </div>
      )
    },
    {
      key: 'department',
      label: 'Département',
      priority: 'medium',
      render: (val) => <span className="text-sm">{val}</span>
    },
    
    {
      key: 'score',
      label: 'Score',
      priority: 'medium',
      render: (val) => val ? (
        <div className="flex items-center gap-2">
          <div className="relative w-12 h-12">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="4" fill="none" className="text-gray-200" />
              <circle
                cx="24"
                cy="24"
                r="18"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 18}`}
                strokeDashoffset={`${2 * Math.PI * 18 * (1 - val / 100)}`}
                className={val >= 80 ? 'text-green-600' : val >= 60 ? 'text-blue-600' : 'text-amber-600'}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold">{val}</span>
            </div>
          </div>
        </div>
      ) : <Badge variant="secondary" className="text-xs">En attente</Badge>
    },
    {
      key: 'dueDate',
      label: 'Date limite',
      priority: 'medium',
      render: (val) => {
        const daysRemaining = Math.ceil((new Date(val).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        const isUrgent = daysRemaining <= 2;
        return (
          <div>
            <p className="text-sm font-medium">{new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}</p>
            <p className={`text-xs ${isUrgent ? 'text-red-600 font-semibold' : 'text-muted-foreground'}`}>
              {daysRemaining > 0 ? `${daysRemaining}j restants` : 'Expirée'}
            </p>
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Statut',
      priority: 'low',
      render: (val: EvaluationStatus) => {
        const config = statusConfig[val];
        const Icon = config.icon;
        return (
          <Badge className={`${config.color} border`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
        );
      }
    },
    {
      key: 'id',
      label: 'Actions',
      priority: 'high',
      render: (val, row) => (
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log('View', val)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {row.status === 'pending' && (
            <Button 
              size="sm"
              onClick={() => { setSelectedEvaluation(row); setShowEvalDialog(true); }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              <Star className="w-4 h-4" />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader 
        title="Tableau de Bord Commission" 
        description="Gérez vos évaluations en temps réel"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="w-4 h-4" />
            Filtres
          </Button>
        </div>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 space-y-6">
        {/* Stats */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickStatCard
            title="À évaluer"
            value={stats.pending}
            icon={ClipboardList}
            color="bg-amber-600"
            subtitle="Candidatures assignées"
          />
          <QuickStatCard
            title="En cours"
            value={stats.inProgress}
            icon={Zap}
            color="bg-blue-600"
            subtitle="Évaluations démarrées"
          />
          <QuickStatCard
            title="Complétées"
            value={stats.completed}
            icon={CheckCircle2}
            color="bg-green-600"
            trend={{ value: '+12%', direction: 'up' }}
          />
          <QuickStatCard
            title="Score moyen"
            value={`${stats.avgScore}%`}
            icon={Award}
            color="bg-purple-600"
            subtitle="Vos évaluations"
          />
        </div> */}

        {/* Quick Actions - Pending */}
        {pendingEvaluations.length > 0 && (
          <Card className="border-2 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-amber-50 via-orange-50 to-red-50 border-b pt-2 -mt-4">
              <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center gap-3">
                <Flame className="w-5 h-5 text-amber-600" />
                <div className="flex flex-col">
                  <CardTitle>Évaluations prioritaires</CardTitle>
                </div>
              </div>
              <div className="flex justify-end w-full">
                <Badge className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-3 py-1">
                  {stats.pending} en attente
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pendingEvaluations.map(item => (
                  <QuickEvaluationCard
                    key={item.id}
                    evaluation={item}
                    onEvaluate={() => { setSelectedEvaluation(item); setShowEvalDialog(true); }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Table */}
        <Card className="border-2 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  Toutes les évaluations
                </CardTitle>
                <CardDescription className="mt-1">
                  {stats.total} candidatures au total
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveTable
              columns={tableColumns}
              data={evaluations}
              searchKey={['candidateName', 'position', 'department']}
              paginate={10}
              filters={[
                {
                  key: 'status',
                  values: [
                    { label: 'À évaluer', value: 'pending' },
                    { label: 'En cours', value: 'in_progress' },
                    { label: 'Complétée', value: 'completed' },
                  ]
                },
                {
                  key: 'priority',
                  values: [
                    { label: 'Haute', value: 'high' },
                    { label: 'Moyenne', value: 'medium' },
                    { label: 'Basse', value: 'low' },
                  ]
                }
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <EvaluationDialog
        open={showEvalDialog}
        onOpenChange={setShowEvalDialog}
        evaluation={selectedEvaluation}
      />
    </div>
  );
}