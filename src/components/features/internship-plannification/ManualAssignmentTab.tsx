"use client";

import React, { useState } from "react";
import { format } from "date-fns"; // Added for your date formatting logic
import { 
  Users, Building2, Search, CheckCircle2, UserPlus, MapPin 
} from "lucide-react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { DialogCreateManualAssignmentModal } from "./modal/DialogCreateManualAssignmentModal";

interface ManualAssignmentTabProps {
  // Pass state and setters directly from page.tsx
  students: any[];
  setStudents: React.Dispatch<React.SetStateAction<any[]>>;
  sites: any[];
  setSites: React.Dispatch<React.SetStateAction<any[]>>;
  assignments: any[];
  setAssignments: React.Dispatch<React.SetStateAction<any[]>>;
  
  // Filtering & Selection State
  filteredStudents: any[];
  selectedStudents: string[];
  setSelectedStudents: (ids: string[]) => void;
  searchStudent: string;
  setSearchStudent: (val: string) => void;
  filterLevel: string;
  setFilterLevel: (val: string) => void;
  filterStatus: string;
  setFilterStatus: (val: string) => void;
  handleSelectStudent: (id: string) => void;
  handleSelectAllStudents: () => void;
  
  filteredSites: any[];
  filterSpecialty: string;
  setFilterSpecialty: (val: string) => void;

  // Constants
  levels: string[];
  specialties: string[];
}

