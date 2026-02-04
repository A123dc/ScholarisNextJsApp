"use client";

import React, { useEffect, useMemo, useState } from "react";
import { 
  Users, Building2, Search, Loader2, FilterIcon, 
  GraduationCap, Briefcase, MapPin, Info,
  Plus
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ContentLayout from "@/layout/ContentLayout";
import { 
  useInternshipCandidates, 
  useInternships, 
  useInternshipLocations 
} from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { StudentCards } from "./StudentCards";
import { PlanningInternshipAreasCard } from "./PlanningInternshipAreasCards";
import { useFactorizedProgramStore } from "@/store/programStore";
import { Combobox } from "@/components/ui/Combobox";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/showToast";

// Import the Modal and the Action
import { DialogCreateAffectationModal } from "./modal/DialogCreateAffectationModal";
import { CreateAffectationInternshipLocation } from "@/actions/plannificationInternshipAreaAction";
import { ICreateAffectation } from "@/types/plannificationInternshipAreasTypes";

interface ManualAssignmentTabProps {
  selectedStudents: string[];
  searchStudent: string;
  setSearchStudent: (val: string) => void;
  filterSpecialty: string;
  setFilterSpecialty: (val: string) => void;
  handleSelectStudent: (id: string) => void;
  internship_code: string;
  setInternshipCode: (code: string) => void;
}

export function ManualAssignmentTab({
  selectedStudents,
  searchStudent,
  setSearchStudent,
  filterSpecialty,
  setFilterSpecialty,
  handleSelectStudent,
  internship_code,
  setInternshipCode,
}: ManualAssignmentTabProps) {
  
  const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();
  const { data: allInternships } = useInternships();
  const { locations, loading: loadingSites } = useInternshipLocations(internship_code);
  const { candidates, isLoading: loadingCandidates, refresh } = useInternshipCandidates(internship_code);
  const [filterStatus, setFilterStatus] = useState<string>("ALL"); // New State
  const [activeCurriculum, setActiveCurriculum] = useState<string>("");
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  

const filteredCandidates = useMemo(() => {
  return candidates.filter((c) => {
    // 1. Search Filter
    const fullName = `${c.student.first_name} ${c.student.last_name}`.toLowerCase();
    const search = searchStudent.toLowerCase();
    const matchesSearch = fullName.includes(search) || c.student.student_number.toLowerCase().includes(search);

    // 2. Assignment Status Filter
    const matchesStatus = 
      filterStatus === "ALL" ? true :
      filterStatus === "AFFECTE" ? c.assigned === true :
      filterStatus === "NON_AFFECTE" ? c.assigned === false : true;

    return matchesSearch && matchesStatus;
  });
}, [candidates, searchStudent, filterStatus]); // Add filterStatus to dependency array

  // --- MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { fetchPrograms(); }, [fetchPrograms]);

  // Find selected student details for the modal
  const selectedStudentData = useMemo(() => {
    if (selectedStudents.length === 0) return null;
    return candidates.find(c => c.student.user_code === selectedStudents[0]);
  }, [selectedStudents, candidates]);

  const currentInternship = allInternships.find(i => i.internship.internship_code === internship_code);

  // --- HANDLER: Save Affectation ---
  const handleSaveAffectation = async (formData: ICreateAffectation) => {
    const result = await CreateAffectationInternshipLocation(formData);
    
    if (result.code === "success") {
       showToast({
            variant: "success-solid",
            message: "Validation terminée",
            description: "L'affectation a été créée avec succès.",
          });
      refresh(); // Refresh the candidates list to show the new status
      return true;
    } else {
       showToast({
            variant: "error-solid",
            message: "Validation terminée",
            description: "Une erreur est survenue lors de l'affectation.",
          });
      return false;
    }
  };

  // UI Option Mappings
  const curriculumOptions = useMemo(() => {
    const codesWithInternships = new Set(allInternships.map((item) => item.internship.curriculum_code));
    const options: { label: string; value: string }[] = [];
    factorizedPrograms.forEach((prog) => {
      prog.curriculums.forEach((curr) => {
        if (codesWithInternships.has(curr.curriculum_code)) {
          options.push({
            label: `${curr.curriculum_name} (${prog.program.program_name})`,
            value: curr.curriculum_code,
          });
        }
      });
    });
    return options;
  }, [factorizedPrograms, allInternships]);

  const internshipOptions = useMemo(() => {
    if (!activeCurriculum) return [];
    return allInternships
      .filter((item) => item.internship.curriculum_code === activeCurriculum)
      .map((item) => ({
        label: item.internship.title || "Stage sans titre",
        value: item.internship.internship_code
      }));
  }, [allInternships, activeCurriculum]);

  const localFilteredSites = useMemo(() => {
    return locations.filter((item) => {
      const spec = item.location.availability || "Général";
      return filterSpecialty === "Tous" || spec === filterSpecialty;
    });
  }, [locations, filterSpecialty]);

  const EmptyState = ({ message }: { message: string }) => (
    <div className="py-20 text-center text-[11px] text-muted-foreground italic bg-gray-50/50 rounded-xl border border-dashed">{message}</div>
  );

  const LoadingState = ({ color }: { color: string }) => (
    <div className="py-20 flex flex-col items-center justify-center"><Loader2 className={`animate-spin ${color}`} /></div>
  );

  return (
    <div className="space-y-6">
      <ContentLayout 
        title="Configuration de l'Affectation" 
        icon={<FilterIcon className="h-5 w-5 text-blue-600" />}
      >
        <div className="flex flex-col md:flex-row md:items-end gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
                <GraduationCap className="w-3 h-3 text-blue-500" /> Choisir le Curriculum
              </div>
              <Combobox
                options={curriculumOptions}
                value={activeCurriculum}
                onChange={(val) => {
                  setActiveCurriculum(val);
                  setInternshipCode("");
                }}
                placeholder="Sélectionner un curriculum..."
                className="bg-white border-blue-100 shadow-sm"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
                <Briefcase className="w-3 h-3 text-indigo-500" /> Session de Stage
              </div>
              <Combobox
                options={internshipOptions}
                value={internship_code}
                onChange={setInternshipCode}
                disabled={!activeCurriculum}
                placeholder={activeCurriculum ? "Choisir une session..." : "Sélectionnez d'abord un curriculum"}
                className="bg-white border-indigo-100 shadow-sm"
              />
            </div>
          </div>
        </div>
      </ContentLayout>

 <div className="flex justify-end -mt-4 mb-2">
    <Button
      disabled={!internship_code || selectedStudents.length !== 1}
      onClick={() => setIsModalOpen(true)}
      className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 whitespace-nowrap"
    >
      <Plus className="w-4 h-4 mr-2" />
      Affectation Manuelle
    </Button>
  </div>

  {/* GRID COLUMNS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* COL 1: STUDENTS */}
        <ContentLayout
          title="Étudiants"
          icon={<Users className="w-5 h-5 text-blue-600" />}
          actions={
            <div className="flex items-center gap-2">
      {/* Status Filter */}
      <Select value={filterStatus} onValueChange={setFilterStatus}>
        <SelectTrigger className="h-7 w-32 text-[10px] bg-white">
          <SelectValue placeholder="Statut" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">Tous les statuts</SelectItem>
          <SelectItem value="AFFECTE">Affectés</SelectItem>
          <SelectItem value="NON_AFFECTE">Non affectés</SelectItem>
        </SelectContent>
      </Select>

      {/* Search Input */}
      <div className="relative w-40">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
        <Input
          placeholder="Rechercher..."
          value={searchStudent}
          onChange={(e) => setSearchStudent(e.target.value)}
          className="pl-7 h-7 text-[10px] bg-white"
        />
      </div>
    </div>
  }
>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {!internship_code ? (
              <EmptyState message="Veuillez sélectionner une session pour charger les candidats." />
            ) : loadingCandidates ? (
              <LoadingState color="text-blue-500" />
            ) : (
              filteredCandidates.map((c) => (
                <StudentCards
                  key={c.student.user_code}
                  candidate={c}
                  allLocations={locations}
                  isSelected={selectedStudents.includes(c.student.user_code)}
                  onSelect={handleSelectStudent}
                />
              ))
            )}
          </div>
        </ContentLayout>

        {/* COL 2: TERRAINS */}
        <ContentLayout
          title="Terrains d'affectation"
          icon={<Building2 className="w-5 h-5 text-indigo-600" />}
          actions={
            <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
              <SelectTrigger className="h-7 w-32 text-[10px] bg-white">
                <SelectValue placeholder="Spécialité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Toutes spécialités</SelectItem>
                {Array.from(new Set(locations.map(l => l.location.availability || "Général"))).map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        >
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
            {!internship_code ? (
              <EmptyState message="Veuillez sélectionner une session pour charger les terrains." />
            ) : loadingSites ? (
              <LoadingState color="text-indigo-500" />
            ) : (
              localFilteredSites.map((site) => (
                <PlanningInternshipAreasCard
                  key={site.internship_location_code}
                  data={site}
                  internshipTitle={currentInternship?.internship.title}
                  isSelected={selectedSiteId === site.internship_location_code}
                  onSelect={(id) => setSelectedSiteId(id)}
                />
              ))
            )}
          </div>
        </ContentLayout>
      </div>

{isModalOpen && selectedStudentData && (
  <DialogCreateAffectationModal
    isOpen={isModalOpen}
    onClose={() => setIsModalOpen(false)}
    onSave={handleSaveAffectation}
    internshipCode={internship_code}
    enrollmentCode={selectedStudentData.enrollment.enrollment_code} 
    studentName={`${selectedStudentData.student.first_name} ${selectedStudentData.student.last_name}`}
    defaultDates={{
      start: currentInternship?.internship.start_date || "",
      end: currentInternship?.internship.end_date || ""
    }}
  />
)}
    </div>
  );
}



























































// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { 
//   Users, Building2, Search, Loader2, FilterIcon, 
//   GraduationCap, Briefcase, MapPin, Info,
//   Plus
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import ContentLayout from "@/layout/ContentLayout";
// import { 
//   useInternshipCandidates, 
//   useInternships, 
//   useInternshipLocations 
// } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
// import { StudentCards } from "./StudentCards";
// import { PlanningInternshipAreasCard } from "./PlanningInternshipAreasCards";
// import { useFactorizedProgramStore } from "@/store/programStore";
// import { Combobox } from "@/components/ui/Combobox";
// import { Button } from "@/components/ui/button";
// import { showToast } from "@/components/ui/showToast";

// // Import the Modal and the Action
// import { DialogCreateAffectationModal } from "./modal/DialogCreateAffectationModal";
// import { CreateAffectationInternshipLocation } from "@/actions/plannificationInternshipAreaAction";
// import { ICreateAffectation } from "@/types/plannificationInternshipAreasTypes";

// interface ManualAssignmentTabProps {
//   selectedStudents: string[];
//   searchStudent: string;
//   setSearchStudent: (val: string) => void;
//   filterSpecialty: string;
//   setFilterSpecialty: (val: string) => void;
//   handleSelectStudent: (id: string) => void;
//   internship_code: string;
//   setInternshipCode: (code: string) => void;
// }

// export function ManualAssignmentTab({
//   selectedStudents,
//   searchStudent,
//   setSearchStudent,
//   filterSpecialty,
//   setFilterSpecialty,
//   handleSelectStudent,
//   internship_code,
//   setInternshipCode,
// }: ManualAssignmentTabProps) {
  
//   const { factorizedPrograms, fetchPrograms } = useFactorizedProgramStore();
//   const { data: allInternships } = useInternships();
//   const { locations, loading: loadingSites } = useInternshipLocations(internship_code);
//   const { candidates, isLoading: loadingCandidates, refresh } = useInternshipCandidates(internship_code);
//   const [filterStatus, setFilterStatus] = useState<string>("ALL"); // New State
//   const [activeCurriculum, setActiveCurriculum] = useState<string>("");
//   const [selectedSiteId, setSelectedSiteId] = useState<string>("");
  

// const filteredCandidates = useMemo(() => {
//   return candidates.filter((c) => {
//     // 1. Search Filter
//     const fullName = `${c.student.first_name} ${c.student.last_name}`.toLowerCase();
//     const search = searchStudent.toLowerCase();
//     const matchesSearch = fullName.includes(search) || c.student.student_number.toLowerCase().includes(search);

//     // 2. Assignment Status Filter
//     const matchesStatus = 
//       filterStatus === "ALL" ? true :
//       filterStatus === "AFFECTE" ? c.assigned === true :
//       filterStatus === "NON_AFFECTE" ? c.assigned === false : true;

//     return matchesSearch && matchesStatus;
//   });
// }, [candidates, searchStudent, filterStatus]); // Add filterStatus to dependency array

//   // --- MODAL STATE ---
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   useEffect(() => { fetchPrograms(); }, [fetchPrograms]);

//   // Find selected student details for the modal
//   const selectedStudentData = useMemo(() => {
//     if (selectedStudents.length === 0) return null;
//     return candidates.find(c => c.student.user_code === selectedStudents[0]);
//   }, [selectedStudents, candidates]);

//   const currentInternship = allInternships.find(i => i.internship.internship_code === internship_code);

//   // --- HANDLER: Save Affectation ---
//   const handleSaveAffectation = async (formData: ICreateAffectation) => {
//     const result = await CreateAffectationInternshipLocation(formData);
    
//     if (result.code === "success") {
//        showToast({
//             variant: "success-solid",
//             message: "Validation terminée",
//             description: "L'affectation a été créée avec succès.",
//           });
//       refresh(); // Refresh the candidates list to show the new status
//       return true;
//     } else {
//        showToast({
//             variant: "error-solid",
//             message: "Validation terminée",
//             description: "Une erreur est survenue lors de l'affectation.",
//           });
//       return false;
//     }
//   };

//   // UI Option Mappings
//   const curriculumOptions = useMemo(() => {
//     const codesWithInternships = new Set(allInternships.map((item) => item.internship.curriculum_code));
//     const options: { label: string; value: string }[] = [];
//     factorizedPrograms.forEach((prog) => {
//       prog.curriculums.forEach((curr) => {
//         if (codesWithInternships.has(curr.curriculum_code)) {
//           options.push({
//             label: `${curr.curriculum_name} (${prog.program.program_name})`,
//             value: curr.curriculum_code,
//           });
//         }
//       });
//     });
//     return options;
//   }, [factorizedPrograms, allInternships]);

//   const internshipOptions = useMemo(() => {
//     if (!activeCurriculum) return [];
//     return allInternships
//       .filter((item) => item.internship.curriculum_code === activeCurriculum)
//       .map((item) => ({
//         label: item.internship.title || "Stage sans titre",
//         value: item.internship.internship_code
//       }));
//   }, [allInternships, activeCurriculum]);

//   const localFilteredSites = useMemo(() => {
//     return locations.filter((item) => {
//       const spec = item.location.availability || "Général";
//       return filterSpecialty === "Tous" || spec === filterSpecialty;
//     });
//   }, [locations, filterSpecialty]);

//   const EmptyState = ({ message }: { message: string }) => (
//     <div className="py-20 text-center text-[11px] text-muted-foreground italic bg-gray-50/50 rounded-xl border border-dashed">{message}</div>
//   );

//   const LoadingState = ({ color }: { color: string }) => (
//     <div className="py-20 flex flex-col items-center justify-center"><Loader2 className={`animate-spin ${color}`} /></div>
//   );

//   return (
//     <div className="space-y-6">
//       <ContentLayout 
//         title="Configuration de l'Affectation" 
//         icon={<FilterIcon className="h-5 w-5 text-blue-600" />}
//       >
//         <div className="flex flex-col md:flex-row md:items-end gap-6">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
//             <div className="space-y-2">
//               <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
//                 <GraduationCap className="w-3 h-3 text-blue-500" /> 1. Choisir le Curriculum
//               </div>
//               <Combobox
//                 options={curriculumOptions}
//                 value={activeCurriculum}
//                 onChange={(val) => {
//                   setActiveCurriculum(val);
//                   setInternshipCode("");
//                 }}
//                 placeholder="Sélectionner un curriculum..."
//                 className="bg-white border-blue-100 shadow-sm"
//               />
//             </div>

//             <div className="space-y-2">
//               <div className="flex items-center gap-2 text-[11px] font-bold text-gray-500 uppercase">
//                 <Briefcase className="w-3 h-3 text-indigo-500" /> 2. Session de Stage
//               </div>
//               <Combobox
//                 options={internshipOptions}
//                 value={internship_code}
//                 onChange={setInternshipCode}
//                 disabled={!activeCurriculum}
//                 placeholder={activeCurriculum ? "Choisir une session..." : "Sélectionnez d'abord un curriculum"}
//                 className="bg-white border-indigo-100 shadow-sm"
//               />
//             </div>
//           </div>
//         </div>
//       </ContentLayout>

//  <div className="flex justify-end -mt-4 mb-2">
//     <Button
//       disabled={!internship_code || selectedStudents.length !== 1}
//       onClick={() => setIsModalOpen(true)}
//       className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 whitespace-nowrap"
//     >
//       <Plus className="w-4 h-4 mr-2" />
//       Affectation Manuelle
//     </Button>
//   </div>

//   {/* GRID COLUMNS */}
//       <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
//         {/* COL 1: STUDENTS */}
//         <ContentLayout
//           title="Étudiants"
//           icon={<Users className="w-5 h-5 text-blue-600" />}
//           actions={
//             <div className="flex items-center gap-2">
//       {/* Status Filter */}
//       <Select value={filterStatus} onValueChange={setFilterStatus}>
//         <SelectTrigger className="h-7 w-32 text-[10px] bg-white">
//           <SelectValue placeholder="Statut" />
//         </SelectTrigger>
//         <SelectContent>
//           <SelectItem value="ALL">Tous les statuts</SelectItem>
//           <SelectItem value="AFFECTE">Affectés</SelectItem>
//           <SelectItem value="NON_AFFECTE">Non affectés</SelectItem>
//         </SelectContent>
//       </Select>

//       {/* Search Input */}
//       <div className="relative w-40">
//         <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
//         <Input
//           placeholder="Rechercher..."
//           value={searchStudent}
//           onChange={(e) => setSearchStudent(e.target.value)}
//           className="pl-7 h-7 text-[10px] bg-white"
//         />
//       </div>
//     </div>
//   }
// >
//           <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
//             {!internship_code ? (
//               <EmptyState message="Veuillez sélectionner une session pour charger les candidats." />
//             ) : loadingCandidates ? (
//               <LoadingState color="text-blue-500" />
//             ) : (
//               filteredCandidates.map((c) => (
//                 <StudentCards
//                   key={c.student.user_code}
//                   candidate={c}
//                   isSelected={selectedStudents.includes(c.student.user_code)}
//                   onSelect={handleSelectStudent}
//                 />
//               ))
//             )}
//           </div>
//         </ContentLayout>

//         {/* COL 2: TERRAINS */}
//         <ContentLayout
//           title="Terrains d'affectation"
//           icon={<Building2 className="w-5 h-5 text-indigo-600" />}
//           actions={
//             <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
//               <SelectTrigger className="h-7 w-32 text-[10px] bg-white">
//                 <SelectValue placeholder="Spécialité" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="Tous">Toutes spécialités</SelectItem>
//                 {Array.from(new Set(locations.map(l => l.location.availability || "Général"))).map(s => (
//                   <SelectItem key={s} value={s}>{s}</SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           }
//         >
//           <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
//             {!internship_code ? (
//               <EmptyState message="Veuillez sélectionner une session pour charger les terrains." />
//             ) : loadingSites ? (
//               <LoadingState color="text-indigo-500" />
//             ) : (
//               localFilteredSites.map((site) => (
//                 <PlanningInternshipAreasCard
//                   key={site.internship_location_code}
//                   data={site}
//                   internshipTitle={currentInternship?.internship.title}
//                   isSelected={selectedSiteId === site.internship_location_code}
//                   onSelect={(id) => setSelectedSiteId(id)}
//                 />
//               ))
//             )}
//           </div>
//         </ContentLayout>
//       </div>

// {isModalOpen && selectedStudentData && (
//   <DialogCreateAffectationModal
//     isOpen={isModalOpen}
//     onClose={() => setIsModalOpen(false)}
//     onSave={handleSaveAffectation}
//     internshipCode={internship_code}
//     enrollmentCode={selectedStudentData.enrollment.enrollment_code} 
//     studentName={`${selectedStudentData.student.first_name} ${selectedStudentData.student.last_name}`}
//     defaultDates={{
//       start: currentInternship?.internship.start_date || "",
//       end: currentInternship?.internship.end_date || ""
//     }}
//   />
// )}
//     </div>
//   );
// }














































