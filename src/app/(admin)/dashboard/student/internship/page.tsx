'use client';

import React, { useMemo } from "react";
import {
  GraduationCap,
  Users,
  Briefcase,
  FileText,
  Sparkles, // Added for the new stat card
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import {
  useStudentInternships,
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import StudentInternshipListSection from "@/components/features/student-my-internship/StudentInternshipListSection";
import StatCard from "@/components/cards/StatCard";
import { IGetStudentDetail } from "@/types/userType";
import { useUserStore } from "@/store/useAuthStore";
import { InternshipStatusCode } from "@/constant";

export default function StudentInternshipPage() {
  const { internships, isLoading } = useStudentInternships();


  // Get both the session and the detailed info from your store
  const { user: session, userDetailled } = useUserStore();

  // Construct an object that matches IGetStudentDetail
  // We merge the session info with the curriculum from the first internship
  const studentDetail = {
    ...(userDetailled || session?.user),
    // Map the curriculum from the internships list to the 'cirriculum' property
    cirriculum: internships?.[0]?.curriculum,
    academic_year_code: internships?.[0]?.academic_year?.academic_year_code || "N/A"
  } as unknown as IGetStudentDetail;


  // const stats = {
  //   mandatory_count: internships?.filter(i => i.internship.is_mandatory === 1).length || 0,
  //   optional_count: internships?.filter(i => i.internship.is_mandatory !== 1).length || 0,
  //   placements_count: internships?.length || 0,
  // };


   const stats = useMemo(() => {
      if (!internships) return { placements_count: 0, planned: 0, done: 0 };
  
      return {
        placements_count: internships?.length || 0,
        planned: internships.filter(
          (item) => item.internship.status_code === InternshipStatusCode.PLANNED
        ).length,
        done: internships.filter(
          (item) => item.internship.status_code === InternshipStatusCode.DONE
        ).length,
        // If you need "En cours d'évaluation" specifically:
        evaluating: internships.filter(
          (item) => item.internship.status_code === InternshipStatusCode.FEBACK_GENERATED
        ).length,
      };
    }, [internships]);
  

  return (
    <>
      <PageHeader
        title="Mes Stages"
        description="Consultez la liste de vos stages et vos affectations"
        Icon={GraduationCap}
      />

      <div className="space-y-4 p-4 md:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Stages Planifiés"
            value={stats.planned}
            icon={FileText}
            variant="warning"
            compact
          />
          <StatCard
            title="Stages Terminés"
            value={stats.done}
            icon={Sparkles}
            variant="success"
            compact
          />
          <StatCard
            title="Total Affectations"
            value={stats.placements_count}
            icon={Users}
            variant="purple"
            compact
          />
        </div>

        <StudentInternshipListSection
          internships={internships || []}
          isLoading={isLoading}
          // studentDetail={session?.user?.user_code || ""}
          studentDetail={studentDetail}
        />
      </div>
    </>
  );
}