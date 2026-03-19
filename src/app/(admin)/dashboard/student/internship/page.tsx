'use client';

import React from "react";
import {
  GraduationCap,
  MapPin,
  Users,
  Briefcase, // Added for the new stat card
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import {
  useStudentInternships,
  useInternshipLocations,
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import StudentInternshipListSection from "@/components/features/student-my-internship/StudentInternshipListSection";
import StatCard from "@/components/cards/StatCard";
import { IGetStudentDetail } from "@/types/userType";
import { useStudentDetails } from "@/hooks/feature/students/useStudentDetailsData";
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

  const internshipCode = internships?.[0]?.internship.internship_code || "";
  const { locations } = useInternshipLocations(internshipCode);

  const stats = {
    locations_count: locations?.length || 0,
    placements_count: internships?.length || 0,
    active_internships: internships?.filter(i => i.internship.status === 'PUBLISHED').length || 0,
  };

  return (
    <>
      <PageHeader
        title="Mes Stages"
        description="Consultez la liste de vos stages et vos affectations"
        Icon={GraduationCap}
      />

      <div className="space-y-4 p-2 md:p-4">
        {/* Adjusted grid-cols to 3 for balanced layout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Lieux de Stage"
            value={stats.locations_count}
            icon={MapPin}
            variant="info"
            compact
          />
          <StatCard
            title="Stages Ouverts"
            value={stats.placements_count}
            icon={Briefcase}
            variant="success" // Using success for a different visual cues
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