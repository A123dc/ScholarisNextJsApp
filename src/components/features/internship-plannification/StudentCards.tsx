"use client";

import React from "react";
import { MapPin, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { InternshipCandidate } from "@/types/plannificationInternshipAreasTypes";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { Label } from "@/components/ui/label";
import {
  BookOpen, Mail, Phone, Hash,
  CheckCircle2, Calendar, ShieldCheck
} from "lucide-react";
import Badge from "@/components/custom-ui/Badge";

interface StudentCardProps {
  candidate: InternshipCandidate;
  allLocations: any[];
  isSelected: boolean;
  onSelect: (userCode: string) => void;
}

export const StudentCards: React.FC<StudentCardProps> = ({
  candidate,
  allLocations,
  isSelected,
  onSelect,
}) => {
  // FIXED: Added 'assignment' to the destructuring list below
  const { student, enrollment, assigned, assignment } = candidate;
  const fullName = `${student.first_name} ${student.last_name}`;

  const { factorizedPrograms } = useFactorizedProgramStore();
  const { academicYears } = useAcademicYearStore();

  const assignedLocationName = React.useMemo(() => {
    if (!assigned || !assignment) return null;

    // Search in the locations list for a matching code
    const locationDetail = allLocations.find(
      (l) => l.internship_location_code === assignment.internship_location_code
    );

    // Return the location name from the nested object
    return locationDetail?.location?.name || assignment.internship_location_code;
  }, [assigned, assignment, allLocations]);

  const curriculumName = factorizedPrograms
    .flatMap(p => p.curriculums)
    .find(c => c.curriculum_code === enrollment.curriculum_code)?.curriculum_name
    || enrollment.curriculum_code;

  const academicYearObj = academicYears.find(
    ay => ay.academic_year_code === enrollment.academic_year_code
  );

  const yearLabel = academicYearObj?.year_code || enrollment.academic_year_code;

  return (
    <div
      className={cn(
        "group flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden",
        isSelected
          ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20"
          : "border-gray-100 bg-white hover:border-blue-200 hover:shadow-md",
        assigned && "opacity-90 bg-gray-50/80 cursor-default border-dashed"
      )}
      onClick={() => !assigned && onSelect(student.user_code)}
    >
      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center">
          <Avatar className="h-14 w-14 border-2 border-white shadow-sm ring-1 ring-gray-100">
            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${fullName}`} />
            <AvatarFallback className="bg-blue-100 text-blue-700 font-bold uppercase">
              {student.first_name[0]}{student.last_name[0]}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className="text-sm font-bold text-gray-900 truncate uppercase">
              {fullName}
            </h4>
            {assigned ? (
              <Badge
                size="xs"
                icon={CheckCircle2}
                label="Affecté"
                value="ACTIVE"
              />
            ) : (
              <Badge
                size="xs"
                label="Non affecté"
                value="PENDING"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-1.5 mt-2">
            <div className="flex flex-wrap gap-2">
              <Label className="text-[10px]"> Matricule:</Label>
              <Badge
                size="xs"
                icon={Hash}
                label={student.student_number}
                variant="info"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-gray-600 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span className="truncate">{curriculumName}</span>
            </div>

            {/* UPDATED ASSIGNED LOCATION DISPLAY */}
            {assigned && (
              <Badge
                variant="info"
                size="sm"
                icon={MapPin}
                description="Terrain d’affectation"
                label={assignedLocationName || "Chargement du lieu..."}
              />
            )}

          </div>
        </div>
      </div>

      <div className="pt-2 mt-1 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3 text-[10px] text-gray-400">
          <div className="flex items-center gap-1">
            <Mail className="w-3 h-3" />
            <span className="truncate max-w-[120px]">{student.email}</span>
          </div>
          {student.phone_number && (
            <div className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>{student.phone_number}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};