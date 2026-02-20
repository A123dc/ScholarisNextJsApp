"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, MoreHorizontal, Edit, Eye, Power, Mail, MapPin, CheckCircle2, Users } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import Badge from "@/components/custom-ui/Badge";
import { Skeleton } from "@/components/ui/skeleton";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogUpdateInternshipAreasModal } from "./modals/DialogUpdateInternshipAreasModal";

interface InternshipAreaCardProps {
  site: IGetInternshipAreas;
  handleEditClick: (site: IGetInternshipAreas) => void;
  onViewAssignments: (site: IGetInternshipAreas) => void;
  onToggleStatus: (site: IGetInternshipAreas) => void;
}
const InternshipAreaCard = ({site, handleEditClick, onToggleStatus, onViewAssignments}: InternshipAreaCardProps) => {
  return (
            <Card
              key={site.location_id}
              className="shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-bold text-blue-700 flex items-center gap-2 group-hover:text-blue-600 transition-colors">
                      <Building2 className="w-5 h-5" />
                      {site.displayTerrain || site.name}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Mail className="w-3 h-3" />
                        {site.contact || "Non renseigné"}
                    </div>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <DropdownMenuItem onClick={() => handleEditClick(site)}>
                          <Edit className="mr-2 h-4 w-4" /> Éditer
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewAssignments(site)}>
                          <Eye className="mr-2 h-4 w-4" /> Voir affectations
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onToggleStatus(site)}>
                          <Power className={`mr-2 h-4 w-4 ${site.status === "inactive" ? "text-green-600" : "text-orange-600"}`} />
                          {site.status === "inactive" ? "Activer" : "Désactiver"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                   {/* <CardContent className="space-y-4"> */}
                {/* 1. Availability & Capacity (Now at the top) */}
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm text-slate-600"> Disponibilité : {site.availability}</span>
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                    <Users className="w-3 h-3 mr-1" />
                    {site.capacity} Étudiant{site.capacity > 1 ? 's' : ''}
                  </div>
                </div>

                {/* 2. Service Field (Now at the bottom with Truncate) */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className=" font-medium" title={site.service || "Général"}>
                    {site.service || "Général"}
                  </span>
                </div>
              {/* </CardContent> */}
              </CardHeader>
          
            </Card>
  )
}

export default InternshipAreaCard
