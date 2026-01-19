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
import ContentLayout from "@/layout/ContentLayout";
import { DialogCreateManualAssignmentModal } from "./modal/DialogCreateManualAssignmentModal";
import { useStudentData } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes"; 
import { StudentCards } from "./StudentCards";
import { useFactorizedProgramStore } from "@/store/programStore";
import { Combobox } from "@/components/ui/Combobox";
import { PlanningInternshipAreasCard } from "./PlanningInternshipAreasCards";
import { v4 as uuidv4 } from "uuid"
import { useInternshipAreaData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";

interface ManualAssignmentTabProps {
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
}

export function ManualAssignmentTab({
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
  filterSpecialty,
  setFilterSpecialty,
}: ManualAssignmentTabProps) {

  const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  
  // 1. Initialize your new hook
  const { internshipAreas, loading: loadingSites } = useInternshipAreaData();
  const { studentList, loadingStudents, fetchStudents } = useStudentData();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined } | undefined>();

  const curriculumList = useMemo(() => {
    return factorizedPrograms.flatMap(p => p.curriculums);
  }, [factorizedPrograms]);

  useEffect(() => {
    fetchStudents();
    fetchPrograms();
  }, [fetchStudents, fetchPrograms]);

  // Transform raw internship areas to the format expected by the UI/Assignment logic
 const mappedSites = useMemo(() => {
  return internshipAreas.map((site) => ({
    ...site, // This is the CRITICAL part: it keeps location_id, contact, etc.
    // We add these UI-specific fields on top
    id: site.location_id, 
    hospital: site.displayTerrain || site.name,
    capacity: site.capacity || 0,
    currentOccupancy: site.current_occupancy || 0,
    specialty: site.specialty_name || "Général",
  }));
}, [internshipAreas]);


  // Filter sites based on specialty
  const localFilteredSites = useMemo(() => {
    return mappedSites.filter(site => 
      filterSpecialty === "Tous" || site.specialty === filterSpecialty
    );
  }, [mappedSites, filterSpecialty]);

  // Get unique specialties for the filter dropdown
  const specialties = useMemo(() => {
    const specs = mappedSites.map(s => s.specialty);
    return Array.from(new Set(specs));
  }, [mappedSites]);

  const mappedStudents = useMemo(() => {
    return studentList.map((student: IPlannificationStudent) => {
      return {
        id: student.user_code,
        name: `${student.first_name} ${student.last_name}`.trim(),
        email: student.email || student.other_email || "Pas d'email",
        student_number: student.student_number || "N/A",
        role_title: student.cirriculum?.study_level || "Niveau Inconnu", 
        isAssigned: assignments.some(a => a.studentId === student.user_code),
        curriculum_code: student.curriculum_code,
        phone: student.phone_number || student.other_phone || "Aucun numéro",
        location: (student.city && student.country) 
          ? `${student.city}, ${student.country}` 
          : student.address_details || "Localisation non renseignée"
      };
    });
  }, [studentList, assignments]);

  const localFilteredStudents = useMemo(() => {
    if (!selectedCurriculum) return []; 
    return mappedStudents.filter((s) => {
      const matchesSearch = s.name.toLowerCase().includes(searchStudent.toLowerCase()) || 
                            s.email.toLowerCase().includes(searchStudent.toLowerCase()) ||
                            s.student_number.toLowerCase().includes(searchStudent.toLowerCase());
      const matchesLevel = filterLevel === "Tous" || s.role_title === filterLevel;
      const matchesCurriculum = s.curriculum_code === selectedCurriculum;
      return matchesSearch && matchesLevel && matchesCurriculum;
    });
  }, [mappedStudents, searchStudent, filterLevel, selectedCurriculum]);

  const handleConfirmAssignment = () => {
    if (!selectedSiteId || !dateRange?.from || !dateRange?.to) return;

    const site = mappedSites.find((s) => s.id === selectedSiteId);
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
    // Note: To update occupancy visually, you'd ideally call refresh() from useInternshipAreaData 
    // after the API call finishes in a real scenario.
    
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
          filteredSites={localFilteredSites}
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
              !loadingStudents && localFilteredStudents.length > 0 && (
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
              {/* <ContentLayout
                icon={<FilterIcon className="h-6 w-6" />}
                title="Filtres"
                description="Affinez les étudiants en filtrant par curriculum et niveau d'étude."
              >
                <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
                  <Combobox
                    options={curriculumList.map(curr => ({
                      value: curr.curriculum_code,
                      label: curr.curriculum_name
                    }))}
                    value={selectedCurriculum}
                    onChange={setSelectedCurriculum}
                    placeholder="Filtrer par curriculum"
                    className="py-5"
                  />
                </div>
              </ContentLayout> */}

              <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
                  <Combobox
                    options={curriculumList.map(curr => ({
                      value: curr.curriculum_code,
                      label: curr.curriculum_name
                    }))}
                    value={selectedCurriculum}
                    onChange={setSelectedCurriculum}
                    placeholder="Filtrer par curriculum"
                    className="py-5"
                  />
                </div>

              <div className="flex items-center gap-2 pt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Nom, email ou matricule..."
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    className="pl-9 h-10 bg-white shadow-sm"
                  />
                </div>
              </div>

              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar min-h-[400px]">
                {loadingStudents ? (
                  <div className="py-20 flex flex-col items-center justify-center">
                    <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
                    <p className="text-sm text-muted-foreground font-medium">Récupération des étudiants...</p>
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
                      // Pass the raw data object from studentList to ensure Card has access to everything
                      rawUserData={studentList.find(u => u.user_code === student.id)}
                    />
                  ))
                )}
              </div>
            </div>
          </ContentLayout>

          {/* RIGHT COLUMN – Sites using your Hook data */}
          <ContentLayout
            title="Terrains de Stage"
            icon={<Building2 className="w-6 h-6 text-indigo-600 mt-1" />}
            description={`${localFilteredSites.length} terrains disponibles`}
            cardClassName="shadow-md border-gray-200"
            headerClassName="bg-gray-50/50"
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
              {loadingSites ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 text-indigo-500 animate-spin mb-2" />
                  <p className="text-sm text-muted-foreground">Récupération des terrains...</p>
                </div>
              ) : localFilteredSites.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-gray-50/50">
                  <Building2 className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">Aucun terrain trouvé</p>
                </div>
              ) : (
                localFilteredSites.map((site) => (
        
                  <PlanningInternshipAreasCard
                    key={site.location_id} 
                    site={site}
                    isSelected={selectedSiteId === site.location_id} 
                    onSelect={setSelectedSiteId}
                  />
                ))
              )}
            </div>
          </ContentLayout>
        </div>
      </div>
    </ContentLayout>
  );
}


































// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { format } from "date-fns";
// import { 
//   Users, Building2, Search, UserPlus, ClipboardList, 
//   Loader2, FilterIcon
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
// import ContentLayout from "@/layout/ContentLayout";
// import { DialogCreateManualAssignmentModal } from "./modal/DialogCreateManualAssignmentModal";
// import { useStudentData } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
// import { IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes"; 
// import { StudentCards } from "./StudentCards";
// import { useFactorizedProgramStore } from "@/store/programStore";
// import { Combobox } from "@/components/ui/Combobox";
// import { PlanningInternshipAreasCard } from "./PlanningInternshipAreasCards";

// interface ManualAssignmentTabProps {
//   sites: any[];
//   setSites: React.Dispatch<React.SetStateAction<any[]>>;
//   assignments: any[];
//   setAssignments: React.Dispatch<React.SetStateAction<any[]>>;
//   selectedStudents: string[];
//   setSelectedStudents: (ids: string[]) => void;
//   searchStudent: string;
//   setSearchStudent: (val: string) => void;
//   filterLevel: string;
//   setFilterLevel: (val: string) => void;
//   filterSpecialty: string;
//   setFilterSpecialty: (val: string) => void;
//   handleSelectStudent: (id: string) => void;
//   handleSelectAllStudents: (students: any[]) => void;
//   levels: string[];
//   specialties: string[];
//   filteredSites: any[];
// }

// export function ManualAssignmentTab({
//   sites,
//   setSites,
//   assignments,
//   setAssignments,
//   selectedStudents,
//   setSelectedStudents,
//   searchStudent,
//   setSearchStudent,
//   filterLevel,
//   setFilterLevel,
//   handleSelectStudent,
//   handleSelectAllStudents,
//   filteredSites,
//   filterSpecialty,
//   setFilterSpecialty,
//   levels,
//   specialties
// }: ManualAssignmentTabProps) {

