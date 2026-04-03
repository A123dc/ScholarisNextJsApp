"use client";

import { BookOpen, Calendar, Code, GraduationCap } from "lucide-react";
import ContentLayout from "@/layout/ContentLayout";
import { formatDateToText } from "@/lib/utils";
import type { IGetCurriculumDetail } from "@/types/programTypes";

interface Props {
  curriculum: IGetCurriculumDetail;
}

export function CurriculumInfoSection({ curriculum}: Props) {
  return (
    <ContentLayout
      title="Informations générales"
      description="Détails du curriculum et informations administratives"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <InfoRow icon={<Code className="h-4 w-4 text-gray-500" />} label="Code Curriculum" value={curriculum.curriculum_code} />
          <InfoRow icon={<BookOpen className="h-4 w-4 text-gray-500" />} label="Code Programme" value={curriculum.program_code} />
        </div>
        <div className="space-y-4">
          <InfoRow icon={<GraduationCap className="h-4 w-4 text-gray-500" />} label="Niveau d'études" value={curriculum.study_level} />
          <InfoRow icon={<Calendar className="h-4 w-4 text-gray-500" />} label="Date de création" value={formatDateToText(curriculum.created_at)} />
        </div>
      </div>
    </ContentLayout>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-shrink-0">{icon}</div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-gray-600 mt-0.5">{value}</p>
      </div>
    </div>
  );
}
