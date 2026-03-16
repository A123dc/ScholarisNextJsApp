"use client";

import React, { useState } from "react";
import { 
  ClipboardCheck, 
  MessageSquare, 
  RefreshCw, 
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  FileText,
  UserX
} from "lucide-react";
import { useTeacherGlobalData } from "@/hooks/feature/dashboard/useDashboardData";
import { useAcademicGlobalData } from "@/hooks/feature/dashboard/useDashboardData";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import StatCard from '@/components/cards/StatCard';
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { TeacherDashboardBody , IAcademicPerformanceBody} from "@/types/dashboardType";
import { TeacherTimetableModal } from "./modal/TeacherTimetableModal";

const TeacherGlobalAudit = () => {
  
  const { 
    data: teacherData, 
    loading: tLoading, 
    error: tError, 
    refresh: tRefresh 
  } = useTeacherGlobalData();
  
  const { 
    data: academicData, 
    loading: aLoading, 
    error: aError, 
    refresh: aRefresh 
  } = useAcademicGlobalData();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const teacherColumns: TableColumn<TeacherDashboardBody>[] = [
    {
      key: "teacher_name",
      label: "Enseignant",
      priority: 'high',
      render: (value, row) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{value}</span>
          <span className="text-xs text-slate-600">{row.teacher_user_code}</span>
        </div>
      )
    },
    {
      key: "last_evaluation_stats",
      label: "Moyenne Classe",
      priority: 'medium',
      render: (stats) => (
        <span>
          {stats.class_average ? `${stats.class_average.toFixed(2)} / 20` : "-"}
        </span>
      )
    },
    {
      key: "teacher_user_code",
      label: "Actions",
      priority: 'high',
      render: () => (
        <button
          onClick={() => setIsModalOpen(true)}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors group"
        >
          <ChevronRight className="w-5 h-5 group-hover:text-primary transition-colors" />
        </button>
      )
    },
  ];

  if (tError || aError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded text-center">
        <p className="text-red-600 mb-4">{tError || aError}</p>
        <Button onClick={() => { tRefresh(); aRefresh(); }} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" /> Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Left side:  AUDIT ENSEIGNANT --- */}
      <ContentLayout
        title="Audit Enseignant"
        description="Performance et tâches pédagogiques"
        actions={
          <Button onClick={tRefresh} variant="ghost" size="sm" disabled={tLoading}>
            <RefreshCw className={`w-4 h-4 ${tLoading ? 'animate-spin' : ''}`} />
          </Button>
        }
      >
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              title="Évaluations à corriger"
              value={teacherData?.todo.evaluations_to_grade || 0}
              icon={ClipboardCheck}
              variant="info"
              compact
            />
            <StatCard
              title="Messages non lus"
              value={teacherData?.todo.unread_forum_messages || 0}
              icon={MessageSquare}
              variant="warning"
              compact
            />
          </div>

          <div>
            <ResponsiveTable
              columns={teacherColumns}
              data={teacherData ? [teacherData] : []}
              isLoading={tLoading}
              keyField="teacher_user_code"
            />
          </div>
        </div>
      </ContentLayout>

      {/* Right side : AUDIT ACADÉMIQUE --- */}
      <ContentLayout
        title="Audit Académique"
        description="Statistiques globales de l'établissement"
        actions={
          <Button onClick={aRefresh} variant="ghost" size="sm" disabled={aLoading}>
            <RefreshCw className={`w-4 h-4 ${aLoading ? 'animate-spin' : ''}`} />
          </Button>
        }
      >
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              title="Taux d'absentéisme"
              value={`${academicData?.absenteeismRate || 0}%`}
              icon={UserX}
              variant="danger"
              compact
            />
            <StatCard
              title="Requêtes en attente"
              value={academicData?.pendentStudentRequests || 0}
              icon={FileText}
              variant="warning"
              compact
            />
            <StatCard
              title="Complétion des notes"
              value={`${academicData?.gradeCompletionRate || 0}%`}
              icon={TrendingUp}
              variant="success"
              compact
            />
            <StatCard
              title="Seuil d'absence dépassé"
              value={academicData?.studentsExceedingAbsenceThreshold || 0}
              icon={AlertTriangle}
              variant="info"
              compact
            />
          </div>
        </div>
      </ContentLayout>

      {/* Modal partagé */}
      <TeacherTimetableModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        data={teacherData?.my_day}
        teacherName={teacherData?.teacher_name}
      />
    </div>
  );
};