//   const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();
//   const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  
//   const { studentList, loadingStudents, fetchStudents } = useStudentData();
  
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [selectedSiteId, setSelectedSiteId] = useState<string>("");
//   const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined } | undefined>();

//   // Flatten factorizedPrograms to get a simple list of curriculums for the filter
//   const curriculumList = useMemo(() => {
//     return factorizedPrograms.flatMap(p => p.curriculums);
//   }, [factorizedPrograms]);

//  useEffect(() => {
//     fetchStudents();
//     fetchPrograms();
//   }, [fetchStudents, fetchPrograms]);

//  const mappedStudents = useMemo(() => {
//   return studentList.map((student: IPlannificationStudent) => {
//     return {
//       id: student.user_code,
//       name: `${student.first_name} ${student.last_name}`.trim(),
//       email: student.email || student.other_email || "Pas d'email",
//       student_number: student.student_number || "N/A",
//       role_title: student.cirriculum?.study_level || "Niveau Inconnu", 
//       isAssigned: assignments.some(a => a.studentId === student.user_code),
//       curriculum_code: student.curriculum_code,
//       phone: student.phone_number || student.other_phone || "Aucun numéro",
//       location: (student.city && student.country) 
//         ? `${student.city}, ${student.country}` 
//         : student.address_details || "Localisation non renseignée"
//     };
//   });
// }, [studentList, assignments]);

//   // 2. Updated Filtering Logic
//  const localFilteredStudents = useMemo(() => {
//     if (!selectedCurriculum) return []; 

//     return mappedStudents.filter((s) => {
//       const matchesSearch = s.name.toLowerCase().includes(searchStudent.toLowerCase()) || 
//                             s.email.toLowerCase().includes(searchStudent.toLowerCase()) ||
//                             s.student_number.toLowerCase().includes(searchStudent.toLowerCase());
      
//       const matchesLevel = filterLevel === "Tous" || s.role_title === filterLevel;
//       const matchesCurriculum = s.curriculum_code === selectedCurriculum;

//       return matchesSearch && matchesLevel && matchesCurriculum;
//     });
//   }, [mappedStudents, searchStudent, filterLevel, selectedCurriculum]);


//   const handleConfirmAssignment = () => {
//     if (!selectedSiteId || !dateRange?.from || !dateRange?.to) return;

//     const site = filteredSites.find((s) => s.id === selectedSiteId);
//     if (!site || site.currentOccupancy + selectedStudents.length > site.capacity) return;

//     const newAssignments = selectedStudents.map((studentId) => {
//       const student = mappedStudents.find((s) => s.id === studentId)!;
//       return {
//         id: `${Date.now()}-${studentId}`,
//         studentId: student.id,
//         studentName: student.name,
//         role_title: student.role_title,
//         internshipType: site.specialty,
//         siteId: site.id,
//         siteName: `${site.hospital} - ${site.name}`,
//         startDate: format(dateRange.from!, "yyyy-MM-dd"),
//         endDate: format(dateRange.to!, "yyyy-MM-dd"),
//         status: "planned",
//       };
//     });

//     setAssignments([...assignments, ...newAssignments]);
//     setSites((prev) => prev.map((s) => s.id === selectedSiteId ? {
//       ...s,
//       currentOccupancy: s.currentOccupancy + selectedStudents.length,
//       assignedStudents: [...(s.assignedStudents || []), ...selectedStudents.map(id => mappedStudents.find(st => st.id === id)!.name)],
//     } : s));

//     setSelectedStudents([]);
//     setSelectedSiteId("");
//     setDateRange(undefined);
//     setIsModalOpen(false);
//   };

