"use client";

import React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
  UserPlus, Calendar as CalendarIcon, AlertCircle, CheckCircle2 
} from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

interface AssignmentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedStudents: string[];
  students: any[];
  filteredSites: any[];
  selectedSite: string;
  setSelectedSite: (siteId: string) => void;
  dateRange: { from: Date | undefined; to: Date | undefined } | undefined;
  setDateRange: (range: any) => void;
  onConfirm: () => void;
}

export function DialogCreateManualAssignmentModal({
  isOpen,
  onOpenChange,
  selectedStudents,
  students,
  filteredSites,
  selectedSite,
  setSelectedSite,
  dateRange,
  setDateRange,
  onConfirm,
}: AssignmentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
         <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Affecter au terrain
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Affectez {selectedStudents.length} étudiant(s)
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
           <form className="space-y-4">
            {/* Liste des étudiants sélectionnés */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">
                Étudiants sélectionnés ({selectedStudents.length})
              </Label>
              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-1">
                {selectedStudents.map((id) => {
                  const student = students.find((s) => s.id === id);
                  return (
                    <Badge
                      key={id}
                      className="bg-blue-100 text-blue-700 border-blue-200 px-3 py-1"
                    >
                      {student?.name}
                    </Badge>
                  );
                })}
              </div>
            </div>

            {/* <Separator /> */}

            {/* Sélection du terrain */}
            <div className="space-y-2">
              <Label htmlFor="siteSelect" className="text-sm font-semibold col-span-1">
                Terrain de stage *
              </Label>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger id="siteSelect" className="h-11">
                  <SelectValue placeholder="Sélectionnez un terrain" />
                </SelectTrigger>
                <SelectContent>
                  {filteredSites.map((site) => {
                    const available = site.capacity - site.currentOccupancy;
                    const canAccommodate = available >= selectedStudents.length;

                    return (
                      <SelectItem
                        key={site.id}
                        value={site.id}
                        disabled={!canAccommodate}
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {site.hospital} - {site.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {available} place(s) disponible(s)
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Sélection de la période */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Période *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-11",
                      !dateRange && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <>
                          {format(dateRange.from, "dd MMM yyyy", { locale: fr })} -{" "}
                          {format(dateRange.to, "dd MMM yyyy", { locale: fr })}
                        </>
                      ) : (
                        format(dateRange.from, "dd MMM yyyy", { locale: fr })
                      )
                    ) : (
                      <span>Sélectionner les dates</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    locale={fr}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {selectedSite && (
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                  Les étudiants seront affectés au terrain sélectionné pour la période choisie.
                </AlertDescription>
              </Alert>
            )}
           </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>
            <Button
              onClick={onConfirm}
              disabled={!selectedSite || !dateRange?.from || !dateRange?.to}
              variant="info"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              <CheckCircle2 className="w-4 h-4 mr-2"  />
              Confirmer l'affectation
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}