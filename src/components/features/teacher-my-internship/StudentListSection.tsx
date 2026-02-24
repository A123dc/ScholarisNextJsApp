"use client";

import React from "react";
import { Eye, MapPin, CheckCircle2, MoreHorizontal, Mail, Phone, User, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/custom-ui/Avatar";
import Badge from "@/components/custom-ui/Badge";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { InternshipCandidate } from "@/types/plannificationInternshipAreasTypes";

interface StudentTableProps {
    candidates: InternshipCandidate[];
    isLoading: boolean;
}

export const StudentListSection: React.FC<StudentTableProps> = ({
    candidates,
    isLoading,
}) => {

    const studentFilters = [
        {
            key: "assigned", // This must match the property in your InternshipCandidate object
            values: [
                { label: "Affectés", value: "true" },
                { label: "Non affectés", value: "false" },
            ],
        },
    ];

    const columns: TableColumn<InternshipCandidate>[] = [
        {
            key: "avatar",
            label: "Avatar",
            priority: "medium",
            render: (_, row) => (
                <Avatar
                    variant="info"
                    fallback={`${row.student.first_name} ${row.student.last_name}`}
                    className="hidden md:flex"
                />
            ),
        },
        {
            key: "student.last_name",
            label: "Étudiant & Affectation",
            priority: "medium",
            render: (_, row) => {
                const locationName = row.assignment?.location?.name || row.assignment?.location_name || "Lieu non défini";

                return (
                    <div className="flex flex-col gap-1">
                        <span className="font-semibold uppercase">
                            {row.student.first_name} {row.student.last_name}
                        </span>
                        {row.assigned && (
                            <div className="flex items-center gap-1 text-sm">
                                <MapPin size={12} className="shrink-0" />
                                <span className="truncate max-w-[180px]" title={locationName}>
                                    {locationName}
                                </span>
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            key: "student.email",
            label: "Email & Contact",
            priority: "medium",
            render: (_, row) => (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                        <Mail size={12} />
                        <span>{row.student.email}</span>
                    </div>
                    {row.student.phone_number && (
                        <div className="flex items-center gap-1.5">
                            <Phone size={12} className="shrink-0" />
                            <span>{row.student.phone_number}</span>
                        </div>
                    )}
                </div>
            ),
        },
        {
            key: "assigned",
            label: "Statut",
            priority: "low",
            render: (_, row) => (
                <div>
                    {row.assigned ? (
                        <Badge
                            size="sm"
                            label="Affecté"
                            value="ACTIVE"
                            variant="success"
                        />
                    ) : (
                        <Badge
                            size="sm"
                            label="Non affecté"
                            value="PENDING"
                            variant="neutral"
                        />
                    )}
                </div>
            ),
        },
    ];
    return (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <ResponsiveTable
                columns={columns}
                data={candidates}
                isLoading={isLoading}
                filters={studentFilters}
                searchKey={["student.first_name", "student.last_name", "student.email"]}
                paginate={10}
                locale="fr"
            />
        </div>
    );
};