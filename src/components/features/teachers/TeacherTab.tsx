"use client";
import React, { useState } from "react";
import {
    Edit,
    Eye,
    Lock,
    MoreHorizontal,
    Trash2,
    Unlock,
} from "lucide-react";
import { CreateTeacherRequest, IUpdateTeacherPayload, Teacher } from "../../../types/teacherTypes";
import Badge from '@/components/custom-ui/Badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { formatDateToText } from "@/lib/utils";
import { DialogCreateTeacher } from "./modal/DialogCreateTeacher";
import { DialogUpdateTeacher } from "./modal/DialogUpdateTeacher";
import { createTeacher, updateTeacher } from "@/actions/teacherActions";
import { toast } from "sonner";
import { showToast } from "@/components/ui/showToast";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { useUserData } from "@/hooks/feature/users/useUserData";
import { TEACHER_CONTRAT_CODE, TEACHER_STATUT } from "@/constant";


interface ComponentProps {
    teachers: Teacher[];
    totalItems: number;
    currentPage: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onSearchChange: (keyword: string) => void;
    setIExportModalOpen: (open: boolean) => void;
    setIsImportModalOpen: (open: boolean) => void;
    setIsCreateTeacherOpen: (open: boolean) => void;
    isExportModalOpen: boolean;
    isImportModalOpen: boolean;
    isCreateTeacherOpen: boolean;
    isDataLoading: boolean;
    refresh: () => void;
}


