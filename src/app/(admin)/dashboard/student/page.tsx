/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import React, { useState, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User,
  Calendar, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Wallet,
  BookOpen,
} from 'lucide-react';
import PageHeader from '@/layout/PageHeader';
import Badge from '@/components/custom-ui/Badge';
import StatCard from '@/components/cards/StatCard';
import { useUserStore } from '@/store/useAuthStore';
import FullCalendar from '@fullcalendar/react';
import { OverviewTab } from '@/components/features/student-schedule/OverviewTab';
import {  ScheduleTab } from '@/components/features/student-schedule/ScheduleTab';
import { FinancialTab } from '@/components/features/student-schedule/FinancialTab';
import { useStudentFinancialSummary } from '@/hooks/feature/student-schedule/useStudentScheduleData';
import { IFinancialSummaryBody } from '@/types/studentScheduleType';
import { useStudentDetails } from '@/hooks/feature/students/useStudentDetailsData';

const StudentProfileDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [calendarView, setCalendarView] = useState<'timeGridWeek' | 'timeGridDay' | 'dayGridMonth' | 'listWeek'>('timeGridWeek');
  const calendarRef = useRef<FullCalendar>(null);

  const { user: session } = useUserStore();
  
  const { student, isLoading } = useStudentDetails(session?.user?.user_code || "");
  
  // 1. Fetch Real Financial Data
  const { financialData, isLoading: isFinLoading } = useStudentFinancialSummary();

  // Données du profil étudiant
  const studentProfile = {
    personal: {
      name: 'Marie DUBOIS',
      studentId: '2024-INF-001',
      photo: '/api/placeholder/150/150',
      dateOfBirth: '1999-03-15',
      placeOfBirth: 'Yaoundé, Cameroun',
      nationality: 'Camerounaise',
      address: 'Quartier Nlongkak, Yaoundé',
      phone: '+237 6XX XXX XXX',
      email: 'marie.dubois@student.edu',
      emergencyContact: {
        name: 'Paul DUBOIS',
        relationship: 'Père',
        phone: '+237 6XX XXX XXX'
      }
    },
    academic: {
      program: 'Formation Infirmier',
      specialization: 'Soins Généraux',
      currentLevel: 'Licence 2',
      currentSemester: 'Semestre 3',
      academicYear: '2024-2025',
      startDate: '2023-09-01',
      expectedGraduation: '2026-06-30',
      status: 'ACTIVE',
      advisor: 'Dr. NGONO Marie Claire'
    },
    financial: {
      totalFees: 850000, // FCFA
      paidAmount: 650000,
      remainingBalance: 200000,
      nextPaymentDue: '2025-01-15',
      paymentPlan: 'Trimestriel',
      scholarship: {
        amount: 200000,
        sponsor: 'Bourse d\'Excellence Gouvernementale',
        status: 'ACTIVE'
      },
      transactions: [
        {
          id: 'TXN-001',
          date: '2024-09-15',
          description: 'Frais de scolarité S3',
          amount: 425000,
          type: 'PAYMENT',
          status: 'COMPLETED'
        },
        {
          id: 'TXN-002',
          date: '2024-09-20',
          description: 'Bourse gouvernementale',
          amount: -200000,
          type: 'CREDIT',
          status: 'COMPLETED'
        },
        {
          id: 'TXN-003',
          date: '2024-12-10',
          description: 'Frais examens',
          amount: 25000,
          type: 'PAYMENT',
          status: 'COMPLETED'
        }
      ]
    },
    academics: {
      currentGPA: 14.2,
      totalCredits: 90,
      completedCredits: 82,
      remainingCredits: 8,
      semesters: [
        { name: 'Semestre 1', gpa: 13.5, credits: 30, status: 'COMPLETED' },
        { name: 'Semestre 2', gpa: 13.8, credits: 30, status: 'COMPLETED' },
        { name: 'Semestre 3', gpa: 14.2, credits: 22, status: 'IN_PROGRESS' }
      ]
    },
    nextSessions: [
      {
        id: 'SESSION-001',
        title: 'Anatomie et Physiologie',
        course: 'UE_IDE_ANATOMIE',
        teacher: 'Dr. MBARGA Paul',
        date: '2025-11-12',
        startTime: '08:00',
        endTime: '10:00',
        room: 'Amphi A',
        type: 'COURS_MAGISTRAL',
        status: 'SCHEDULED'
      },
      {
        id: 'SESSION-002',
        title: 'Soins Infirmiers de Base',
        course: 'UE_IDE_SOINS_BASE',
        teacher: 'Mme. NGONO Marie',
        date: '2025-11-12',
        startTime: '10:30',
        endTime: '12:30',
        room: 'Salle TP-2',
        type: 'TRAVAUX_PRATIQUES',
        status: 'SCHEDULED'
      },
      {
        id: 'SESSION-003',
        title: 'Pharmacologie Générale',
        course: 'UE_IDE_PHARMACOLOGIE',
        teacher: 'Dr. ETONDE Jean',
        date: '2025-11-13',
        startTime: '14:00',
        endTime: '16:00',
        room: 'Amphi B',
        type: 'COURS_MAGISTRAL',
        status: 'SCHEDULED'
      },
      {
        id: 'SESSION-004',
        title: 'Hygiène et Asepsie',
        course: 'UE_IDE_HYGIENE',
        teacher: 'Dr. BILE Martin',
        date: '2025-11-14',
        startTime: '09:00',
        endTime: '11:00',
        room: 'Salle TP-1',
        type: 'TRAVAUX_PRATIQUES',
        status: 'SCHEDULED'
      },
      {
        id: 'SESSION-005',
        title: 'Psychologie du Patient',
        course: 'UE_IDE_PSYCHO',
        teacher: 'Mme. ATANGANA Rose',
        date: '2025-11-14',
        startTime: '14:00',
        endTime: '16:00',
        room: 'Amphi C',
        type: 'COURS_MAGISTRAL',
        status: 'SCHEDULED'
      },
      {
        id: 'SESSION-006',
        title: 'Nutrition et Diététique',
        course: 'UE_IDE_NUTRITION',
        teacher: 'Dr. FOUDA Anne',
        date: '2025-11-15',
        startTime: '08:00',
        endTime: '10:00',
        room: 'Amphi A',
        type: 'COURS_MAGISTRAL',
        status: 'SCHEDULED'
      }
    ]
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount).replace('XAF', 'FCFA');
  };

  // 3. Updated Status Logic using Real Data
  const getPaymentStatus = (fin: IFinancialSummaryBody | null) => {
    if (!fin) return { message: 'Chargement...', icon: Clock, variant: 'secondary' as const };
    
    if (fin.remaining_balance <= 0) {
      return { 
        status: 'paid', 
        variant: 'success' as const, 
        icon: CheckCircle, 
        message: 'Paiements à jour' 
      };
    }
    
    // Logic for overdue based on latest debt if available
    const hasOverdue = fin.debts?.some(d => 
      d.status_code !== 'PAID' && new Date(d.due_date) < new Date()
    );

    if (hasOverdue) {
      return { 
        status: 'overdue', 
        variant: 'danger' as const, 
        icon: AlertTriangle, 
        message: 'Paiement en retard' 
      };
    }

    return { 
      status: 'upcoming', 
      variant: 'purple' as const, 
      icon: Calendar, 
      message: 'Solde restant' 
    };
  };

  const formatSessionDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const handlePrevious = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (calendarApi) {
      calendarApi.prev();
    }
  };

  const handleNext = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (calendarApi) {
      calendarApi.next();
    }
  };

  const handleToday = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (calendarApi) {
      calendarApi.today();
    }
  };

  const handleViewChange = (view: 'timeGridWeek' | 'timeGridDay' | 'dayGridMonth' | 'listWeek') => {
    setCalendarView(view);
    const calendarApi = calendarRef.current?.getApi();
    if (calendarApi) {
      calendarApi.changeView(view);
    }
  };

  const paymentStatus = getPaymentStatus(financialData);
  const PaymentIcon = paymentStatus.icon;

  return (
    <>
      {/* Header */}
      <PageHeader
        Icon={User}
        title={`${session?.user?.first_name} ${session?.user?.last_name}`}
        description={`${session?.user?.student_number || 'Étudiant'} • ${student?.cirriculum?.program_name || 'Chargement...'}`}
        status={<Badge size='sm' value={studentProfile.academic.status} label={studentProfile.academic.status} icon={CheckCircle} />}
      >
      </PageHeader> 

      <div className="p-2">
        <div className="p-2 md:p-4">
        {/* Quick Stats */}
         <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard 
              title='Crédits Validés' 
              value={`${studentProfile.academics.completedCredits}/${studentProfile.academics.totalCredits}`} 
              icon={BookOpen} 
              variant='success' 
              compact
            />

            <StatCard 
              title='Solde Scolarité' 
              value={isFinLoading ? '...' : formatCurrency(financialData?.remaining_balance || 0)} 
              icon={Wallet} 
              variant='purple' 
              compact
            />

            <StatCard 
              title='Statut Paiement' 
              value={paymentStatus.message} 
              icon={PaymentIcon} 
              variant='danger'
              compact
            />
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mt-6 mb-2">
            <TabsTrigger value="overview" className="px-4 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Vue d&apos;ensemble</TabsTrigger>
            <TabsTrigger value="sessions" className="px-4 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Emploi du Temps</TabsTrigger>
            <TabsTrigger value="financial" className="px-4 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Financier</TabsTrigger>
          </TabsList>

        <TabsContent value="overview" className="p-2 -ml-2">
          <OverviewTab
            studentProfile={studentProfile} 
            formatCurrency={formatCurrency} 
            formatSessionDate={formatSessionDate} 
          />
        </TabsContent>

        <TabsContent value="sessions" className="p-2 -ml-2">
          <TabsContent value="sessions" className="p-2 -ml-2">
            <ScheduleTab
              calendarRef={calendarRef}
              calendarView={calendarView}
              handlePrevious={handlePrevious}
              handleNext={handleNext}
              handleToday={handleToday}
              handleViewChange={handleViewChange}
              studentCode={session?.user?.user_code || ""} 
              studentName={`${session?.user?.first_name || ""} ${session?.user?.last_name || ""}`}
            />
          </TabsContent>
        </TabsContent>
        {/* <TabsContent value="financial"  className="p-2 -ml-2">
          <FinancialTab
            user={session?.user?.user_code} 
            formatCurrency={formatCurrency} 
          />
        </TabsContent> */}
        <TabsContent value="financial" className="p-2 -ml-2">
  <FinancialTab
    userCode={session?.user?.user_code || ""} 
    formatCurrency={formatCurrency} 
  />
</TabsContent>
        </Tabs>
      </div>
</div>
    </>
  );
};

export default StudentProfileDashboard;










































