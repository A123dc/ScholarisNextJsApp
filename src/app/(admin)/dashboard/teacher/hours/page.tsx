"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge';
import PageHeader from '@/layout/PageHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { 
  Clock, Calendar, BarChart3, RefreshCcw, CheckCircle2, Loader2
} from 'lucide-react';
import StatCard from "@/components/cards/StatCard";
import TeacherHoursTab from '@/components/features/teacher-timesheet/TeacherHoursTab';
import { useTeacherInternshipList } from '@/hooks/feature/teacher-timesheet/useTeacherTimesheetData';
import { TeacherTimesheet } from '@/types/teacherTimesheetTypes';

export default function HoursTrackingPage() {
  const { timesheets, isLoading, error, refresh } = useTeacherInternshipList();
  const [period, setPeriod] = useState<"THIS_MONTH" | "LAST_THREE_MONTH" | "LAST_SIX_MONTH">("THIS_MONTH")
  
  // Initialize with current month format "YYYY-MM"
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  /**
   * Grouping Logic for individual months
   */
 const monthlyGroups = useMemo(() => {
  const groups: Record<string, TeacherTimesheet[]> = {};
  if (!timesheets || !Array.isArray(timesheets)) return groups;

  timesheets.forEach(item => {
    // Better: use the first entry's date or the updated_at
    // If a timesheet represents a week, we should use the entries inside it
    const date = item.entries?.[0]?.entry_date 
                 ? new Date(item.entries[0].entry_date) 
                 : new Date(item.created_at);

    if (isNaN(date.getTime())) return;

    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!groups[monthKey]) groups[monthKey] = [];
    groups[monthKey].push(item);
  });
  
  return groups;
}, [timesheets]);
  const currentMonthData = useMemo(() => {
  if (!timesheets || !Array.isArray(timesheets)) return [];

  // If the user selected a range shortcut, ignore the "monthlyGroups" filter 
  // and show the full list returned by the API.
  if (period === "LAST_THREE_MONTH" || period === "LAST_SIX_MONTH") {
    return timesheets;
  }

  // If the user is on "THIS_MONTH" or a specific month, use the grouped data.
  return monthlyGroups[selectedPeriod] || [];
}, [selectedPeriod, monthlyGroups, timesheets, period]);

  useEffect(() => {
  if (timesheets.length > 0 && !monthlyGroups[selectedPeriod]) {
    const availableMonths = Object.keys(monthlyGroups).sort().reverse();
    if (availableMonths.length > 0) {
      setSelectedPeriod(availableMonths[0]);
    }
  }
}, [timesheets, monthlyGroups, selectedPeriod]); // Added selectedPeriod here

 useEffect(() => {
  refresh(period);
}, [period, refresh]); // Added refresh here

  // Statistics
  const totalHours = (currentMonthData.reduce((acc, curr) => acc + curr.total_minutes, 0) / 60).toFixed(1);
  const sessionCount = currentMonthData.reduce((acc, curr) => acc + (curr.entries?.length || 0), 0);
  const latestStatusCode = currentMonthData[0]?.status_code || "N/A";

  // Helper for label display
 const getPeriodLabel = () => {
  // 1. Check the shortcut period first
  if (period === "LAST_THREE_MONTH") return "Les 3 derniers mois";
  if (period === "LAST_SIX_MONTH") return "Les 6 derniers mois";

  // 2. Handle specific months (e.g., "2026-02")
  try {
    const [year, month] = selectedPeriod.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    
    const now = new Date();
    const isCurrentMonth = 
      date.getMonth() === now.getMonth() && 
      date.getFullYear() === now.getFullYear();

    return isCurrentMonth 
      ? "Ce mois" 
      : date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  } catch (e) {
    console.error("Error formatting period label:", e);
    return "Période sélectionnée";
  }
};
  return (
    <>
      <PageHeader 
        title="Suivi des Heures"
        description="Relevé mensuel - Vacataire"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => {console.log('clicked'); refresh(period)}} disabled={isLoading}>
            <RefreshCcw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Actualiser
          </Button>
        </div>
      </PageHeader>

      <div className="space-y-4 p-2 md:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Période" value="" icon={Calendar} variant="info" compact>
            <Select 
              value={period} 
              disabled={isLoading} // Disable select while loading
              // onValueChange={(value) => setPeriod(value as any)}
              // Cast specifically to the type you defined for the 'period' state
              onValueChange={(value) => setPeriod(value as typeof period)}
            >
              <SelectTrigger className="w-full mt-2 h-8 relative">
                <div className="flex items-center gap-2">
                    <SelectValue placeholder="Sélectionner" />
                  {isLoading && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                </div>
              </SelectTrigger>
              
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Raccourcis</SelectLabel>
                  <SelectItem value="THIS_MONTH">Ce mois</SelectItem>
                  <SelectItem value="LAST_THREE_MONTH">Les 3 derniers mois</SelectItem>
                  <SelectItem value="LAST_SIX_MONTH">Les 6 derniers mois</SelectItem>
                </SelectGroup>
                
                {/* Show historical months if they exist */}
                {/* {Object.keys(monthlyGroups).length > 0 && (
                  <>
                    <SelectSeparator />
                    <SelectGroup>
                      <SelectLabel>Historique</SelectLabel>
                      {Object.keys(monthlyGroups).sort().reverse().map(m => (
                        <SelectItem key={m} value={m}>
                          {new Date(m + "-01").toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </>
                )} */}
              </SelectContent>
            </Select>
          </StatCard>

          <StatCard title="Total Heures" value={`${totalHours}h`} icon={Clock} variant="info" compact />
          
          <StatCard title="Statut" value={latestStatusCode} icon={CheckCircle2} variant="success" compact>
             <Badge value={latestStatusCode} label={latestStatusCode} size="xs" className="mt-1" />
          </StatCard>

          <StatCard title="Sessions" value={sessionCount} icon={BarChart3} variant="purple" compact />
        </div>

        <div className="p-2">
          <TeacherHoursTab 
            data={currentMonthData}
            isLoading={isLoading} 
            error={error} 
            monthName={getPeriodLabel()}
          />
        </div>
      </div>
    </>
  );
}