export default TeacherGlobalAudit;
































// "use client";

// import React, { useState } from "react";
// import { 
//   ClipboardCheck, 
//   MessageSquare, 
//   RefreshCw, 
//   ChevronRight
// } from "lucide-react";
// import { useTeacherGlobalData } from "@/hooks/feature/dashboard/useDashboardData";
// import { Button } from "@/components/ui/button";
// import ContentLayout from "@/layout/ContentLayout";
// import StatCard from '@/components/cards/StatCard';
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { TeacherDashboardBody } from "@/types/dashboardType";
// import { TeacherTimetableModal } from "./modal/TeacherTimetableModal";

// const TeacherGlobalAudit = () => {
//   const { data, loading, error, refresh } = useTeacherGlobalData();
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   if (error) {
//     return (
//       <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center">
//         <p className="text-red-600 mb-4">{error}</p>
//         <Button onClick={refresh} variant="outline" size="sm">
//           <RefreshCw className="w-4 h-4 mr-2" /> Réessayer
//         </Button>
//       </div>
//     );
//   }

//   const tableData = data ? [data] : [];

//   const columns: TableColumn<TeacherDashboardBody>[] = [
//     {
//       key: "teacher_name",
//       label: "Enseignant",
//       priority: 'high',
//       render: (value, row) => (
//         <div className="flex flex-col">
//           <span className="font-medium text-sm">{value}</span>
//           <span className="text-xs text-slate-600">{row.teacher_user_code}</span>
//         </div>
//       )
//     },
//     {
//       key: "last_evaluation_stats",
//       label: "Moyenne Classe",
//       priority: 'medium',
//       render: (stats) => (
//         <span>
//           {stats.class_average ? `${stats.class_average.toFixed(2)} / 20` : "-"}
//         </span>
//       )
//     },
//     {
//       key: "last_evaluation_stats",
//       label: "Note Min",
//       priority: 'low',
//       render: (stats) => (
//         <span>{stats.min ?? "-"}</span>
//       )
//     },
//     {
//       key: "last_evaluation_stats",
//       label: "Note Max",
//       priority: 'low',
//       render: (stats) => (
//         <span>{stats.max ?? "-"}</span>
//       )
//     },
//    {
//     key: "teacher_user_code",
//     label: "Actions",
//     priority: 'high',
//     render: () => (
//       <button
//         onClick={() => setIsModalOpen(true)}
//         className="p-2 hover:bg-slate-100 rounded-full transition-colors group"
//       >
       
//         <ChevronRight className="w-5 h-5 group-hover:text-primary transition-colors" />
//       </button>
//     )
//   },
//   ];

//   return (
//     <ContentLayout
//       title="Audit Global Enseignant"
//       description="Vue d'ensemble des performances et tâches"
//     //   actions={
//     //     <Button onClick={refresh} variant="ghost" size="sm" disabled={loading}>
//     //       <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//     //     </Button>
//     //   }
//     >
//       <div className="space-y-6 mt-4">
//         {/* Section StatCards en ligne */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <StatCard
//             title="Évaluations à corriger"
//             value={data?.todo.evaluations_to_grade || 0}
//             icon={ClipboardCheck}
//             variant="info"
//             compact
//           />
//           <StatCard
//             title="Messages non lus"
//             value={data?.todo.unread_forum_messages || 0}
//             icon={MessageSquare}
//             variant="warning"
//             compact
//           />
//         </div>

//         {/* Section Tableau Unique */}
//         <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
//           <ResponsiveTable
//             columns={columns}
//             data={tableData}
//             isLoading={loading}
//             keyField="teacher_user_code"
//           />
//         </div>
//       </div>

//       {/* Modal pour l'emploi du temps (Timetable) */}
//       <TeacherTimetableModal
//         open={isModalOpen}
//         onOpenChange={setIsModalOpen}
//         data={data?.my_day}
//         teacherName={data?.teacher_name}
//       />
//     </ContentLayout>
//   );
// };

// export default TeacherGlobalAudit;