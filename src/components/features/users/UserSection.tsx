/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import Badge from '@/components/custom-ui/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash2, Shield, UserCheck, UserX, Eye, Pencil, RefreshCcw } from "lucide-react";
import { getRoleColor, getStatusColor } from "@/lib/utils";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import Link from "next/link";
import { IGetRole, IGetUser } from "@/types/staffType";
import DialogManageUserRole from "./Modal/DialogManageUserRole";
import ContentLayout from "@/layout/ContentLayout";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { useUserData } from "@/hooks/feature/users/useUserData";
import { showToast } from "@/components/ui/showToast";
import { assignRolesToUser, removeUserRoles } from "@/actions/userAction";
import { Avatar } from "@/components/custom-ui/Avatar";
import { createTeacher } from "@/actions/teacherActions";
import type { CreateTeacherRequest } from "@/types/teacherTypes";
import { DialogCreateTeacher } from "../teachers/modal/DialogCreateTeacher";

interface MyProps {
  roles: IGetRole[];
  userData: ReturnType<typeof useUserData>;
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearchChange: (keyword: string) => void;
  refresh: () => Promise<void> | void;
}

export default function UserSection({
  roles,
  userData,
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  refresh,
}: MyProps) {
  const [roleModal, setRoleModal] = useState<{ user: IGetUser | null; open: boolean }>({
    user: null,
    open: false,
  });
  const [isUpdatingRoles, setIsUpdatingRoles] = useState(false);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [convertTeacherDialogOpen, setConvertTeacherDialogOpen] = useState(false);
  const [isConvertingTeacher, setIsConvertingTeacher] = useState(false);
  const [selectedUser, setSelectedUser] = useState("")
  const [userStatus, setUserStatus] = useState("")

  // 1. Ajouter un état pour le modal de création
  const [isCreateTeacherModalOpen, setIsCreateTeacherModalOpen] = useState(false);
  const [prefilledData, setPrefilledData] = useState<Partial<CreateTeacherRequest>>({});

  const {
    handleDeactivateUser,
    handleDeleteUser,
    processing,
    loadingUserData,
    userList,
  } = userData;
console.log("-->userList", userList);
  const handleUpdateUserRole = async (userId: string, _rolesToRemove: string[], _rolesToAdd: string[]) => {
    console.log("-->userList", userList);
    let refreshNeeded = false;

    if (_rolesToRemove.length > 0) {
      const removeResult = await removeUserRoles(userId, _rolesToRemove);
      if (removeResult.code == 'success') {
        showToast({
          variant: "success-solid",
          message: 'Action éffectuée avec succès',
          description: `${_rolesToRemove.length} rôle(s) retiré(s) avec succès`,
          position: 'top-center',
        });
        refreshNeeded = true;
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: `Une erreur est survenue lors de la suppréssion des rôles`,
          position: 'top-center',
        });
      }
    }
    if (_rolesToAdd.length > 0) {
      const addResult = await assignRolesToUser(userId, _rolesToAdd);
      if (addResult.code == 'success') {
        showToast({
          variant: "success-solid",
          message: 'Action éffectuée avec succès',
          description: `${_rolesToAdd.length} rôle(s) ajouté(s) avec succès`,
          position: 'top-center',
        });
        refreshNeeded = true;
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: `Une erreur est survenue lors de l\'assignation des rôles`,
          position: 'top-center',
        });
      }

    }
    if (refreshNeeded) {
      await refresh()
    }

    return false
  }

  const handleSaveRoles = async (userId: string, rolesToRemove: string[], rolesToAdd: string[]) => {
    try {
      setIsUpdatingRoles(true);
      await handleUpdateUserRole(userId, rolesToRemove, rolesToAdd);
      setRoleModal({ user: null, open: false });
    } catch (error) {
      console.error('Error updating user roles:', error);
    } finally {
      setIsUpdatingRoles(false);
    }
  };


  // 2. Cette fonction prépare les données mais n'ouvre que le petit dialogue de confirmation
  const handleStartConversionFlow = (user: IGetUser) => {
    setPrefilledData({
      user_code: user.user_code,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      // On peut ajouter d'autres champs si disponibles
    });
    setConvertTeacherDialogOpen(true);
  };

  const handleTransitionToForm = () => {
    setConvertTeacherDialogOpen(false); // Ferme le dialogue de confirmation
    setIsCreateTeacherModalOpen(true);  // Ouvre le grand formulaire
  };

  const handleFinalConversion = async (data: CreateTeacherRequest) => {
    try {
      const result = await createTeacher(data);
      if (result.code === "success") {
        setIsCreateTeacherModalOpen(false);
        showToast({
          variant: "success-solid",
          message: "Succès",
          description: "L'utilisateur a été promu enseignant.",
          position: "top-center",
        });
        await refresh();
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Une erreur est survenue.",
          position: "top-center",
        });
      }
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur inattendue est survenue.",
        position: "top-center",
      });
    } finally {
      setIsConvertingTeacher(false);
    }
  };

  const userColumns: TableColumn<IGetUser>[] = useMemo(() => [
    {
      key: "user",
      label: "Utilisateur",
      render: (_, user) => (
        <div className="flex items-center space-x-3 justify-start">
          <Avatar
            fallback={(user.first_name + " " + user.last_name)}
            variant={"info"}
            className="hidden sm:flex"
            size="sm"
          />
          <div>
            <Link
              href={`/dashboard/admin/users/${user.user_code}`}
            >
              <div className="font-medium">{user.first_name} {user.last_name}</div>
            </Link>
            <div className="text-sm text-muted-foreground">{user.email}</div>
          </div>
        </div>
      ),
      priority: "medium"
    },
    {
      key: "profiles",
      label: "Rôles",
      render: (_, user) =>
        user.profiles.length > 0 ? (
          <div className="flex flex-wrap justify-end md:justify-start gap-2">
            {user.profiles.map(role => (
              <Badge key={role.profile_code} size="xs" value={role.role_title} label={role.role_title} />
            ))}
          </div>
        ) : (
          <div className="text-center">-</div>
        ),
      priority: "medium"
    },
    {
      key: "status_code",
      label: "Statut",
      render: value => <Badge size="xs" value={value} label={value} />,
      priority: "low"
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, user) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link
                href={`/dashboard/admin/users/${user.user_code}`}
                className="flex items-center cursor-pointer"
              >
                <Eye className="mr-2 h-4 w-4" />
                Détail
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => {
                console.log("-->user", user)
                setSelectedUser(user.user_code)
                setUserStatus(user.status_code)
                setRoleModal({ user, open: true })
              }}
              className="flex items-center cursor-pointer"
            >
              <Shield className="mr-2 h-4 w-4" /> Gérer les rôles
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleStartConversionFlow(user)} // Appel du flux de confirmation
              className="flex items-center cursor-pointer"
            // className="flex items-center cursor-pointer"
            >
              <Shield className="mr-2 h-4 w-4" /> Convertir en enseignant
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={() => {
              setDeactivateDialogOpen(true)
              setSelectedUser(user.user_code)
              setUserStatus(user.status_code)
            }
            }>
              {user.status_code === "ACTIVE" ? (
                <><UserX className="mr-2 h-4 w-4" /> Désactiver</>
              ) : (
                <><UserCheck className="mr-2 h-4 w-4" /> Activer</>
              )}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem className="text-red-600" onClick={() => {
              setSelectedUser(user.user_code)
              setUserStatus(user.status_code)
              setDeleteDialogOpen(true)
            }}>
              <Trash2 className="mr-2 h-4 w-4" /> Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      priority: "high"
    },
  ], []);


  const handleDeactivate = async () => {
    const result = await handleDeactivateUser(selectedUser, userStatus === 'ACTIVE' ? "deactivate" : "activate");
    if (result.success) {
      setDeactivateDialogOpen(false);
      showToast({
        variant: "success-solid",
        message: 'Utilisateur désactivé',
        description: `L\'utilisateur a été ${userStatus === 'ACTIVE' ? "Désactiver" : "Activer"} avec succès.`,
        position: 'top-center',
      });
      await refresh()
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: result.error,
        position: 'top-center',
      });
    }
  };


  const handleDelete = async () => {
    console.log("-->selectedUser", selectedUser)
    const result = await handleDeleteUser(selectedUser);
    if (result.success) {
      setDeleteDialogOpen(false);
      showToast({
        variant: "success-solid",
        message: 'Utilisateur supprimé',
        description: 'L\'utilisateur a été supprimé définitivement.',
        position: 'top-center',
      });
      await refresh()
    } else {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: result.error,
        position: 'top-center',
      });
    }
  };


  // const handleConvertToTeacher = async () => {
  //   if (!selectedUser) return;
  //   setIsConvertingTeacher(true);
  //   try {
  //     const payload = {
  //       user_code: selectedUser,
  //     } as unknown as CreateTeacherRequest;

  //     const result = await createTeacher(payload);

  //     if (result.code === "success") {
  //       setConvertTeacherDialogOpen(false);
  //       showToast({
  //         variant: "success-solid",
  //         message: "Enseignant créé",
  //         description: "L'utilisateur a été converti en enseignant avec succès.",
  //         position: "top-center",
  //       });
  //       await refresh();
  //     } else {
  //       showToast({
  //         variant: "error-solid",
  //         message: "Erreur",
  //         description:
  //           result.error || "Impossible de convertir l'utilisateur en enseignant.",
  //         position: "top-center",
  //       });
  //     }
  //   } finally {
  //     setIsConvertingTeacher(false);
  //   }
  // };

  return (
    <>
      <ContentLayout
        title={`Utilisateurs (${totalItems})`}
        description="Liste de tous les utilisateurs du système"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refresh()}
            disabled={loadingUserData}
          >
            <RefreshCcw className="h-4 w-4 mr-2" />
            Rafraîchir
          </Button>
        }
      >

        <ResponsiveTable
          columns={userColumns}
          data={userList}
          searchKey={["first_name", "last_name", "email"]}
          isLoading={loadingUserData}
          selfPaginate={false}
          paginate={20}
          externalPagination={{
            totalItems,
            currentPage,
            pageSize,
            onPageChange,
            onPageSizeChange,
            onSearchChange,
          }}
        />
      </ContentLayout>


      {/* Role Management Modal */}
      <DialogManageUserRole
        open={roleModal.open}
        onOpenChange={(open) => setRoleModal(prev => ({ ...prev, open }))}
        user={roleModal.user}
        availableRoles={roles.filter(item  => item.role_code != "STAFF")}
        onSave={handleSaveRoles}
        loading={isUpdatingRoles}
      />

      <ConfirmActionDialog
        open={deactivateDialogOpen}
        onOpenChange={setDeactivateDialogOpen}
        onConfirm={handleDeactivate}
        title="Désactiver l'utilisateur"
        description="Êtes-vous sûr de vouloir désactiver cet utilisateur ? Cette action peut être annulée ultérieurement."
        confirmLabel={userStatus === 'ACTIVE' ? "Désactiver" : "Activer"}
        cancelLabel="Annuler"
        variant="warning"
        loading={processing}
        loadingText="Désactivation..."
      />

      <ConfirmActionDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Supprimer définitivement l'utilisateur"
        description="Cette action est irréversible. Toutes les données associées à cet utilisateur seront définitivement supprimées. Êtes-vous absolument sûr ?"
        confirmLabel="Supprimer définitivement"
        cancelLabel="Annuler"
        variant="danger"
        loading={processing}
        loadingText="Suppression..."
      />

      <ConfirmActionDialog
        open={convertTeacherDialogOpen}
        onOpenChange={setConvertTeacherDialogOpen}
        onConfirm={handleTransitionToForm}
        title="Convertir en enseignant"
        description="Êtes-vous sûr de vouloir convertir cet utilisateur en enseignant ?"
        confirmLabel="Oui, convertir"
        cancelLabel="Annuler"
        variant="warning"
        loading={isConvertingTeacher}
        loadingText="Conversion..."
      />

      <DialogCreateTeacher
        open={isCreateTeacherModalOpen}
        onOpenChange={setIsCreateTeacherModalOpen}
        initialData={prefilledData}
        onSave={handleFinalConversion}
      />
    </>
  );
}