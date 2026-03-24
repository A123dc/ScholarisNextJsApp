/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React, { useState, useMemo } from "react";
import {
    Edit,
    Eye,
    Lock,
    MoreHorizontal,
    Trash2,
    Unlock,
} from "lucide-react";
import { CreateTeacherRequest, Teacher } from "../../../types/teacherTypes";
import Badge from '@/components/custom-ui/Badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { formatDateToText} from "@/lib/utils";
import { DialogCreateTeacher } from "./modal/DialogCreateTeacher";
import { DialogUpdateTeacher } from "./modal/DialogUpdateTeacher";
import { createTeacher } from "@/actions/teacherActions";
import { toast } from "sonner";
import { showToast } from "@/components/ui/showToast";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";
import { useUserData } from "@/hooks/feature/users/useUserData";
import { updateUser } from "@/actions/userAction";
import { IUpdateUserForm } from "@/types/staffType";


interface ComponentProps {
    teachers: Teacher[];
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
    isCreateTeacherOpen,
    setIsCreateTeacherOpen,
    isDataLoading,
    refresh
}: ComponentProps) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterStatut, setFilterStatut] = useState("all");
    const {
        fetchUserDetail,
        userDetail,
        loadingUserData,
        processing,
        handleDeleteUser,
        handleUpdateUser,
        handleDeactivateUser
    } = useUserData();


    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);


    const filteredTeachers = useMemo(() => {
        return teachers.filter((t) => {
            const matchesSearch =
                `${t.last_name} ${t.first_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatut =
                filterStatut === "all" || t.status_code === filterStatut;
            return matchesSearch && matchesStatut;
        });
    }, [teachers, searchTerm, filterStatut]);

    console.log(teachers)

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
        } else {
            toast("Impossible de créer l'enseignant")
            showToast({
                variant: "error-solid",
                message: "Impossible de créer l'enseignant",
                description: response.code,
                position: 'top-center',
            })
        }
    }
  
    const handlerUpdateUser = async (data: Teacher): Promise<boolean> => {
        console.log('Teacher', data)
        if (!selectedTeacher?.user_code) {
            showToast({
                variant: "error-solid",
                message: "Erreur",
                description: "Code utilisateur introuvable."
            });
            return false;
        }

        try {
        const result = await updateUser(data, selectedTeacher.user_code);
            console.log("SERVER ACTION RESULT:", result);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Mise à jour effectuée',
                    description: `${data.first_name} ${data.last_name} a été mis à jour.`,
                    position: 'top-center',
                });
                setIsUpdateModalOpen(false);
                refresh();
                return true;
            }
            return false;
        } catch (error) {
            console.error("handleUpdateSubmit error:", error);
            showToast({
                variant: "error-solid",
                message: 'Erreur',
                description: "Une erreur inattendue est survenue",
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
            render: (_, t) => t.type_code ? <Badge size="xs" value={t.type_code} label={t.type_code} /> : "-",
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
            render: (_, t) => <Badge size="xs" value={t.status_code} label={t.status_code} />,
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
            <ContentLayout
                title={`Personnel enseignant`}
                description="Gestion du corps professoral"
                contentClassName="px-0 md:px-0"
            >


                <ResponsiveTable
                    data={filteredTeachers}
                    columns={teacherColumns}
                    paginate={20}
                    searchKey={["first_name", "last_name", "email"]}
                    isLoading={isDataLoading}
                />
            </ContentLayout>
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
                    onSave={handlerUpdateUser}
                    loading={processing}
                />
            )}
        </>
    );
};

export default TeacherTab;
