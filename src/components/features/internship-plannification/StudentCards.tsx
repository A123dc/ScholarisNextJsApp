import React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar } from "@/components/custom-ui/Avatar";
import Badge from "@/components/custom-ui/Badge";
import { IGetUser } from "@/types/staffType"; // Adjust path accordingly

interface StudentCardProps {
  student: {
    id: string;
    name: string;
    email: string;
    role_title: string;
    isAssigned: boolean;
  };
  isSelected: boolean;
  onSelect: (id: string) => void;
  rawUserData?: IGetUser; 
}

export const StudentCards: React.FC<StudentCardProps> = ({
  student,
  isSelected,
  onSelect,
  rawUserData,
}) => {

  return (
    <div
      className={cn(
        "group flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer shadow-sm relative",
        isSelected
          ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500/20"
          : "border-gray-100 bg-white hover:border-blue-200 hover:shadow-md",
        student.isAssigned && "opacity-70 bg-gray-50 cursor-not-allowed border-transparent shadow-none"
      )}
      onClick={() => !student.isAssigned && onSelect(student.id)}
    >
      <div className="pt-1">
        <Checkbox 
          checked={isSelected} 
          onCheckedChange={() => !student.isAssigned && onSelect(student.id)}
          disabled={student.isAssigned} 
          className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
        />
      </div>
      <Avatar 
        size="md"
        fallback={student.name}
        url={null} 
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="font-bold text-sm text-gray-900 truncate uppercase tracking-tight">
            {student.name}
          </p>
          
       {rawUserData?.status_code && (
            <Badge
                value={rawUserData.status_code}
                label={rawUserData.status_code}
                size="xs"
                className="uppercase"
            />
        )}
        </div>

        <div className="flex flex-col gap-1.5">
          {/* <div className="flex items-center gap-2">
            <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-bold uppercase">
              {student.role_title}
            </span>
          </div> */}
            <span className="text-[11px] text-muted-foreground truncate italic">
              {student.email}
            </span>
                {/* Metadata from IGetUser */}
                {/* <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium">
                    <span>ID: {student.id}</span>
                </div> */}
        </div>
      </div>

      {/* Assigned Badge */}
      {student.isAssigned && (
        <div className="absolute top-3 right-3">
          <Badge
            value="AFFECTÉ"
            label="Affecté"
            size="xs"
            className="font-black"
            />
        </div>
      )}
    </div>
  );
};