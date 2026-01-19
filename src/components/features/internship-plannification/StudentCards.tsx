"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes";
import { MapPin, BookOpen, Mail, Phone, CheckCircle2 } from "lucide-react";

interface StudentCardProps {
  student: {
    id: string;
    name: string;
    email: string;
    role_title: string;
    student_number: string;
    isAssigned: boolean;
    phone: string;
    location: string;
  };
  isSelected: boolean;
  onSelect: (id: string) => void;
  rawUserData?: IPlannificationStudent;
}

export const StudentCards: React.FC<StudentCardProps> = ({
  student,
  isSelected,
  onSelect,
  rawUserData,
}) => {
  const curriculum = rawUserData?.cirriculum;

  return (
    <div
      className={cn(
        "group flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden",
        isSelected
          ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20"
          : "border-gray-100 bg-white hover:border-blue-200 hover:shadow-md",
        student.isAssigned && "opacity-75 bg-gray-50/50 cursor-not-allowed border-dashed"
      )}
      onClick={() => !student.isAssigned && onSelect(student.id)}
    >

      <div className="flex items-start gap-4">
        {/* Avatar Section */}
        <div className="flex flex-col items-center gap-2">
          <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
            <AvatarImage src={rawUserData?.avatar_url || ""} />
            <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-lg">
              {student.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Info Section */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-gray-900 truncate pr-6">
            {student.name}
          </h4>

          <div className="grid grid-cols-1 gap-y-1.5 mt-2">
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-blue-600 font-semibold">
                <Phone className="w-3 h-3" />
                <span>{student.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
                <MapPin className="w-3 h-3 text-red-400" />
                <span className="truncate max-w-[150px]">{student.location}</span>
              </div>
            </div>

            <hr className="border-gray-50 my-1" />

            {/* Program Info */}
            <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span className="truncate">
                {curriculum?.program_name || student.role_title}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Email */}
      <div className="pt-2 mt-1 border-t border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1 text-[10px] text-gray-400">
          <Mail className="w-3 h-3" />
          <span className="truncate">{student.email || "Aucun email"}</span>
        </div>
      </div>
    </div>
  );
};

























// "use client";

// import React from "react";
// import { cn } from "@/lib/utils";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Badge } from "@/components/ui/badge";
// import { IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes";
// import { MapPin, BookOpen, Fingerprint, GraduationCap, Mail, Phone } from "lucide-react";

// interface StudentCardProps {
//   student: {
//     id: string;
//     name: string;
//     email: string;
//     role_title: string;
//     student_number: string;
//     isAssigned: boolean;
//     phone: string;     
//     location: string;  
//   };
//   isSelected: boolean;
//   onSelect: (id: string) => void;
//   rawUserData?: IPlannificationStudent; 
// }

// export const StudentCards: React.FC<StudentCardProps> = ({
//   student,
//   isSelected,
//   onSelect,
//   rawUserData,
// }) => {
//   const curriculum = rawUserData?.cirriculum;

//   return (
//     <div
//       className={cn(
//         "group flex flex-col gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm relative",
//         isSelected
//           ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20"
//           : "border-gray-100 bg-white hover:border-blue-200 hover:shadow-md",
//         student.isAssigned && "opacity-75 bg-gray-50/50 cursor-not-allowed border-dashed"
//       )}
//       onClick={() => !student.isAssigned && onSelect(student.id)}
//     >
//       {/* Header Section */}
//       <div className="flex items-center justify-between mb-1">
//         <div className="flex items-center gap-2">
//            <Checkbox 
//             checked={isSelected} 
//             disabled={student.isAssigned} 
//             className="h-4 w-4"
//           />
//           {/* <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
//             ID: {student.student_number}
//           </span> */}
//         </div>
//       </div>

//       <div className="flex items-start gap-4">
//         {/* Avatar Section */}
//         <div className="flex flex-col items-center gap-2">
//           <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
//             <AvatarImage src={rawUserData?.avatar_url || ""} />
//             <AvatarFallback className="bg-blue-100 text-blue-700 font-bold text-lg">
//               {student.name.substring(0, 2).toUpperCase()}
//             </AvatarFallback>
//           </Avatar>
//         </div>

//         {/* Info Section */}
//         <div className="flex-1 min-w-0">
//           <h4 className="text-sm font-bold text-gray-900 truncate">
//             {student.name}
//           </h4>
        
//           <div className="grid grid-cols-1 gap-y-1.5 mt-2">
//             <div className="flex flex-wrap gap-x-4 gap-y-1">
//                 <div className="flex items-center gap-1.5 text-[11px] text-blue-600 font-semibold">
//                   <Phone className="w-3 h-3" />
//                   <span>{student.phone}</span>
//                 </div>
//                 <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
//                   <MapPin className="w-3 h-3 text-red-400" />
//                   <span className="truncate max-w-[150px]">{student.location}</span>
//                 </div>
//             </div>

//             <hr className="border-gray-50 my-1" />

//             {/* Curriculum Info */}
//             <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
//               <GraduationCap className="w-3.5 h-3.5 text-blue-500" />
//               <span className="truncate font-medium">{curriculum?.curriculum_name || "N/A"}</span>
//             </div>

//             {/* Program Info */}
//             <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
//               <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
//               <span className="truncate">{curriculum?.program_name || student.role_title}</span>
//             </div>

//             {/* Identification Info */}
//             <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
//               <Fingerprint className="w-3.5 h-3.5" />
//               <span className="truncate uppercase">CNI: {rawUserData?.cni_number || "---"}</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Footer Email */}
//       <div className="pt-2 mt-1 border-t border-gray-100 flex items-center justify-between">
//          <div className="flex items-center gap-1 text-[10px] text-gray-400">
//             <Mail className="w-3 h-3" />
//             <span className="truncate">{student.email || "Aucun email"}</span>
//          </div>
//       </div>
//     </div>
//   );
// };