'use client';

import React from "react";
import {
  GraduationCap,
  Users,
  Briefcase, // Added for the new stat card
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import {
  useStudentInternships,
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import StudentInternshipListSection from "@/components/features/student-my-internship/StudentInternshipListSection";
import StatCard from "@/components/cards/StatCard";
import { IGetStudentDetail } from "@/types/userType";
import { useUserStore } from "@/store/useAuthStore";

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


  const stats = {
    mandatory_count: internships?.filter(i => i.internship.is_mandatory === 1).length || 0,
    optional_count: internships?.filter(i => i.internship.is_mandatory !== 1).length || 0,
    placements_count: internships?.length || 0,
  };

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
            title="Stages planifiés"
            value={stats.mandatory_count}
            icon={GraduationCap}
            variant="warning" 
            compact
          />
          <StatCard
            title="Stages terminés"
            value={stats.optional_count}
            icon={Briefcase}
            variant="neutral"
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