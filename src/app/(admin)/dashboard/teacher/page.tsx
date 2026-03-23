/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'
import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger, TabsContents } from '@/components/animate-ui/components/animate/tabs';
import {
  BookOpen,
  Users,
  Clock,
  Search,
  BarChart3,
} from "lucide-react";

// Assuming StatCard is now correctly exported from this path
import StatCard  from "@/components/cards/StatCard"; 

import MyCoursesTab from "@/components/features/cours/MyCoursesTab";
import { TeacherCoursePlanningTab } from "@/components/features/cours/TeacherCoursePlanningTab";
import TeacherSessionTab from "@/components/features/cours/TeacherSessionTab";
import { useCoursData } from "@/hooks/feature/cours/useCoursData";
import PageHeader from "@/layout/PageHeader";
import FullCalendar from "@fullcalendar/react";
import { useUserStore } from "@/store/useAuthStore";
import { useStudentDetails } from "@/hooks/feature/students/useStudentDetailsData";

// --- INTERFACES AND MOCK DATA (KEPT AS IS) ---

interface Course {
  id: string;
  name: string;
  code: string;
  filiere: string;
  niveau: string;
  semester: string;
  credits: number;
  totalHours: number;
  completedHours: number;
  students: number;
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "upcoming" | "paused";
  description: string;
  objectives: string[];
  sessions: CourseSession[];
}

interface CourseSession {
  id: string;
  title: string;
  type: "cours" | "tp" | "td";
  date: string;
  duration: number;
  completed: boolean;
  attendance?: number;
}

const mockCourses: Course[] = [
  // ... mockCourses data is unchanged ...
  {
    id: "1",
    name: "Anatomie générale",
    code: "ANAT101",
    filiere: "Pharmacie",
    niveau: "Année 1",
    semester: "Semestre 1",
    credits: 6,
    totalHours: 45,
    completedHours: 30,
    students: 45,
    startDate: "2023-09-01",
    endDate: "2024-01-31",
    status: "active",
    description:
      "Introduction à l'anatomie humaine avec focus sur les systèmes cardiovasculaire, respiratoire et nerveux.",
    objectives: [
      "Comprendre la structure anatomique du corps humain",
      "Identifier les organes et leurs fonctions",
      "Maîtriser la terminologie anatomique",
      "Analyser les relations entre structure et fonction",
    ],
    sessions: [
      {
        id: "1",
        title: "Introduction à l'anatomie",
        type: "cours",
        date: "2024-01-15",
        duration: 1.5,
        completed: true,
        attendance: 44,
      },
      {
        id: "2",
        title: "Système cardiovasculaire",
        type: "cours",
        date: "2024-01-18",
        duration: 2,
        completed: true,
        attendance: 43,
      },
      {
        id: "3",
        title: "TP Dissection",
        type: "tp",
        date: "2024-01-22",
        duration: 3,
        completed: false,
      },
    ],
  },
  {
    id: "2",
    name: "Physiologie spécialisée",
    code: "PHYS201",
    filiere: "Médecine",
    niveau: "Année 2",
    semester: "Semestre 2",
    credits: 8,
    totalHours: 60,
    completedHours: 45,
    students: 38,
    startDate: "2024-02-01",
    endDate: "2024-06-30",
    status: "active",
    description: "Étude approfondie des mécanismes physiologiques complexes.",
    objectives: [
      "Analyser les mécanismes de régulation physiologique",
      "Comprendre les interactions entre systèmes",
      "Interpréter les données physiologiques",
      "Appliquer les connaissances en contexte clinique",
    ],
    sessions: [
      {
        id: "4",
        title: "Régulation hormonale",
        type: "cours",
        date: "2024-01-20",
        duration: 2,
        completed: true,
        attendance: 36,
      },
      {
        id: "5",
        title: "TP Électrophysiologie",
        type: "tp",
        date: "2024-01-25",
        duration: 4,
        completed: false,
      },
    ],
  },
  {
    id: "3",
    name: "TP Anatomie pratique",
    code: "TPAN101",
    filiere: "Kinésithérapie",
    niveau: "Année 1",
    semester: "Semestre 1",
    credits: 4,
    totalHours: 30,
    completedHours: 20,
    students: 22,
    startDate: "2023-09-15",
    endDate: "2024-01-15",
    status: "completed",
    description:
      "Travaux pratiques d'anatomie avec manipulation et observation directe.",
    objectives: [
      "Manipuler les préparations anatomiques",
      "Observer et identifier les structures",
      "Développer les compétences pratiques",
      "Comprendre l'anatomie palpatoire",
    ],
    sessions: [
      {
        id: "6",
        title: "Membre supérieur",
        type: "tp",
        date: "2024-01-10",
        duration: 3,
        completed: true,
        attendance: 22,
      },
      {
        id: "7",
        title: "Membre inférieur",
        type: "tp",
        date: "2024-01-15",
        duration: 3,
        completed: true,
        attendance: 21,
      },
    ],
  },
];


