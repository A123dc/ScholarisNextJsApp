"use client";

import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2, Save } from "lucide-react";
import { useInternshipLocations } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { InternshipCandidate, IAssignedLocation, IUpdateAffectation } from "@/types/plannificationInternshipAreasTypes";

interface DialogUpdateStudentPlacementModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    candidate: InternshipCandidate | null;
    internshipCode: string;
    isSubmitting?: boolean;
    onConfirm: (formData: IUpdateAffectation, placementCode: string) => void;
}

const DialogUpdateStudentPlacementModal: React.FC<DialogUpdateStudentPlacementModalProps> = ({
    isOpen,
    onOpenChange,
    candidate,
    internshipCode,
    isSubmitting = false,
    onConfirm,
}) => {
    const [selectedLocation, setSelectedLocation] = useState<string>("");
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);

    useEffect(() => {
        if (candidate?.assignment?.internship_location_code) {
            setSelectedLocation(candidate.assignment.internship_location_code);
        }
    }, [candidate, isOpen]);

    if (!candidate) return null;

    const studentName = `${candidate.student.first_name} ${candidate.student.last_name}`;
    const isChanged = selectedLocation !== candidate.assignment?.internship_location_code;
    const canSubmit = selectedLocation && isChanged && !isSubmitting;

    // --- Form Submission Handler ---
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const placementCode = candidate?.assignment?.internship_placement_code;

        if (placementCode && canSubmit) {
            const formData: IUpdateAffectation = {
                internship_location_code: selectedLocation
            };
            onConfirm(formData, placementCode);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden border-none shadow-2xl flex flex-col">
                <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-white z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Modifier le terrain d&apos;affectation
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Nouveau terrain pour <b>{studentName}</b>.
                    </DialogDescription>
                </DialogHeader>

                {/* --- Form Wrapper --- */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form id="update-placement-form" onSubmit={handleSubmit} className="space-y-8">
                        <fieldset disabled={isSubmitting} className="space-y-6 disabled:opacity-70 transition-opacity">
                            <div className="space-y-2">
                                <Label>Terrain de stage destination</Label>
                                <Select
                                    value={selectedLocation}
                                    onValueChange={(value) => {
                                        console.log("Selected Location Code:", value); // It should be a UUID string
                                        setSelectedLocation(value);
                                    }}
                                    disabled={loadingLocations || isSubmitting}
                                >
                                    <SelectTrigger className="w-full h-12">
                                        <SelectValue placeholder={loadingLocations ? "Chargement..." : "Choisir un lieu"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {locations.map((loc: IAssignedLocation) => {
                                            const available = (loc.default_capacity ?? 0) - (loc.current_occupancy ?? 0);
                                            const isCurrent = loc.internship_location_code === candidate.assignment?.internship_location_code;

                                            return (
                                                <SelectItem
                                                    key={loc.internship_location_code}
                                                    value={loc.internship_location_code}
                                                    disabled={available <= 0 && !isCurrent}
                                                >
                                                    <div className="flex flex-col text-left">
                                                        <span>
                                                            {loc.location?.name} {isCurrent && " (Actuel)"}
                                                        </span>
                                                    </div>
                                                </SelectItem>
                                            );
                                        })}
                                    </SelectContent>
                                </Select>
                            </div>
                        </fieldset>
                    </form>
                </div>

                <DialogFooter className="p-6 border-t border-slate-200 bg-white">
                    <div className="flex items-center space-x-3 justify-end w-full">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            form="update-placement-form" // Links to the form ID above
                            disabled={!canSubmit}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            {isSubmitting ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : (
                                <Save className="h-4 w-4 mr-2" />
                            )}
                            Mettre à jour
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DialogUpdateStudentPlacementModal;