// "use client";

// import React, { useState, useMemo } from 'react';
// import { Card, CardContent } from '@/components/ui/card';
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

// import StatCard from "@/components/cards/StatCard";
// // Import the ContentLayout component
// import ContentLayout from '@/layout/ContentLayout'; 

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
//   // Safely determine start/end dates
//   const sortedSessions = sessions.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
//   const startDate = sortedSessions.length > 0 ? new Date(sortedSessions[0].date) : new Date();
//   const endDate = sortedSessions.length > 0 ? new Date(sortedSessions[sortedSessions.length - 1].date) : new Date();

//   return (
//     <div className="space-y-3">
//       <div 
//         className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all cursor-pointer group"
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
//           {sortedSessions.map((session) => (
//             <Card key={session.id} className="border-2 hover:shadow-lg transition-all hover:border-blue-300">
//               <CardContent className="p-4">
//                 <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-4 gap-x-2 items-center">
                  
//                   {/* Date (Visible on all sizes) */}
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

//                   {/* Cours (Visible on all sizes) */}
//                   <div className="flex items-center gap-2 min-w-0">
//                     <BookOpen className="w-4 h-4 text-purple-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Cours</p>
//                       <p className="font-semibold text-sm truncate" title={session.course}>{session.course}</p>
//                     </div>
//                   </div>

//                   {/* Niveau (Visible on all sizes) */}
//                   <div className="flex items-center gap-2 min-w-0">
//                     <GraduationCap className="w-4 h-4 text-green-600 shrink-0" />
//                     <div className="min-w-0">
//                       <p className="text-xs text-muted-foreground">Niveau</p>
//                       <p className="font-semibold text-sm truncate">{session.level}</p>
//                     </div>
//                   </div>

