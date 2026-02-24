"use client";

import React from "react";
import { Briefcase, Users, GraduationCap } from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import TeacherInternshipListSection from "@/components/features/teacher-my-internship/TeacherInternshipListSection";
import { useTeacherInternshipList } from "@/hooks/feature/plannification-area/useplanningInternshipArea";

export default function TeacherInternshipPage() {
  // Use the new hook here
  const { internships, isLoading} = useTeacherInternshipList();

  // Calculate quick stats for the header
  const totalStudents = internships.reduce((acc, item) => acc + item.stats.placements_count, 0);

  return (
    <>
      <PageHeader
        title="Mes Encadrements"
        description="Gérez les stages et assurez le suivi de vos étudiants"
        Icon={Briefcase}
      />

    <div className="space-y-4 p-2 md:p-4">
        {/* Statistics Grid */}
         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Sessions de Stage"
            value={internships.length}
            icon={GraduationCap}
            variant="info"
            compact
          />
          <StatCard
            title="Total Étudiants"
            value={totalStudents}
            icon={Users}
            variant="purple"
            compact
          />
        </div>

        {/* The Table Section - passing internships and loading state */}
        <TeacherInternshipListSection 
          items={internships} 
          isLoading={isLoading} 
        />
      </div>
    </>
  );
}