//   return (
//     <ContentLayout
//       title="Affectation Manuelle"
//       description="Sélectionnez des étudiants à gauche et affectez-les à un terrain de stage à droite."
//       icon={<ClipboardList className="w-8 h-8 text-blue-600" />}
//       headerClassName="bg-white border-b-0 pt-6"
//       actions={
//         <div className="flex items-center gap-2">
//           <Badge variant="outline" className="bg-blue-50/50 border-blue-100 text-blue-700 font-bold px-3">
//             {selectedStudents.length} sélectionné(s)
//           </Badge>
//           {selectedStudents.length > 0 && (
//             <Button
//               onClick={() => setIsModalOpen(true)}
//               className="bg-blue-600 hover:bg-blue-700 shadow-md transition-all"
//             >
//               <UserPlus className="w-4 h-4 mr-2" />
//               Affecter au terrain
//             </Button>
//           )}
//         </div>
//       }
//     >
//       <div className="space-y-6">
//         <DialogCreateManualAssignmentModal 
//           isOpen={isModalOpen}
//           onOpenChange={setIsModalOpen}
//           selectedStudents={selectedStudents}
//           students={mappedStudents}
//           filteredSites={filteredSites}
//           selectedSite={selectedSiteId}
//           setSelectedSite={setSelectedSiteId}
//           dateRange={dateRange}
//           setDateRange={setDateRange}
//           onConfirm={handleConfirmAssignment}
//         />

//         <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
//           {/* LEFT COLUMN - Students */}
//           <ContentLayout
//             title="Étudiants"
//             icon={<Users className="w-6 h-6 text-blue-600" />}
//             description={`${localFilteredStudents.length} candidat(s) trouvé(s)`}
//             actions={
//               !loadingStudents && localFilteredStudents.length > 0 && (
//                 <Button 
//                   variant="outline" 
//                   size="sm" 
//                   onClick={() => handleSelectAllStudents(localFilteredStudents)} 
//                   className="text-xs font-semibold h-8 border-blue-200 hover:bg-blue-50 text-blue-700"
//                 >
//                   {selectedStudents.length === localFilteredStudents.filter(s => !s.isAssigned).length && selectedStudents.length > 0
//                     ? "Désélectionner tout" 
//                     : "Tout sélectionner"}
//                 </Button>
//               )
              
//             }
//           >
//             <div className="space-y-4">
//               {/* <ContentLayout
//                 icon={<FilterIcon className="h-6 w-6" />}
//                 title="Filtres"
//                 description="Affinez les étudiants en filtrant par curriculum et niveau d'étude."
//               >
//                 <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
//                   <Combobox
//                     options={curriculumList.map(curr => ({
//                       value: curr.curriculum_code,
//                       label: curr.curriculum_name
//                     }))}
//                     value={selectedCurriculum}
//                     onChange={setSelectedCurriculum}
//                     placeholder="Filtrer par curriculum"
//                     className="py-5"
//                   />
//                 </div>
//               </ContentLayout> */}

//               <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4">
//                   <Combobox
//                     options={curriculumList.map(curr => ({
//                       value: curr.curriculum_code,
//                       label: curr.curriculum_name
//                     }))}
//                     value={selectedCurriculum}
//                     onChange={setSelectedCurriculum}
//                     placeholder="Filtrer par curriculum"
//                     className="py-5"
//                   />
//                 </div>

//               <div className="flex items-center gap-2 pt-2">
//                 <div className="relative flex-1">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//                   <Input
//                     placeholder="Nom, email ou matricule..."
//                     value={searchStudent}
//                     onChange={(e) => setSearchStudent(e.target.value)}
//                     className="pl-9 h-10 bg-white shadow-sm"
//                   />
//                 </div>
//               </div>

//               <div className="space-y-3 max-h-[550px] overflow-y-auto pr-2 custom-scrollbar min-h-[400px]">
//                 {loadingStudents ? (
//                   <div className="py-20 flex flex-col items-center justify-center">
//                     <Loader2 className="h-8 w-8 text-blue-500 animate-spin mb-2" />
//                     <p className="text-sm text-muted-foreground font-medium">Récupération des étudiants...</p>
//                   </div>
//                 ) : localFilteredStudents.length === 0 ? (
//                   <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-gray-50/50">
//                     <Users className="h-8 w-8 text-muted-foreground/30 mb-2" />
//                     <p className="text-sm text-muted-foreground">Aucun étudiant trouvé</p>
//                   </div>
//                 ) : (
//                   localFilteredStudents.map((student) => (
//                     <StudentCards
//                       key={student.id}
//                       student={student}
//                       isSelected={selectedStudents.includes(student.id)}
//                       onSelect={handleSelectStudent}
//                       // Pass the raw data object from studentList to ensure Card has access to everything
//                       rawUserData={studentList.find(u => u.user_code === student.id)}
//                     />
//                   ))
//                 )}
//               </div>
//             </div>
//           </ContentLayout>

