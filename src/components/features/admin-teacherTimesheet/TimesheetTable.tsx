"use client";

import React, { useState } from "react";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, Edit2, Trash2, MoreHorizontal } from "lucide-react";
import { TimesheetEntry, IUpdateTimesheetEntry } from "@/types/teacherTimesheetTypes";
import Badge from "@/components/custom-ui/Badge";
import { DialogUpdateTimesheetEntryModal } from "./Modal/DialogUpdateTimesheetEntryModal";
import { updateTimesheetEntry } from "@/actions/teacherTimesheetAction";
import { toast } from "sonner";
import { showToast } from "@/components/ui/showToast";
import { Separator } from "@radix-ui/react-separator";

type TimesheetTableProps = {
    entries: TimesheetEntry[];
    refresh: () => void;
    currentStatus: string;
};

export const TimesheetTable: React.FC<TimesheetTableProps> = ({ entries, refresh, currentStatus }) => {

    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<TimesheetEntry | null>(null);
    const isEditable = currentStatus === "DRAFT" || currentStatus === "SUBMITTED";
    const handleEditClick = (entry: TimesheetEntry) => {
        setSelectedEntry(entry);
        setIsUpdateModalOpen(true);
    };

    const handleUpdate = async (data: IUpdateTimesheetEntry, entryCode: string) => {
        try {
            const result = await updateTimesheetEntry(entryCode, data);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: "Entrée mise à jour avec succès",
                    description: "Entrée mise à jour avec succès"
                });
                setIsUpdateModalOpen(false);

                refresh();
            } else {
                showToast({
                    variant: "error-solid",
                    message: "Une erreur est survenue",
                    description: "Une erreur est survenue"
                });
            }
        } catch (error) {
            console.error("Update failed", error);
            toast.error("Erreur de connexion au serveur");
        }
    };

    if (!entries || entries.length === 0) {
        return (
            <div className="text-center py-6 text-sm text-slate-500 bg-white border rounded-md">
                Aucune saisie trouvée.
            </div>
        );
    }

    return (
        <>
            <div className="rounded-md border bg-white overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead className="text-sm font-medium">Date</TableHead>
                            <TableHead className="text-sm font-medium">Activité</TableHead>
                            <TableHead className="text-sm font-medium">Type</TableHead>
                            <TableHead className="text-sm font-medium">Durée</TableHead>
                            {/* Actions header stays visible, but content changes */}
                            <TableHead className="text-sm font-medium">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {entries.map((entry) => (
                            <TableRow key={entry.entry_code} className="hover:bg-slate-50/50">
                                <TableCell>
                                    <div className="flex items-center gap-2 text-sm">
                                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                        {new Date(entry.entry_date).toLocaleDateString("fr-FR", {
                                            weekday: 'short',
                                            day: 'numeric',
                                            month: 'short'
                                        })}
                                    </div>
                                </TableCell>

                                <TableCell>
                                    <span className="text-sm font-medium">
                                        {entry.activity_title}
                                    </span>
                                </TableCell>

                                <TableCell>
                                    <Badge
                                        variant="neutral"
                                        label={entry.activity_type}
                                        size="xs"
                                    />
                                </TableCell>

                                <TableCell>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5 text-blue-500" />
                                        <span className="text-sm">{(entry.duration_minutes / 60).toFixed(1)}h</span>
                                    </div>
                                </TableCell>

                                {/* <TableCell>
                                    <span className="text-sm font-medium">
                                        {entry.notes}
                                    </span>
                                </TableCell> */}

                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-[160px]">
                                            <DropdownMenuLabel className="text-xs font-semibold uppercase text-slate-500">
                                                Actions
                                            </DropdownMenuLabel>
                                            <DropdownMenuItem
                                                onClick={() => handleEditClick(entry)}
                                                disabled={!isEditable}
                                                className={!isEditable ? "opacity-50 cursor-not-allowed" : ""}
                                            >
                                                <Edit2 className="mr-2 h-4 w-4" />
                                                Modifier
                                            </DropdownMenuItem>
                                            <Separator />
                                            <DropdownMenuItem
                                                className={`text-red-600 focus:text-red-600 ${!isEditable ? "opacity-50 cursor-not-allowed" : "focus:bg-red-50"}`}
                                                onClick={() => !isEditable ? null : console.log("Delete logic")}
                                                disabled={!isEditable}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Supprimer
                                            </DropdownMenuItem>

                                            {/* {!isEditable && (
                                                <>
                                                    <div className="h-px bg-slate-100 my-1" />
                                                    <div className="px-2 py-1.5 text-[10px] text-amber-600 font-medium leading-tight">
                                                        Modifications verrouillées (Statut: {currentStatus})
                                                    </div>
                                                </>
                                            )} */}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <DialogUpdateTimesheetEntryModal
                isOpen={isUpdateModalOpen}
                onClose={() => setIsUpdateModalOpen(false)}
                // entryData={selectedEntry}
                // This will now work because manual_duration_minutes is optional in the interface
                entryData={selectedEntry as unknown as IUpdateTimesheetEntry}
                onUpdate={handleUpdate}
            />
        </>
    );
};