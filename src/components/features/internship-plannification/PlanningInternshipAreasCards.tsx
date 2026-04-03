"use client";

import React, { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Building2, MapPin } from "lucide-react";
import { IAssignedLocation } from "@/types/plannificationInternshipAreasTypes";
import { useTeacherStore } from "@/store/useTeacherStore";
import Badge from "@/components/custom-ui/Badge";

interface PlanningInternshipAreasCardProps {
  data: IAssignedLocation;
  internshipTitle?: string;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
}

export function PlanningInternshipAreasCard({
  data,
}: PlanningInternshipAreasCardProps) {
  const { location, evaluator_code, default_capacity, placements_count } = data;
  const isFull = placements_count >= default_capacity;
  const { teacherList } = useTeacherStore();

  const displayEvaluatorName = useMemo(() => {
    if (!evaluator_code) return "Non assigné";

    const teacher = teacherList.find((t) => t.user_code === evaluator_code);

    return teacher
      ? `${teacher.first_name} ${teacher.last_name}`
      : evaluator_code;
  }, [evaluator_code, teacherList]);


  return (
    <Card
      className="p-4 md:p-6 md:pl-3 md:pr-3 "
    >
      <CardContent className="p-0 md:pl-0.5 md:pr-0.5">
        <div className="flex justify-between items-start gap-4">

          {/* LEFT SIDE */}
          <div className="flex-1 min-w-0 space-y-2">

            {/* LOCATION NAME */}
            <h3 className="font-medium text-blue-600 flex items-center gap-2 group-hover:text-blue-500 transition-colors">
              <Building2 className="w-4 h-4" />
              <span className="truncate">{location.name}</span>
            </h3>

            {/* EVALUATOR */}
            <div className="flex items-center gap-2">
              <span className=" text-slate-600">
                Évaluateur :
              </span>
              {displayEvaluatorName}
            </div>

          </div>

          {/* RIGHT SIDE */}
          <div className="flex flex-col items-end text-right space-y-1 shrink-0">

            {/* OCCUPANCY */}
            <div className="flex flex-col items-end gap-1">
              <div className={`font-bold text-sm whitespace-nowrap ${isFull ? "text-red-600" : "text-slate-600"}`}>
                {placements_count} / {default_capacity} places occupée(s)
              </div>
              
              {isFull && (
                <Badge 
                  value="CANCEL" // Déclenche automatiquement le variant 'danger' (rouge)
                  label="Complet"
                  size="xs"
                  icon={AlertCircle}
                  className="animate-pulse-subtle" // Optionnel: pour attirer l'attention
                />
              )}
            </div>

            {/* ADDRESS */}
            <div className="flex items-center gap-1 text-muted-foreground">
              <Badge
                variant="info"
                size="sm"
                icon={MapPin}
                label={location.address}
                className="font-medium"
              />
            </div>

          </div>

        </div>
      </CardContent>

    </Card>
  );



}