//           {/* RIGHT COLUMN – Sites */}
//           {/* <ContentLayout
//             title="Terrains de Stage"
//             icon={<Building2 className="w-6 h-6 text-indigo-600 mt-1" />}
//             description={`${filteredSites.length} terrains disponibles`}
//             cardClassName="shadow-md border-gray-200"
//             headerClassName="bg-gray-50/50"
//             contentClassName="p-4 space-y-4"
//           >
//             <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
//               <SelectTrigger className="h-10 bg-white shadow-sm border-gray-200">
//                 <div className="flex items-center gap-2">
//                   <FilterIcon className="w-3.5 h-3.5 text-muted-foreground" />
//                   <SelectValue placeholder="Filtrer par spécialité" />
//                 </div>
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Toutes spécialités</SelectItem>
//                 {specialties.map((spec) => (
//                   <SelectItem key={spec} value={spec}>{spec}</SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>

//             <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1 custom-scrollbar min-h-[400px]">
//               {filteredSites.map((site) => {
//                 const occupancyPercent = (site.currentOccupancy / site.capacity) * 100;
//                 const isFull = site.currentOccupancy >= site.capacity;

//                 return (
//                   <div
//                     key={site.id}
//                     className={cn(
//                       "p-4 border rounded-xl transition-all shadow-sm cursor-pointer",
//                       isFull
//                         ? "bg-red-50/30 border-red-100"
//                         : "bg-white hover:border-indigo-300 hover:shadow-md",
//                       selectedSiteId === site.id && "ring-2 ring-indigo-500 border-transparent shadow-lg"
//                     )}
//                     onClick={() => setSelectedSiteId(site.id)}
//                   >
//                     <div className="flex justify-between items-start mb-3">
//                       <div className="min-w-0">
//                         <h4 className="text-sm font-bold text-gray-900 truncate uppercase tracking-tight">
//                           {site.hospital}
//                         </h4>
//                         <p className="text-[11px] font-medium text-muted-foreground truncate italic">
//                           {site.name}
//                         </p>
//                       </div>
//                       <Badge
//                         variant={isFull ? "destructive" : "secondary"}
//                         className={cn(
//                           "text-[10px] font-bold px-2 py-0.5",
//                           !isFull && "bg-indigo-50 text-indigo-700 border-indigo-100"
//                         )}
//                       >
//                         {site.currentOccupancy}/{site.capacity}
//                       </Badge>
//                     </div>
//                     <div className="space-y-1.5">
//                       <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
//                         <span>Occupation</span>
//                         <span>{Math.round(occupancyPercent)}%</span>
//                       </div>
//                       <Progress value={occupancyPercent} className="h-2 bg-gray-100" />
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </ContentLayout> */}
//           <ContentLayout
//             title="Terrains de Stage"
//             icon={<Building2 className="w-6 h-6 text-indigo-600 mt-1" />}
//             description={`${filteredSites.length} terrains disponibles`}
//             cardClassName="shadow-md border-gray-200"
//             headerClassName="bg-gray-50/50"
//             contentClassName="p-4 space-y-4"
//           >
//             <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
//               <SelectTrigger className="h-10 bg-white shadow-sm border-gray-200">
//                 <div className="flex items-center gap-2">
//                   <FilterIcon className="w-3.5 h-3.5 text-muted-foreground" />
//                   <SelectValue placeholder="Filtrer par spécialité" />
//                 </div>
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Toutes spécialités</SelectItem>
//                 {specialties.map((spec) => (
//                   <SelectItem key={spec} value={spec}>{spec}</SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>

//             <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1 custom-scrollbar min-h-[400px]">
//               {filteredSites.map((site) => (
//                 <PlanningInternshipAreasCard
//                   key={site.id}
//                   site={site}
//                   isSelected={selectedSiteId === site.id}
//                   onSelect={setSelectedSiteId}
//                 />
//               ))}
//             </div>
//           </ContentLayout>
//         </div>
//       </div>
//     </ContentLayout>
//   );
// }