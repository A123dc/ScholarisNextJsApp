/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { MapPin, Mail, Phone, CheckCircle2, Edit } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/custom-ui/Avatar";
import { InternshipCandidate } from "@/types/plannificationInternshipAreasTypes";
import Badge from "@/components/custom-ui/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface StudentCardProps {
  candidate: InternshipCandidate;
  allLocations: any[];
  isSelected: boolean;
  onSelect: (userCode: string) => void;
  onEdit?: (candidate: InternshipCandidate) => void; 
}

export const StudentCards: React.FC<StudentCardProps> = ({
  candidate,
  allLocations,
  isSelected,
  onSelect,
  onEdit,
}) => {
  const { student, assigned, assignment } = candidate;
  const fullName = `${student.first_name} ${student.last_name}`;

  const assignedLocationName = React.useMemo(() => {
    if (!assigned || !assignment) return null;
    const locationDetail = allLocations.find(
      (l) => l.internship_location_code === assignment.internship_location_code
    );
    return locationDetail?.location?.name || assignment.internship_location_code;
  }, [assigned, assignment, allLocations]);
  
  return (
    <Card
      className={cn(
        "group flex flex-col p-2 md:p-4 rounded-xl transition-all duration-200 cursor-pointer relative overflow-hidden",
        isSelected
          ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20"
          : "border-gray-100 bg-white hover:border-blue-200",
        assigned && "opacity-90 bg-gray-50/80 cursor-default border-dashed"
      )}
      onClick={() => !assigned && onSelect(student.user_code)}
    >
      <CardContent className="p-0 md:px-0">
        <div className="flex items-center gap-3">
          <Avatar
            size="md"
            variant="info"
            fallback={`${student.first_name} ${student.last_name}`}
          />
          
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium truncate uppercase text-sm md:text-base">
                  {fullName}
                </h4>
                <div className="flex flex-col gap-0.5 mt-1">
                  <div className="flex items-center gap-1 text-slate-500 text-xs md:text-sm">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">{student.email}</span>
                    </span>
                  </div>
                  {student.phone_number && (
                    <div className="flex items-center gap-1 text-slate-500 text-xs md:text-sm">
                      <Phone className="w-3 h-3 shrink-0 text-emerald-500" />
                      <span>{student.phone_number}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                {assigned ? (
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 rounded-full border-blue-200 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors shadow-sm"
                            onClick={(e) => {
                                e.stopPropagation(); // Avoid the click on the card
                                onEdit?.(candidate);
                            }}
                        >
                            <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Badge
                            size="sm"
                            icon={CheckCircle2}
                            label="Affecté"
                            value="ACTIVE"
                        />
                    </div>
                    <Badge
                      variant="info"
                      size="sm"
                      icon={MapPin}
                      className="max-w-[120px] md:max-w-[180px] bg-white"
                      label={assignedLocationName || "Chargement..."}
                    />
                  </div>
                ) : (
                  <Badge
                    size="sm"
                    label="Non affecté"
                    value="PENDING"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};