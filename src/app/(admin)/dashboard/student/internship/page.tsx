/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  GraduationCap,
  MapPin,
  Users,
} from "lucide-react";
import PageHeader from "@/layout/PageHeader";
import {
  useStudentInternships,
  useInternshipLocations,
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import StudentInternshipListSection from "@/components/features/student-my-internship/StudentInternshipListSection";
import StatCard from "@/components/cards/StatCard";

export default function StudentInternshipPage() {
  const { internships, isLoading } = useStudentInternships();

  // Load context for the first internship
  const internshipCode = internships?.[0]?.internship.internship_code || "";
  const { locations } = useInternshipLocations(internshipCode);

  const stats = {
    locations_count: locations?.length || 0,
    placements_count: internships?.length || 0,
  };

  const handleViewDetails = (row: any) => {
    console.log("Viewing details for:", row.internship.title);
  };

  return (
    <>
      <PageHeader
        title="Mes Stages"
        description="Consultez la liste de vos stages et vos affectations"
        Icon={GraduationCap}
      />
      <div className="space-y-6 p-6 md:px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Lieux de Stage"
            value={stats.locations_count}
            icon={MapPin}
            variant="info"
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
      </div>
      {/* The Table Section */}
      <StudentInternshipListSection
        internships={internships || []}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
      />

    </>
  );
}