const TeacherTab = ({
    teachers,
    totalItems,
    currentPage,
    pageSize,
    onPageChange,
    onPageSizeChange,
    onSearchChange,
    isCreateTeacherOpen,
    setIsCreateTeacherOpen,
    isDataLoading,
    refresh
}: ComponentProps) => {
    const {
        processing,
    } = useUserData();


    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

    const handleCreateTeacher = async (teacher: CreateTeacherRequest) => {
        console.log('-->teacher', teacher)
        const response = await createTeacher(teacher);
        console.log("Create teacher response:", response);
        if (response.code === 'success') {
            setIsCreateTeacherOpen(false);
            showToast({
                variant: "success-solid",
                message: 'Enseignant créé avec succès',
                description: `${teacher.first_name} ${teacher.last_name} a été ajouté.`,
                position: 'top-center',
            })
            refresh()
            return true;
        } else {
            toast("Impossible de créer l'enseignant")
            showToast({
                variant: "error-solid",
                message: "Impossible de créer l'enseignant",
                description: response.code,
                position: 'top-center',
            })
            return false;
        }
    }

    const handleUpdateTeacherSubmit = async (data: IUpdateTeacherPayload): Promise<boolean> => {
        if (!selectedTeacher?.user_code) {
            showToast({
                variant: "error-solid",
                message: "Erreur d'identification",
                description: "Impossible de mettre à jour : Code utilisateur manquant.",
                position: 'top-center'
            });
            return false;
        }

        try {

            const cleanedData = Object.fromEntries(
                Object.entries(data).filter(([value]) => {
                    // Only keep values that are NOT empty strings, NOT null, and NOT undefined
                    return value !== "" && value !== null && value !== undefined;
                })
            ) as IUpdateTeacherPayload;

            // 2. Ensure gender is preserved
            if (!cleanedData.gender && selectedTeacher.gender) {
                cleanedData.gender = selectedTeacher.gender;
            }

            const result = await updateTeacher(cleanedData, selectedTeacher.user_code);

            // const result = await updateTeacher(data, selectedTeacher.user_code);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Mise à jour réussie',
                    description: `Le profil de ${data.first_name || 'l\'enseignant'} a été mis à jour avec succès.`,
                    position: 'top-center',
                });
                refresh();
                return true;
            }
            showToast({
                variant: "error-solid",
                message: 'Échec de la mise à jour',
                description: "Échec de la mise à jour.",
                position: 'top-center'
            });
            return false;

        } catch (error) {
            console.error("Critical Error in handleUpdateTeacherSubmit:", error);
            showToast({
                variant: "error-solid",
                message: 'Erreur technique',
                description: "Une erreur inattendue est survenue lors de la communication avec le serveur.",
                position: 'top-center'
            });
            return false;
        }
    };

    const teacherColumns: TableColumn<Teacher>[] = [
        {
            key: "teacher",
            label: "Enseignant",
            render: (_, t) => (
                <div>
                    <div className="font-medium text-sm">{t.first_name} {t.last_name}</div>
                    <div className="text-xs text-muted-foreground">{t.teacher_number}</div>
                    <div className="text-xs text-muted-foreground">{t.email}</div>
                </div>
            ),
            priority: "medium"
        },
        {
            key: "specialty",
            label: "Spécialité",
            render: (_, t) => (
                <div>
                    <div className="font-medium text-sm">{t.specialty}</div>
                    <div className="text-xs text-muted-foreground">{t.qualifications}</div>
                </div>
            ),
            priority: "medium"
        },
        {
            key: "type_code",
            label: "Contrat",
            render: (_, t) => {
                const typeCode = TEACHER_CONTRAT_CODE.find(
                    (item) => item.value === t.type_code
                );
                return t.type_code ? (
                    <Badge
                        size="xs"
                        value={typeCode?.value}
                        label={typeCode?.label || t.type_code}
                        variant="info"
                    />
                ) : (
                    "-"
                );
            },
            priority: "medium"
        },
        {
            key: "hiring_date",
            label: "Date d'embauche",
            render: (_, t) => <div className="text-sm">{formatDateToText(t.hiring_date)}</div>,
            priority: "medium"
        },
        {
            key: "status_code",
            label: "Statut",
            render: (_, t) => {
                const status = TEACHER_STATUT.find(
                    (item) => item.value === t.status_code
                );
                return (
                    <Badge 
                        size="xs" 
                        value={status?.value} 
                        label={status?.label} 
                    />
                );
            },
            priority: "low"
        },
        {
            key: "actions",
            label: "Actions",
            render: (_, t) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => {/* Voir dossier */ }}>
                            <Eye className="mr-2 h-4 w-4" /> Voir dossier
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                            // FIXED: No more "as unknown as"
                            setSelectedTeacher(t);
                            setIsUpdateModalOpen(true);
                        }}>
                            <Edit className="mr-2 h-4 w-4" /> Modifier
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {t.status_code === "ACTIVE" ? (
                            <DropdownMenuItem className="text-red-600" onClick={() => {/* Suspendre */ }}>
                                <Lock className="mr-2 h-4 w-4" /> Suspendre
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem className="text-green-600" onClick={() => {/* Réactiver */ }}>
                                <Unlock className="mr-2 h-4 w-4" /> Réactiver
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => {/* Supprimer */ }}>
                            <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            priority: "high"
        },
    ];

    return (
        <>

            <ResponsiveTable
                data={teachers}
                columns={teacherColumns}
                searchKey={["first_name", "last_name", "email"]}
                isLoading={isDataLoading}
                selfPaginate={false}
                externalPagination={{
                    totalItems,
                    currentPage,
                    pageSize,
                    onPageChange,
                    onPageSizeChange,
                    onSearchChange,
                }}
            />
            {/* Create Teacher Dialog */}
            <DialogCreateTeacher
                open={isCreateTeacherOpen}
                onOpenChange={setIsCreateTeacherOpen}
                onSave={handleCreateTeacher}
            />
            {/* Fixed Update Teacher Dialog */}
            {selectedTeacher && (
                <DialogUpdateTeacher
                    open={isUpdateModalOpen}
                    onOpenChange={setIsUpdateModalOpen}
                    teacher={selectedTeacher}
                    onSave={handleUpdateTeacherSubmit}
                    loading={processing}
                />
            )}
        </>
    );
};

export default TeacherTab;
