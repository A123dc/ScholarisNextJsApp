"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/layout/PageHeader';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Clock, CheckCircle2, Calendar, MapPin, BookOpen, 
  GraduationCap, Download, Flag, BarChart3, 
  ChevronRight, ChevronDown
} from 'lucide-react';

import StatCard from "@/components/cards/StatCard";
// Import the ContentLayout component
import ContentLayout from '@/layout/ContentLayout'; 

// Types
type ValidationStatus = 'pending' | 'validated_department' | 'validated_rh';

interface CourseSession {
  id: string;
  date: string;
  course: string;
  level: string;
  duration: number;
  location: string;
  weekNumber: number;
}

interface MonthlyData {
  month: string;
  totalHours: number;
  validationStatus: ValidationStatus;
  sessions: CourseSession[];
}

// Mock Data
const mockYearlyData: Record<string, MonthlyData> = {
  '2025-11': {
    month: '2025-11',
    totalHours: 42,
    validationStatus: 'validated_rh',
    sessions: [
      {
        id: '1',
        date: '2025-11-04',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 45,
      },
      {
        id: '2',
        date: '2025-11-05',
        course: 'Soins Intensifs',
        level: 'L3 Sciences Infirmières',
        duration: 2,
        location: 'Salle 201',
        weekNumber: 45,
      },
      {
        id: '3',
        date: '2025-11-06',
        course: 'Pharmacologie Clinique',
        level: 'M1 Médecine',
        duration: 4,
        location: 'Amphi B',
        weekNumber: 45,
      },
      {
        id: '4',
        date: '2025-11-11',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 46,
      },
      {
        id: '5',
        date: '2025-11-12',
        course: 'Soins d\'Urgence',
        level: 'L2 Sciences Infirmières',
        duration: 2.5,
        location: 'Salle 105',
        weekNumber: 46,
      },
      {
        id: '6',
        date: '2025-11-13',
        course: 'Pharmacologie Clinique',
        level: 'M1 Médecine',
        duration: 4,
        location: 'Amphi B',
        weekNumber: 46,
      },
      {
        id: '7',
        date: '2025-11-18',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 47,
      },
      {
        id: '8',
        date: '2025-11-19',
        course: 'Soins Intensifs',
        level: 'L3 Sciences Infirmières',
        duration: 2,
        location: 'Salle 201',
        weekNumber: 47,
      },
      {
        id: '9',
        date: '2025-11-20',
        course: 'Pharmacologie Clinique',
        level: 'M1 Médecine',
        duration: 4,
        location: 'Amphi B',
        weekNumber: 47,
      },
      {
        id: '10',
        date: '2025-11-25',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 48,
      },
      {
        id: '11',
        date: '2025-11-26',
        course: 'Soins d\'Urgence',
        level: 'L2 Sciences Infirmières',
        duration: 2.5,
        location: 'Salle 105',
        weekNumber: 48,
      },
      {
        id: '12',
        date: '2025-11-27',
        course: 'Pharmacologie Clinique',
        level: 'M1 Médecine',
        duration: 4,
        location: 'Amphi B',
        weekNumber: 48,
      },
    ],
  },
  '2025-10': {
    month: '2025-10',
    totalHours: 38,
    validationStatus: 'validated_department',
    sessions: [
      {
        id: '13',
        date: '2025-10-01',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 40,
      },
      {
        id: '14',
        date: '2025-10-02',
        course: 'Soins Intensifs',
        level: 'L3 Sciences Infirmières',
        duration: 2,
        location: 'Salle 201',
        weekNumber: 40,
      },
      {
        id: '15',
        date: '2025-10-08',
        course: 'Pharmacologie Clinique',
        level: 'M1 Médecine',
        duration: 4,
        location: 'Amphi B',
        weekNumber: 41,
      },
      {
        id: '16',
        date: '2025-10-09',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 41,
      },
    ],
  },
  '2025-09': {
    month: '2025-09',
    totalHours: 36,
    validationStatus: 'validated_rh',
    sessions: [],
  },
  '2025-12': {
    month: '2025-12',
    totalHours: 28,
    validationStatus: 'pending',
    sessions: [
      {
        id: '23',
        date: '2025-12-02',
        course: 'Anatomie et Physiologie',
        level: 'L1 Sciences Infirmières',
        duration: 3,
        location: 'Amphi A',
        weekNumber: 49,
      },
      {
        id: '24',
        date: '2025-12-03',
        course: 'Soins Intensifs',
        level: 'L3 Sciences Infirmières',
        duration: 2,
        location: 'Salle 201',
        weekNumber: 49,
      },
    ],
  },
};