//                   {/* Durée (Visible on all sizes) */}
//                   <div className="flex items-center gap-2">
//                     <Clock className="w-4 h-4 text-orange-600 shrink-0" />
//                     <div>
//                       <p className="text-xs text-muted-foreground">Durée</p>
//                       <p className="font-bold text-orange-600">{session.duration}h</p>
//                     </div>
//                   </div>

//                   {/* Lieu (Hidden on small/medium screens, visible on large screens) */}
//                   <div className="hidden lg:flex items-center gap-2 min-w-0">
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
//               Décrivez l&apos;erreur constatée dans votre relevé. Votre signalement sera transmis au département.
//             </p>
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="error">Description de l&apos;erreur *</Label>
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

//   // Determine StatCard variant based on validation status for the Status card
//   const statusVariant = currentData?.validationStatus === 'validated_rh' ? 'success' 
//     : currentData?.validationStatus === 'validated_department' ? 'info' 
//     : 'warning';

//   return (
//     <div>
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

//        <div className="mt-6 px-4 sm:px-6 lg:px-8"> 
//         {/* Statistics Grid */}
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
//          <StatCard
//             title="Sélection du mois"
//             value=""
//             icon={Calendar}
//             variant="info"
//             compact
//           >
//             <Select value={selectedMonth} onValueChange={setSelectedMonth}>
//               <SelectTrigger className="w-full mt-2">
//                 <SelectValue placeholder="Choisir un mois" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="2025-09">Septembre 2025</SelectItem>
//                 <SelectItem value="2025-10">Octobre 2025</SelectItem>
//                 <SelectItem value="2025-11">Novembre 2025</SelectItem>
//                 <SelectItem value="2025-12">Décembre 2025</SelectItem>
//               </SelectContent>
//             </Select>
//           </StatCard>

//           <StatCard
//             title="Total du mois"
//             value={`${currentData?.totalHours || 0}h`}
//             icon={Clock}
//             variant="info"
//             main={true}
//             compact
//           />

//           <StatCard
//             title="Statut de Validation"
//             value={statusInfo.label}
//             icon={StatusIcon}
//             variant={statusVariant}
//             compact
//           >

//             <Badge className={`${statusInfo.color} border text-xs px-2 py-0.5 mt-1`}>
//               <StatusIcon className="w-3 h-3 mr-1" />
//               {statusInfo.label}
//             </Badge>
//           </StatCard>

//           <StatCard
//             title="Sessions"
//             value={currentData?.sessions?.length || 0}
//             icon={BarChart3}
//             variant="purple"
//             compact
//           />
//         </div>

//         <ContentLayout 
//           title="Détail des Sessions" // Moved the H2 content here
//           description={`Sessions pour ${new Date(selectedMonth).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`}
//         >
//           {currentData?.sessions?.length === 0 ? (
//             <div className="text-center p-10 bg-white rounded-xl shadow-lg border border-slate-200">
//               <GraduationCap className="w-12 h-12 text-blue-400 mx-auto mb-4" />
//               <p className="text-xl font-semibold text-slate-600">Aucune session enregistrée pour ce mois.</p>
//               <p className="text-sm text-muted-foreground mt-1">Veuillez vérifier un autre mois ou signaler une erreur si cela semble incorrect.</p>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {Object.keys(sessionsByWeek)
//                 .sort((a, b) => parseInt(a) - parseInt(b))
//                 .map((weekNumStr) => {
//                   const weekNumber = parseInt(weekNumStr);
//                   const sessions = sessionsByWeek[weekNumber];
//                   return (
//                     <WeeklyGroup
//                       key={weekNumber}
//                       weekNumber={weekNumber}
//                       sessions={sessions}
//                       isExpanded={expandedWeeks.has(weekNumber)}
//                       onToggle={() => toggleWeek(weekNumber)}
//                     />
//                   );
//                 })
//               }
//             </div>
//           )}
//         </ContentLayout>

//       </div>

//       <ErrorReportDialog 
//         open={showErrorDialog} 
//         onOpenChange={setShowErrorDialog} 
//       />
//     </div>
//   );
// }
