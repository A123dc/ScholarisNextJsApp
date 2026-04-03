"use client";

import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    FileText,
    Users,
    BarChart3,
    ChevronRight
} from "lucide-react";

interface ExportOption {
    id: "LIST" | "DEMO_CURRICULUM" | "DEMO_ACADEMIC";
    title: string;
    description: string;
    icon: React.ReactNode;
}

interface DialogStudentExportSelectorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (type: "LIST" | "DEMO_CURRICULUM" | "DEMO_ACADEMIC") => void;
}

export default function DialogStudentExportSelectorModal({
    isOpen,
    onClose,
    onSelect,
}: DialogStudentExportSelectorModalProps) {
    const options: ExportOption[] = [
        {
            id: "LIST",
            title: "Liste des étudiants par formation",
            description: "Générer un PDF simple de la liste des inscrits par curriculum.",
            icon: <FileText className="h-6 w-6 text-blue-600" />,
        },
        {
            id: "DEMO_CURRICULUM",
            title: "Rapport démographique par formation",
            description: "Statistiques détaillées (genre, âge) pour une formation spécifique.",
            icon: <Users className="h-6 w-6 text-indigo-600" />,
        },
        {
            id: "DEMO_ACADEMIC",
            title: "Rapport démographique annuel",
            description: "Vue d'ensemble de la démographie pour toute l'année académique.",
            icon: <BarChart3 className="h-6 w-6 text-purple-600" />,
        },
    ];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900">Options d&apos;exportation</DialogTitle>
                    <DialogDescription className="text-sm text-slate-500 mt-1">
                        Choisissez le type de document que vous souhaitez générer.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                        {options.map((option) => (
                            <button
                                key={option.id}
                                onClick={() => {
                                    onSelect(option.id);
                                    onClose();
                                }}
                                className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-slate-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                                        {option.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-medium">{option.title}</h4>
                                        <p className="text-sm text-slate-600 line-clamp-1">{option.description}</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-5 w-5 text-slate-400 group-hover:text-blue-600" />
                            </button>
                        ))}
                    </div>

                    <DialogFooter className="border-t border-slate-200 bottom-0 bg-slate-50 -mx-6 -mb-6 p-6">
                        <div className="flex items-center space-x-3">
                            <Button variant="outline" onClick={onClose}>
                                Annuler
                            </Button>
                        </div>
                    </DialogFooter>
                    </div>
            </DialogContent>
        </Dialog>
    );
}