const validationStatusConfig = {
  pending: {
    label: 'En attente de validation',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: Clock,
  },
  validated_department: {
    label: 'Validé Département',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    icon: CheckCircle2,
  },
  validated_rh: {
    label: 'Validé RH',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle2,
  },
};

// Weekly Group Component
const WeeklyGroup: React.FC<{ 
  weekNumber: number; 
  sessions: CourseSession[];
  isExpanded: boolean;
  onToggle: () => void;
}> = ({ weekNumber, sessions, isExpanded, onToggle }) => {
  const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0);
  // Safely determine start/end dates
  const sortedSessions = sessions.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const startDate = sortedSessions.length > 0 ? new Date(sortedSessions[0].date) : new Date();
  const endDate = sortedSessions.length > 0 ? new Date(sortedSessions[sortedSessions.length - 1].date) : new Date();

  return (
    <div className="space-y-3">
      <div 
        className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all cursor-pointer group"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-600 rounded-lg group-hover:scale-110 transition-transform">
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-white" />
            ) : (
              <ChevronRight className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <h3 className="font-bold">Semaine {weekNumber}</h3>
            <p className="text-sm text-muted-foreground">
              {startDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} - {endDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-blue-600">{totalHours}h</p>
            <p className="text-xs text-muted-foreground">{sessions.length} session{sessions.length > 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-2 ml-6">
          {sortedSessions.map((session) => (
            <Card key={session.id} className="border-2 hover:shadow-lg transition-all hover:border-blue-300">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-4 gap-x-2 items-center">
                  
                  {/* Date (Visible on all sizes) */}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Date</p>
                      <p className="font-semibold text-sm truncate">
                        {new Date(session.date).toLocaleDateString('fr-FR', { 
                          weekday: 'short',
                          day: '2-digit', 
                          month: 'short' 
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Cours (Visible on all sizes) */}
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Cours</p>
                      <p className="font-semibold text-sm truncate" title={session.course}>{session.course}</p>
                    </div>
                  </div>

                  {/* Niveau (Visible on all sizes) */}
                  <div className="flex items-center gap-2 min-w-0">
                    <GraduationCap className="w-4 h-4 text-green-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Niveau</p>
                      <p className="font-semibold text-sm truncate">{session.level}</p>
                    </div>
                  </div>

                  {/* Durée (Visible on all sizes) */}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-600 shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Durée</p>
                      <p className="font-bold text-orange-600">{session.duration}h</p>
                    </div>
                  </div>

                  {/* Lieu (Hidden on small/medium screens, visible on large screens) */}
                  <div className="hidden lg:flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-pink-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Lieu</p>
                      <p className="font-semibold text-sm truncate">{session.location}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Error Report Dialog
const ErrorReportDialog: React.FC<{ 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}> = ({ open, onOpenChange }) => {
  const [errorDescription, setErrorDescription] = useState('');

  const handleSubmit = () => {
    console.log('Error reported:', errorDescription);
    onOpenChange(false);
    setErrorDescription('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-red-100 rounded-lg">
              <Flag className="w-5 h-5 text-red-600" />
            </div>
            Signaler une erreur
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="p-3 bg-amber-50 border-2 border-amber-200 rounded-lg">
            <p className="text-sm text-amber-900">
              Décrivez l&apos;erreur constatée dans votre relevé. Votre signalement sera transmis au département.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="error">Description de l&apos;erreur *</Label>
            <Textarea
              id="error"
              rows={4}
              placeholder="Ex: Heures manquantes pour le cours du 15/11..."
              value={errorDescription}
              onChange={(e) => setErrorDescription(e.target.value)}
              className="resize-none"
            />
          </div>
        </div>

        <Separator />
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button 
            disabled={!errorDescription.trim()}
            className="bg-red-600 hover:bg-red-700 gap-2"
            onClick={handleSubmit}
          >
            <Flag className="w-4 h-4" />
            Envoyer le signalement
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export default function HoursTrackingPage() {
  const [selectedMonth, setSelectedMonth] = useState('2025-11');
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([45]));
  const [showErrorDialog, setShowErrorDialog] = useState(false);

  const currentData = mockYearlyData[selectedMonth];
  
  const sessionsByWeek = useMemo(() => {
    if (!currentData?.sessions) return {};
    
    return currentData.sessions.reduce((acc, session) => {
      if (!acc[session.weekNumber]) {
        acc[session.weekNumber] = [];
      }
      acc[session.weekNumber].push(session);
      return acc;
    }, {} as Record<number, CourseSession[]>);
  }, [currentData]);

  const toggleWeek = (weekNumber: number) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(weekNumber)) {
      newExpanded.delete(weekNumber);
    } else {
      newExpanded.add(weekNumber);
    }
    setExpandedWeeks(newExpanded);
  };

  const statusInfo = validationStatusConfig[currentData?.validationStatus || 'pending'];
  const StatusIcon = statusInfo.icon;

  // Determine StatCard variant based on validation status for the Status card
  const statusVariant = currentData?.validationStatus === 'validated_rh' ? 'success' 
    : currentData?.validationStatus === 'validated_department' ? 'info' 
    : 'warning';

  return (
    <div>
      <PageHeader 
        title="Suivi des Heures d'Enseignement" 
        description="Relevé mensuel - Vacataire"
      >
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={() => setShowErrorDialog(true)}
          >
            <Flag className="w-4 h-4" />
            Signaler une erreur
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Exporter
          </Button>
        </div>
      </PageHeader>

       <div className="mt-6 px-4 sm:px-6 lg:px-8"> 
        {/* Statistics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
         <StatCard
            title="Sélection du mois"
            value=""
            icon={Calendar}
            variant="info"
            compact
          >
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-full mt-2">
                <SelectValue placeholder="Choisir un mois" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025-09">Septembre 2025</SelectItem>
                <SelectItem value="2025-10">Octobre 2025</SelectItem>
                <SelectItem value="2025-11">Novembre 2025</SelectItem>
                <SelectItem value="2025-12">Décembre 2025</SelectItem>
              </SelectContent>
            </Select>
          </StatCard>

          <StatCard
            title="Total du mois"
            value={`${currentData?.totalHours || 0}h`}
            icon={Clock}
            variant="info"
            main={true}
            compact
          />

          <StatCard
            title="Statut de Validation"
            value={statusInfo.label}
            icon={StatusIcon}
            variant={statusVariant}
            compact
          >

            <Badge className={`${statusInfo.color} border text-xs px-2 py-0.5 mt-1`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusInfo.label}
            </Badge>
          </StatCard>

          <StatCard
            title="Sessions"
            value={currentData?.sessions?.length || 0}
            icon={BarChart3}
            variant="purple"
            compact
          />
        </div>

        <ContentLayout 
          title="Détail des Sessions" // Moved the H2 content here
          description={`Sessions pour ${new Date(selectedMonth).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`}
        >
          {currentData?.sessions?.length === 0 ? (
            <div className="text-center p-10 bg-white rounded-xl shadow-lg border border-slate-200">
              <GraduationCap className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <p className="text-xl font-semibold text-slate-600">Aucune session enregistrée pour ce mois.</p>
              <p className="text-sm text-muted-foreground mt-1">Veuillez vérifier un autre mois ou signaler une erreur si cela semble incorrect.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.keys(sessionsByWeek)
                .sort((a, b) => parseInt(a) - parseInt(b))
                .map((weekNumStr) => {
                  const weekNumber = parseInt(weekNumStr);
                  const sessions = sessionsByWeek[weekNumber];
                  return (
                    <WeeklyGroup
                      key={weekNumber}
                      weekNumber={weekNumber}
                      sessions={sessions}
                      isExpanded={expandedWeeks.has(weekNumber)}
                      onToggle={() => toggleWeek(weekNumber)}
                    />
                  );
                })
              }
            </div>
          )}
        </ContentLayout>

      </div>

      <ErrorReportDialog 
        open={showErrorDialog} 
        onOpenChange={setShowErrorDialog} 
      />
    </div>
  );
}



// "use client";

// import React, { useState, useMemo } from 'react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import PageHeader from '@/layout/PageHeader';
// import { Separator } from '@/components/ui/separator';
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { Textarea } from '@/components/ui/textarea';
// import { Label } from '@/components/ui/label';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { 
//   Clock, CheckCircle2, Calendar, MapPin, BookOpen, 
//   GraduationCap, Download, Flag, BarChart3, 
//   ChevronRight, ChevronDown
// } from 'lucide-react';

// // Types
// type ValidationStatus = 'pending' | 'validated_department' | 'validated_rh';

// interface CourseSession {
//   id: string;
//   date: string;
//   course: string;
//   level: string;
//   duration: number;
//   location: string;
//   weekNumber: number;
// }

// interface MonthlyData {
//   month: string;
//   totalHours: number;
//   validationStatus: ValidationStatus;
//   sessions: CourseSession[];
// }

// // Mock Data
// const mockYearlyData: Record<string, MonthlyData> = {
//   '2025-11': {
//     month: '2025-11',
//     totalHours: 42,
//     validationStatus: 'validated_rh',
//     sessions: [
//       {
//         id: '1',
//         date: '2025-11-04',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 45,
//       },
//       {
//         id: '2',
//         date: '2025-11-05',
//         course: 'Soins Intensifs',
//         level: 'L3 Sciences Infirmières',
//         duration: 2,
//         location: 'Salle 201',
//         weekNumber: 45,
//       },
//       {
//         id: '3',
//         date: '2025-11-06',
//         course: 'Pharmacologie Clinique',
//         level: 'M1 Médecine',
//         duration: 4,
//         location: 'Amphi B',
//         weekNumber: 45,
//       },
//       {
//         id: '4',
//         date: '2025-11-11',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 46,
//       },
//       {
//         id: '5',
//         date: '2025-11-12',
//         course: 'Soins d\'Urgence',
//         level: 'L2 Sciences Infirmières',
//         duration: 2.5,
//         location: 'Salle 105',
//         weekNumber: 46,
//       },
//       {
//         id: '6',
//         date: '2025-11-13',
//         course: 'Pharmacologie Clinique',
//         level: 'M1 Médecine',
//         duration: 4,
//         location: 'Amphi B',
//         weekNumber: 46,
//       },
//       {
//         id: '7',
//         date: '2025-11-18',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 47,
//       },
//       {
//         id: '8',
//         date: '2025-11-19',
//         course: 'Soins Intensifs',
//         level: 'L3 Sciences Infirmières',
//         duration: 2,
//         location: 'Salle 201',
//         weekNumber: 47,
//       },
//       {
//         id: '9',
//         date: '2025-11-20',
//         course: 'Pharmacologie Clinique',
//         level: 'M1 Médecine',
//         duration: 4,
//         location: 'Amphi B',
//         weekNumber: 47,
//       },
//       {
//         id: '10',
//         date: '2025-11-25',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 48,
//       },
//       {
//         id: '11',
//         date: '2025-11-26',
//         course: 'Soins d\'Urgence',
//         level: 'L2 Sciences Infirmières',
//         duration: 2.5,
//         location: 'Salle 105',
//         weekNumber: 48,
//       },
//       {
//         id: '12',
//         date: '2025-11-27',
//         course: 'Pharmacologie Clinique',
//         level: 'M1 Médecine',
//         duration: 4,
//         location: 'Amphi B',
//         weekNumber: 48,
//       },
//     ],
//   },
//   '2025-10': {
//     month: '2025-10',
//     totalHours: 38,
//     validationStatus: 'validated_department',
//     sessions: [
//       {
//         id: '13',
//         date: '2025-10-01',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 40,
//       },
//       {
//         id: '14',
//         date: '2025-10-02',
//         course: 'Soins Intensifs',
//         level: 'L3 Sciences Infirmières',
//         duration: 2,
//         location: 'Salle 201',
//         weekNumber: 40,
//       },
//       {
//         id: '15',
//         date: '2025-10-08',
//         course: 'Pharmacologie Clinique',
//         level: 'M1 Médecine',
//         duration: 4,
//         location: 'Amphi B',
//         weekNumber: 41,
//       },
//       {
//         id: '16',
//         date: '2025-10-09',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 41,
//       },
//     ],
//   },
//   '2025-09': {
//     month: '2025-09',
//     totalHours: 36,
//     validationStatus: 'validated_rh',
//     sessions: [],
//   },
//   '2025-12': {
//     month: '2025-12',
//     totalHours: 28,
//     validationStatus: 'pending',
//     sessions: [
//       {
//         id: '23',
//         date: '2025-12-02',
//         course: 'Anatomie et Physiologie',
//         level: 'L1 Sciences Infirmières',
//         duration: 3,
//         location: 'Amphi A',
//         weekNumber: 49,
//       },
//       {
//         id: '24',
//         date: '2025-12-03',
//         course: 'Soins Intensifs',
//         level: 'L3 Sciences Infirmières',
//         duration: 2,
//         location: 'Salle 201',
//         weekNumber: 49,
//       },
//     ],
//   },
// };

// const validationStatusConfig = {
//   pending: {
//     label: 'En attente de validation',
//     color: 'bg-amber-100 text-amber-800 border-amber-200',
//     icon: Clock,
//   },
//   validated_department: {
//     label: 'Validé Département',
//     color: 'bg-blue-100 text-blue-800 border-blue-200',
//     icon: CheckCircle2,
//   },
//   validated_rh: {
//     label: 'Validé RH',
//     color: 'bg-green-100 text-green-800 border-green-200',
//     icon: CheckCircle2,
//   },
// };

// // Weekly Group Component
// const WeeklyGroup: React.FC<{ 
//   weekNumber: number; 
//   sessions: CourseSession[];
//   isExpanded: boolean;
//   onToggle: () => void;
// }> = ({ weekNumber, sessions, isExpanded, onToggle }) => {
//   const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0);
//   const startDate = sessions.length > 0 ? new Date(sessions[0].date) : new Date();
//   const endDate = sessions.length > 0 ? new Date(sessions[sessions.length - 1].date) : new Date();

//   return (
//     <div className="space-y-3">
//       <div 
//         className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all cursor-pointer group"
//         onClick={onToggle}
//       >
//         <div className="flex items-center gap-4">
//           <div className="p-2 bg-blue-600 rounded-lg group-hover:scale-110 transition-transform">
//             {isExpanded ? (
//               <ChevronDown className="w-5 h-5 text-white" />
//             ) : (
//               <ChevronRight className="w-5 h-5 text-white" />
//             )}
//           </div>
//           <div>
//             <h3 className="font-bold">Semaine {weekNumber}</h3>
//             <p className="text-sm text-muted-foreground">
//               {startDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} - {endDate.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
//             </p>
//           </div>
//         </div>
//         <div className="flex items-center gap-4">
//           <div className="text-right">
//             <p className="text-2xl font-bold text-blue-600">{totalHours}h</p>
//             <p className="text-xs text-muted-foreground">{sessions.length} session{sessions.length > 1 ? 's' : ''}</p>
//           </div>
//         </div>
//       </div>

//       {isExpanded && (
//         <div className="space-y-2 ml-6">
//           {sessions.map((session) => (
//             <Card key={session.id} className="border-2 hover:shadow-lg transition-all hover:border-blue-300">
//               <CardContent className="p-4">
//                 <div className="grid grid-cols-5 gap-4 items-center">
//                   <div className="flex items-center gap-2">
//                     <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Date</p>
//                       <p className="font-semibold text-sm truncate">
//                         {new Date(session.date).toLocaleDateString('fr-FR', { 
//                           weekday: 'short',
//                           day: '2-digit', 
//                           month: 'short' 
//                         })}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 min-w-0">
//                     <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Cours</p>
//                       <p className="font-semibold text-sm truncate" title={session.course}>{session.course}</p>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 min-w-0">
//                     <GraduationCap className="w-4 h-4 text-green-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Niveau</p>
//                       <p className="font-semibold text-sm truncate">{session.level}</p>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2">
//                     <Clock className="w-4 h-4 text-orange-600 shrink-0" />
//                     <div>
//                       <p className="text-xs text-muted-foreground">Durée</p>
//                       <p className="font-bold text-orange-600">{session.duration}h</p>
//                     </div>
//                   </div>

//                   <div className="flex items-center gap-2 min-w-0">
//                     <MapPin className="w-4 h-4 text-pink-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Lieu</p>
//                       <p className="font-semibold text-sm truncate">{session.location}</p>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// // Error Report Dialog
// const ErrorReportDialog: React.FC<{ 
//   open: boolean; 
//   onOpenChange: (open: boolean) => void;
// }> = ({ open, onOpenChange }) => {
//   const [errorDescription, setErrorDescription] = useState('');

//   const handleSubmit = () => {
//     console.log('Error reported:', errorDescription);
//     onOpenChange(false);
//     setErrorDescription('');
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-xl">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <div className="p-2 bg-red-100 rounded-lg">
//               <Flag className="w-5 h-5 text-red-600" />
//             </div>
//             Signaler une erreur
//           </DialogTitle>
//         </DialogHeader>

//         <div className="space-y-4 py-2">
//           <div className="p-3 bg-amber-50 border-2 border-amber-200 rounded-lg">
//             <p className="text-sm text-amber-900">
//               Décrivez l'erreur constatée dans votre relevé. Votre signalement sera transmis au département.
//             </p>
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="error">Description de l'erreur *</Label>
//             <Textarea
//               id="error"
//               rows={4}
//               placeholder="Ex: Heures manquantes pour le cours du 15/11..."
//               value={errorDescription}
//               onChange={(e) => setErrorDescription(e.target.value)}
//               className="resize-none"
//             />
//           </div>
//         </div>

//         <Separator />
//         <DialogFooter className="gap-2">
//           <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
//           <Button 
//             disabled={!errorDescription.trim()}
//             className="bg-red-600 hover:bg-red-700 gap-2"
//             onClick={handleSubmit}
//           >
//             <Flag className="w-4 h-4" />
//             Envoyer le signalement
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// // Main Component
// export default function HoursTrackingPage() {
//   const [selectedMonth, setSelectedMonth] = useState('2025-11');
//   const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set([45]));
//   const [showErrorDialog, setShowErrorDialog] = useState(false);

//   const currentData = mockYearlyData[selectedMonth];
  
//   const sessionsByWeek = useMemo(() => {
//     if (!currentData?.sessions) return {};
    
//     return currentData.sessions.reduce((acc, session) => {
//       if (!acc[session.weekNumber]) {
//         acc[session.weekNumber] = [];
//       }
//       acc[session.weekNumber].push(session);
//       return acc;
//     }, {} as Record<number, CourseSession[]>);
//   }, [currentData]);

//   const toggleWeek = (weekNumber: number) => {
//     const newExpanded = new Set(expandedWeeks);
//     if (newExpanded.has(weekNumber)) {
//       newExpanded.delete(weekNumber);
//     } else {
//       newExpanded.add(weekNumber);
//     }
//     setExpandedWeeks(newExpanded);
//   };

//   const statusInfo = validationStatusConfig[currentData?.validationStatus || 'pending'];
//   const StatusIcon = statusInfo.icon;

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
//       <PageHeader 
//         title="Suivi des Heures d'Enseignement" 
//         description="Relevé mensuel - Vacataire"
//       >
//         <div className="flex items-center gap-2">
//           <Button 
//             variant="outline" 
//             size="sm" 
//             className="gap-2"
//             onClick={() => setShowErrorDialog(true)}
//           >
//             <Flag className="w-4 h-4" />
//             Signaler une erreur
//           </Button>
//           <Button variant="outline" size="sm" className="gap-2">
//             <Download className="w-4 h-4" />
//             Exporter
//           </Button>
//         </div>
//       </PageHeader>

//       <div className="p-2 sm:p-4 lg:p-6 space-y-6">
//         {/* Header: Selector + Summary Cards */}
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
//           {/* Month Selector */}
//           <Card className="border-2 shadow-lg">
//             <CardHeader className="pb-3">
//               <CardTitle className="text-sm">Sélection du mois</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <Select value={selectedMonth} onValueChange={setSelectedMonth}>
//                 <SelectTrigger className="w-full">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="2025-09">Septembre 2025</SelectItem>
//                   <SelectItem value="2025-10">Octobre 2025</SelectItem>
//                   <SelectItem value="2025-11">Novembre 2025</SelectItem>
//                   <SelectItem value="2025-12">Décembre 2025</SelectItem>
//                 </SelectContent>
//               </Select>
//             </CardContent>
//           </Card>

//           {/* Total Month Hours */}
//           <Card className="border-2 shadow-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
//             <CardContent className="pt-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-xs text-blue-100 uppercase tracking-wide mb-1">Total du mois</p>
//                   <p className="text-4xl font-bold">{currentData?.totalHours || 0}h</p>
//                 </div>
//                 <Clock className="w-10 h-10 text-white/30" />
//               </div>
//             </CardContent>
//           </Card>

//           {/* Validation Status */}
//           <Card className="border-2 shadow-lg">
//             <CardContent className="pt-6">
//               <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Statut</p>
//               <Badge className={`${statusInfo.color} border text-sm px-3 py-1.5`}>
//                 <StatusIcon className="w-4 h-4 mr-1.5" />
//                 {statusInfo.label}
//               </Badge>
//             </CardContent>
//           </Card>

//           {/* Sessions Count */}
//           <Card className="border-2 shadow-lg">
//             <CardContent className="pt-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Sessions</p>
//                   <p className="text-4xl font-bold text-purple-600">{currentData?.sessions?.length || 0}</p>
//                 </div>
//                 <BarChart3 className="w-10 h-10 text-purple-200" />
//               </div>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Weekly Hours Summary */}
//         <Card className="border-2 shadow-lg">
//           <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50 border-b">
//             <CardTitle className="flex items-center gap-2">
//               <Calendar className="w-5 h-5 text-blue-600" />
//               Répartition par semaine - {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
//             </CardTitle>
//           </CardHeader>
//           <CardContent className="pt-6">
//             {Object.keys(sessionsByWeek).length > 0 ? (
//               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
//                 {Object.entries(sessionsByWeek)
//                   .sort(([a], [b]) => Number(a) - Number(b))
//                   .map(([weekNumber, sessions]) => {
//                     const weekHours = sessions.reduce((sum, s) => sum + s.duration, 0);
//                     return (
//                       <Card key={weekNumber} className="border-2 hover:shadow-lg transition-all hover:border-blue-400 cursor-pointer" onClick={() => toggleWeek(Number(weekNumber))}>
//                         <CardContent className="pt-4 text-center">
//                           <p className="text-xs text-muted-foreground mb-1">Semaine {weekNumber}</p>
//                           <p className="text-3xl font-bold text-blue-600">{weekHours}h</p>
//                           <p className="text-xs text-muted-foreground mt-1">{sessions.length} session{sessions.length > 1 ? 's' : ''}</p>
//                         </CardContent>
//                       </Card>
//                     );
//                   })}
//               </div>
//             ) : (
//               <div className="text-center py-12">
//                 <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
//                 <p className="font-medium text-slate-700">Aucune session pour ce mois</p>
//               </div>
//             )}

//             {Object.keys(sessionsByWeek).length > 0 && (
//               <>
//                 <Separator className="mb-6" />
                
//                 <div className="space-y-3">
//                   {Object.entries(sessionsByWeek)
//                     .sort(([a], [b]) => Number(a) - Number(b))
//                     .map(([weekNumber, sessions]) => (
//                       <WeeklyGroup
//                         key={weekNumber}
//                         weekNumber={Number(weekNumber)}
//                         sessions={sessions}
//                         isExpanded={expandedWeeks.has(Number(weekNumber))}
//                         onToggle={() => toggleWeek(Number(weekNumber))}
//                       />
//                     ))}
//                 </div>
//               </>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       <ErrorReportDialog
//         open={showErrorDialog}
//         onOpenChange={setShowErrorDialog}
//       />
//     </div>
//   );
// }