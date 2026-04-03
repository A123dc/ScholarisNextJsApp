"use client";

import React from "react";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { InternshipAreasBodyCards } from "./InternshipAreasBodyCards";

interface InternshipAreasCardsViewProps {
  sites: IGetInternshipAreas[];
  setSites: React.Dispatch<React.SetStateAction<IGetInternshipAreas[]>>;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  onEdit: (data: IUpdateInternshipAreas, id: string) => void;
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export function InternshipAreasCardsView({
  sites,
  setSites,
  onViewAssignments,
  onEdit,
  onDelete,
  isLoading = false,
}: InternshipAreasCardsViewProps) {
  return (
    <InternshipAreasBodyCards
      sites={sites}
      setSites={setSites}
      onViewAssignments={onViewAssignments}
      onEdit={onEdit}
      isLoading={isLoading}
      onDelete={onDelete}
    />
  );
}

