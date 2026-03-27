'use client'
import { useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger, TabsContents } from '@/components/animate-ui/components/animate/tabs';
import {
  BookOpen,
  Users,
  Clock,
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
// --- TEACHER COURSES COMPONENT ---

export default function TeacherCourses() {
    const [calendarView, setCalendarView] = useState<'timeGridWeek' | 'timeGridDay' | 'dayGridMonth' | 'listWeek'>('timeGridWeek');
    const calendarRef = useRef<FullCalendar>(null);
  
  const { user: session } = useUserStore();
  const { teacherCoures } = useCoursData();
   
    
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

  const activeCourses = teacherCoures.filter((course) => course.status_code === "ACTIVE");
  const totalHours = teacherCoures.reduce((sum, course) => {
    const labHours = course.lab_tutorial_hours ?? 0;
    return sum + course.lecture_hours + labHours;
  }, 0);
  const mandatoryCoursesCount = teacherCoures.reduce((sum, course) => sum + (course.is_mandatory === 1 ? 1 : 0), 0);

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
                title="Cours assignés"
                value={teacherCoures.length}
                icon={BookOpen}
                variant="info"
                compact
              >
                <p className="text-sm">Total unités d&apos;enseignement</p>
              </StatCard>
              
              <StatCard
                title="Cours actifs"
                value={activeCourses.length}
                icon={Users}
                variant="purple"
                compact
              >
                <p className="text-sm">Statut &quot;ACTIVE&quot;</p>
              </StatCard>
              
              <StatCard
                title="Volume horaire"
                value={`${totalHours}h`}
                icon={Clock}
                variant="success"
                compact
              >
                <p className="text-sm">CM + TD/TP (si dispo)</p>
              </StatCard>
              
              <StatCard
                title="UE obligatoires"
                value={mandatoryCoursesCount}
                icon={BarChart3}
                variant="warning"
                compact
              >
                <p className="text-sm">Marquées obligatoires</p>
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
                    <TeacherSessionTab />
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
                    />
                  </TabsContent>
                </TabsContents>
              </Tabs>
           
        </div>
      </>
  );
}