export function ManualAssignmentTab({
  students,
  setStudents,
  sites,
  setSites,
  assignments,
  setAssignments,
  filteredStudents,
  selectedStudents,
  setSelectedStudents,
  searchStudent,
  setSearchStudent,
  filterLevel,
  setFilterLevel,
  filterStatus,
  setFilterStatus,
  handleSelectStudent,
  handleSelectAllStudents,
  filteredSites,
  filterSpecialty,
  setFilterSpecialty,
  levels,
  specialties
}: ManualAssignmentTabProps) {
  
  // --- MODAL INTERNAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined } | undefined>();

  // --- YOUR DIRECT LOGIC FUNCTION ---
  const handleConfirmAssignment = () => {
    // Validation
    if (!selectedSiteId || !dateRange?.from || !dateRange?.to) {
      return;
    }

    const site = sites.find((s) => s.id === selectedSiteId);
    if (!site) return;

    // Capacity check
    if (site.currentOccupancy + selectedStudents.length > site.capacity) {
      return;
    }

    // Mapping new assignments
    const newAssignments = selectedStudents.map((studentId) => {
      const student = students.find((s) => s.id === studentId)!;
      return {
        id: `${Date.now()}-${studentId}`,
        studentId: student.id,
        studentName: student.name,
        level: student.level,
        internshipType: site.specialty,
        siteId: site.id,
        siteName: `${site.hospital} - ${site.name}`,
        startDate: format(dateRange.from!, "yyyy-MM-dd"),
        endDate: format(dateRange.to!, "yyyy-MM-dd"),
        status: "planned",
      };
    });

    // Update States
    setAssignments([...assignments, ...newAssignments]);

    setSites((prev) =>
      prev.map((s) =>
        s.id === selectedSiteId
          ? {
              ...s,
              currentOccupancy: s.currentOccupancy + selectedStudents.length,
              assignedStudents: [
                ...(s.assignedStudents || []),
                ...selectedStudents.map(
                  (id) => students.find((st) => st.id === id)!.name
                ),
              ],
            }
          : s
      )
    );

    setStudents((prev) =>
      prev.map((s) =>
        selectedStudents.includes(s.id) ? { ...s, isAssigned: true } : s
      )
    );

    // Cleanup and Close
    setSelectedStudents([]);
    setSelectedSiteId("");
    setDateRange(undefined);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 mt-6">
      <DialogCreateManualAssignmentModal 
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        selectedStudents={selectedStudents}
        students={filteredStudents}
        filteredSites={filteredSites}
        selectedSite={selectedSiteId}
        setSelectedSite={setSelectedSiteId}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onConfirm={handleConfirmAssignment} // Now calls your logic directly
      />

      {/* Selection Alert */}
      {selectedStudents.length > 0 && (
        <Alert className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-800">
          <CheckCircle2 className="h-5 w-5 text-blue-600" />
          <AlertDescription className="flex items-center justify-between">
            <span className="font-semibold text-blue-900 dark:text-blue-100">
              {selectedStudents.length} étudiant(s) sélectionné(s)
            </span>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Affecter au terrain
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* LEFT COLUMN - Students */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Étudiants
                </CardTitle>
                <CardDescription>
                  {filteredStudents.length} étudiant(s) • {selectedStudents.length} sélectionné(s)
                </CardDescription>
              </div>
              {filteredStudents.filter((s) => !s.isAssigned).length > 0 && (
                <Button variant="outline" size="sm" onClick={handleSelectAllStudents}>
                  {selectedStudents.length === filteredStudents.filter((s) => !s.isAssigned).length
                    ? "Tout désélectionner"
                    : "Tout sélectionner"}
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Rechercher un étudiant..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Select value={filterLevel} onValueChange={setFilterLevel}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tous">Tous niveaux</SelectItem>
                    {levels.map((level) => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tous">Tous</SelectItem>
                    <SelectItem value="Affecté">Affectés</SelectItem>
                    <SelectItem value="Non affecté">Non affectés</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {filteredStudents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Users className="w-12 h-12 text-gray-400 mb-3" />
                  <p className="font-medium text-gray-900 dark:text-gray-100">Aucun étudiant trouvé</p>
                </div>
              ) : (
                filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer",
                      selectedStudents.includes(student.id)
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600",
                      student.isAssigned && "opacity-60"
                    )}
                    onClick={() => !student.isAssigned && handleSelectStudent(student.id)}
                  >
                    <Checkbox
                      checked={selectedStudents.includes(student.id)}
                      disabled={student.isAssigned}
                      onCheckedChange={() => handleSelectStudent(student.id)}
                    />
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {student.name.split(" ").map((n: string) => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{student.name}</p>
                        {student.gpa && (
                          <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200">
                            {student.gpa.toFixed(1)}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{student.level}</p>
                    </div>
                    {student.isAssigned && <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT COLUMN - Sites */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              Terrains de Stage
            </CardTitle>
            <CardDescription>{filteredSites.length} terrain(s) disponible(s)</CardDescription>
          </CardHeader>

          <CardContent className="p-4 space-y-4">
            <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Toutes spécialités</SelectItem>
                {specialties.map((spec) => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Separator />

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredSites.map((site) => {
                const occupancyPercent = (site.currentOccupancy / site.capacity) * 100;
                const isFull = site.currentOccupancy >= site.capacity;
                const isAlmostFull = occupancyPercent >= 80;

                return (
                  <Card
                    key={site.id}
                    className={cn(
                      "transition-all cursor-pointer hover:shadow-lg",
                      isFull
                        ? "border-2 border-orange-300 bg-orange-50/50 dark:border-orange-700 dark:bg-orange-900/10"
                        : "border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600"
                    )}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-indigo-600" />
                            <span className="truncate">{site.hospital}</span>
                          </CardTitle>
                          <CardDescription className="mt-1">{site.name}</CardDescription>
                        </div>
                        <Badge className={isFull ? "bg-orange-100 text-orange-700" : isAlmostFull ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}>
                          {isFull ? "Complet" : isAlmostFull ? "Presque plein" : "Disponible"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Badge className="bg-blue-100 text-blue-700 border-blue-200">{site.specialty}</Badge>
                        <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="text-xs">{site.location}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Occupation</span>
                          <span className="font-semibold">{site.currentOccupancy}/{site.capacity}</span>
                        </div>
                        <Progress value={occupancyPercent} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}