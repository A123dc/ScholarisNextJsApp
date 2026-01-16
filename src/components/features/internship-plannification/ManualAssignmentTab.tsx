"use client";

import React, { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { 
  Users, Building2, Search, UserPlus, ClipboardList, 
  Loader2, FilterIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ContentLayout from "@/layout/ContentLayout";
import { DialogCreateManualAssignmentModal } from "./modal/DialogCreateManualAssignmentModal";
import { useUserData } from "@/hooks/feature/users/useUserData";
import { IGetUser } from "@/types/staffType";
import { StudentCards } from "./StudentCards";

interface ManualAssignmentTabProps {
  sites: any[];
  setSites: React.Dispatch<React.SetStateAction<any[]>>;
  assignments: any[];
  setAssignments: React.Dispatch<React.SetStateAction<any[]>>;
  selectedStudents: string[];
  setSelectedStudents: (ids: string[]) => void;
  searchStudent: string;
  setSearchStudent: (val: string) => void;
  filterLevel: string;
  setFilterLevel: (val: string) => void;
  filterSpecialty: string;
  setFilterSpecialty: (val: string) => void;
  handleSelectStudent: (id: string) => void;
  handleSelectAllStudents: (students: any[]) => void;
  levels: string[];
  specialties: string[];
  filteredSites: any[];
}

export function ManualAssignmentTab({
  sites,
  setSites,
  assignments,
  setAssignments,
  selectedStudents,
  setSelectedStudents,
  searchStudent,
  setSearchStudent,
  filterLevel,
  setFilterLevel,
  handleSelectStudent,
  handleSelectAllStudents,
  filteredSites,
  filterSpecialty,
  setFilterSpecialty,
  levels,
  specialties
}: ManualAssignmentTabProps) {
  
  const { userList, loadingUserData, fetchUserList } = useUserData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined } | undefined>();

  // 1. Fetch data on mount
  useEffect(() => {
    fetchUserList();
  }, [fetchUserList]);

 // 2. Map IGetUser hook data to the Student UI format & Filter by Role
const mappedStudents = useMemo(() => {
  return userList
    // A. Filter only users who are students based on their role_title
    .filter((user: IGetUser) => 
       user.profiles?.some(profile => {
         const title = profile.role_title.toLowerCase();
         // Adjust these strings to match your actual database values
         return title === "student" || title === "étudiant" || title === "etudiant";
       })
    )
    // B. Map to UI format
    .map((user: IGetUser) => {
      // Logic to determine "Level" (Year of study)
      // If the first profile is the role, we use its title
      const userRole = user.profiles && user.profiles.length > 0 
        ? user.profiles[0].role_title 
        : "N/A";

      return {
        id: user.user_code,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        role_title: userRole,
        isAssigned: assignments.some(a => a.studentId === user.user_code),
      };
    });
}, [userList, assignments]);

  // 3. Filter the mapped students based on search and level
  const localFilteredStudents = useMemo(() => {
    return mappedStudents.filter((s) => {
      const matchesSearch = s.name.toLowerCase().includes(searchStudent.toLowerCase()) || 
                            s.email.toLowerCase().includes(searchStudent.toLowerCase());
      const matchesLevel = filterLevel === "Tous" || s.role_title === filterLevel;
      return matchesSearch && matchesLevel;
    });
  }, [mappedStudents, searchStudent, filterLevel]);

  const handleConfirmAssignment = () => {
    if (!selectedSiteId || !dateRange?.from || !dateRange?.to) return;

    const site = filteredSites.find((s) => s.id === selectedSiteId);
    if (!site || site.currentOccupancy + selectedStudents.length > site.capacity) return;

    const newAssignments = selectedStudents.map((studentId) => {
      const student = mappedStudents.find((s) => s.id === studentId)!;
      return {
        id: `${Date.now()}-${studentId}`,
        studentId: student.id,
        studentName: student.name,
        role_title: student.role_title,
        internshipType: site.specialty,
        siteId: site.id,
        siteName: `${site.hospital} - ${site.name}`,
        startDate: format(dateRange.from!, "yyyy-MM-dd"),
        endDate: format(dateRange.to!, "yyyy-MM-dd"),
        status: "planned",
      };
    });

    setAssignments([...assignments, ...newAssignments]);
    setSites((prev) => prev.map((s) => s.id === selectedSiteId ? {
      ...s,
      currentOccupancy: s.currentOccupancy + selectedStudents.length,
      assignedStudents: [...(s.assignedStudents || []), ...selectedStudents.map(id => mappedStudents.find(st => st.id === id)!.name)],
    } : s));

    setSelectedStudents([]);
    setSelectedSiteId("");
    setDateRange(undefined);
    setIsModalOpen(false);
  };

  return (
    <ContentLayout
      title="Affectation Manuelle"
      description="Sélectionnez des étudiants à gauche et affectez-les à un terrain de stage à droite."
      icon={<ClipboardList className="w-8 h-8 text-blue-600" />}
      headerClassName="bg-white border-b-0 pt-6"
      actions={
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50/50 border-blue-100 text-blue-700 font-bold px-3">
            {selectedStudents.length} sélectionné(s)
          </Badge>
          {selectedStudents.length > 0 && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 shadow-md transition-all"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Affecter au terrain
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        <DialogCreateManualAssignmentModal 
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
          selectedStudents={selectedStudents}
          students={mappedStudents}
          filteredSites={filteredSites}
          selectedSite={selectedSiteId}
          setSelectedSite={setSelectedSiteId}
          dateRange={dateRange}
          setDateRange={setDateRange}
          onConfirm={handleConfirmAssignment}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* LEFT COLUMN - Students */}
          <ContentLayout
            title="Étudiants"
            icon={<Users className="w-6 h-6 text-blue-600" />}
            description={`${localFilteredStudents.length} candidat(s) trouvé(s)`}
            actions={
              !loadingUserData && localFilteredStudents.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleSelectAllStudents(localFilteredStudents)} 
                  className="text-xs font-semibold h-8 border-blue-200 hover:bg-blue-50 text-blue-700"
                >
                  {selectedStudents.length === localFilteredStudents.filter(s => !s.isAssigned).length && selectedStudents.length > 0
                    ? "Désélectionner tout" 
                    : "Tout sélectionner"}
                </Button>
              )
            }
          >
            <div className="space-y-4">
              {/* Stat Cards can stay here as added previously */}
              
              <div className="flex items-center gap-2 pt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Nom ou email..."
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    className="pl-9 h-10 bg-white shadow-sm"
                  />
                </div>
                <Select value={filterLevel} onValueChange={setFilterLevel}>
                  <SelectTrigger className="w-[140px] h-10 bg-white shadow-sm">
                    <SelectValue placeholder="Niveau" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tous">Tous</SelectItem>
                    {levels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar min-h-[400px]">
                {loadingUserData ? (
                  <div className="py-20 flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
                    <p className="text-sm text-muted-foreground font-medium">Récupération de la liste...</p>
                  </div>
                ) : localFilteredStudents.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-gray-50/50">
                    <Users className="h-8 w-8 text-muted-foreground/30 mb-2" />
                    <p className="text-sm text-muted-foreground">Aucun étudiant trouvé</p>
                  </div>
                ) : (
                localFilteredStudents.map((student) => (
                  <StudentCards
                    key={student.id}
                    student={student}
                    isSelected={selectedStudents.includes(student.id)}
                    onSelect={handleSelectStudent}
                    rawUserData={userList.find(u => u.user_code === student.id)}
                  />
                ))
              )}
            </div>
            </div>
          </ContentLayout>

          {/* RIGHT COLUMN – Sites */}
          <ContentLayout
            title="Terrains de Stage"
            icon={<Building2 className="w-6 h-6 text-indigo-600 mt-1" />}
            description={`${filteredSites.length} terrains disponibles`}
            cardClassName="shadow-md border-gray-200 dark:border-gray-800"
            headerClassName="bg-gray-50/50 dark:bg-gray-900/50"
            contentClassName="p-4 space-y-4"
          >
            <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
              <SelectTrigger className="h-10 bg-white shadow-sm border-gray-200">
                <div className="flex items-center gap-2">
                  <FilterIcon className="w-3.5 h-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Filtrer par spécialité" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Toutes spécialités</SelectItem>
                {specialties.map((spec) => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1 custom-scrollbar min-h-[400px]">
              {filteredSites.map((site) => {
                const occupancyPercent = (site.currentOccupancy / site.capacity) * 100;
                const isFull = site.currentOccupancy >= site.capacity;

                return (
                  <div
                    key={site.id}
                    className={cn(
                      "p-4 border rounded-xl transition-all shadow-sm cursor-pointer",
                      isFull
                        ? "bg-red-50/30 border-red-100"
                        : "bg-white hover:border-indigo-300 hover:shadow-md",
                      selectedSiteId === site.id && "ring-2 ring-indigo-500 border-transparent shadow-lg"
                    )}
                    onClick={() => setSelectedSiteId(site.id)}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-gray-900 truncate uppercase tracking-tight">
                          {site.hospital}
                        </h4>
                        <p className="text-[11px] font-medium text-muted-foreground truncate italic">
                          {site.name}
                        </p>
                      </div>
                      <Badge
                        variant={isFull ? "destructive" : "secondary"}
                        className={cn(
                          "text-[10px] font-bold px-2 py-0.5",
                          !isFull && "bg-indigo-50 text-indigo-700 border-indigo-100"
                        )}
                      >
                        {site.currentOccupancy}/{site.capacity}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                        <span>Occupation</span>
                        <span>{Math.round(occupancyPercent)}%</span>
                      </div>
                      <Progress value={occupancyPercent} className="h-2 bg-gray-100" />
                    </div>
                  </div>
                );
              })}
            </div>
          </ContentLayout>
        </div>
      </div>
    </ContentLayout>
  );
}