// --- TEACHER COURSES COMPONENT ---

export default function TeacherCourses() {
    const [calendarView, setCalendarView] = useState<'timeGridWeek' | 'timeGridDay' | 'dayGridMonth' | 'listWeek'>('timeGridWeek');
    const calendarRef = useRef<FullCalendar>(null);
  
  const { user: session } = useUserStore();
   
    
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

  const activeCourses = mockCourses.filter(
    (course) => course.status === "active",
  );
  const totalStudents = mockCourses.reduce(
    (sum, course) => sum + course.students,
    0,
  );
  const totalHours = mockCourses.reduce(
    (sum, course) => sum + course.completedHours,
    0,
  );
  const averageProgress = Math.round(
    mockCourses.reduce(
      (sum, course) => sum + (course.completedHours / course.totalHours) * 100,
      0,
    ) / mockCourses.length,
  );

  const upcomingSessions = mockCourses
    .flatMap((course) => course.sessions)
    .filter((session) => !session.completed)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <>
      {/* Header */}
      <PageHeader
        title="Mes Cours"
        description=" Gestion et suivi de vos enseignements assignés par l&apos;administration"
      >
      </PageHeader>

         <div className='p-2 md:p-4 xl:p-6'>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
              <StatCard
                title="Cours actifs"
                value={activeCourses.length}
                icon={BookOpen}
                variant="info"
                compact
              >
                <p className="text-sm">En cours cette année</p>
              </StatCard>
              
              <StatCard
                title="Total étudiants"
                value={totalStudents}
                icon={Users}
                variant="purple"
                compact
              >
                <p className="text-sm">Tous cours confondus</p>
              </StatCard>
              
              <StatCard
                title="Heures enseignées"
                value={`${totalHours}h`}
                icon={Clock}
                variant="success"
                compact
              >
                <p className="text-sm">Cette année académique</p>
              </StatCard>
              
              <StatCard
                title="Progression moyenne"
                value={`${averageProgress}%`}
                icon={BarChart3}
                variant="warning"
                compact
              >
                <p className="text-sm">Avancement des cours</p>
              </StatCard>

            </div>

              {/* Main Content */}
              <Tabs defaultValue="sessions" className="space-y-4">
                <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
                  <TabsTrigger value="courses" 
                    className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                  >
                    Mes cours
                  </TabsTrigger>
                  <TabsTrigger value="sessions" 
                    className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                  >
                    Prochaines séances
                  </TabsTrigger>
                  <TabsTrigger value="planning" 
                    className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                  >
                  Planification
                  </TabsTrigger>
                </TabsList>

                <TabsContents>
                  <TabsContent value="courses" className="space-y-4">
                    <MyCoursesTab />
                  </TabsContent>

                  <TabsContent value="sessions" className="space-y-4">
                    <TeacherSessionTab sessionList={upcomingSessions} courseList={mockCourses}/>
                  </TabsContent>

                  <TabsContent value="planning" className="space-y-4">
                    <TeacherCoursePlanningTab
                      calendarRef={calendarRef}
                      calendarView={calendarView}
                      handlePrevious={handlePrevious}
                      handleNext={handleNext}
                      handleToday={handleToday}
                      handleViewChange={handleViewChange}
                      teacherUserCode={session?.user?.user_code || ""} 
                      // teacher_first_name={`${session?.user?.first_name || ""} ${session?.user?.last_name || ""}`}
                            
                    />
                  </TabsContent>
                </TabsContents>
              </Tabs>
           
        </div>
      </>
  );
}