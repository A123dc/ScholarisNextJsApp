"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  User,
  Info,
  Loader2
} from "lucide-react";
import { Combobox, Option } from "@/components/ui/Combobox";
import { getUserList } from "@/actions/userAction";
import { IGetUser, IPaginationParams } from "@/types/staffType";
import { ILinkExistingPersonRequest } from "@/types/internshipAreaType";

interface DialogLinkExistingPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Uses the new linkExistingPrimaryPerson action
  onSave: (data: ILinkExistingPersonRequest) => Promise<boolean>;
  // Optional: pass the current code to pre-fill
  currentPersonCode?: string | null;
}

export function DialogLinkExistingPersonModal({
  isOpen,
  onClose,
  onSave,
  currentPersonCode,
}: DialogLinkExistingPersonModalProps) {
  const [users, setUsers] = useState<IGetUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ILinkExistingPersonRequest>({
    defaultValues: {
      person_code: "",
    },
  });

  // Charger la liste des utilisateurs quand le modal s'ouvre
  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        setLoadingUsers(true);
        try {
          const params: IPaginationParams = {
            limit: 1000,
            offset: 0,
          }
          const result = await getUserList(params);
          if (result.code === "success" && result.data?.body) {
            setUsers(result.data.body);
          }
        } catch (error) {
          console.error("Erreur lors du chargement des utilisateurs:", error);
        } finally {
          setLoadingUsers(false);
        }
      };
      fetchUsers();
      reset({ person_code: currentPersonCode || "" });
    }
  }, [isOpen, reset, currentPersonCode]);

  // Formater les utilisateurs pour le Combobox
  const userOptions: Option[] = useMemo(() => {
    return users.map((user) => ({
      value: user.user_code, // Utiliser user_code comme person_code
      label: `${user.first_name} ${user.last_name}${user.email ? ` (${user.email})` : ""}`,
    }));
  }, [users]);

  const onSubmit = async (data: ILinkExistingPersonRequest) => {
    const isSuccess = await onSave(data);
    if (isSuccess) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 gap-0">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Lier un Contact Principal (Superviseur)
          </DialogTitle>
          <p className="text-sm text-slate-500">
            Sélectionnez une personne ressource existante dans le système.
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="link-person-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <section className="space-y-4">
              <h3 className="text-[11px] font-bold tracking-[0.2em] text-indigo-600 uppercase flex items-center gap-2">
                <User className="w-4 h-4" /> Sélection de la Personne
              </h3>
              
              <div className="space-y-1.5">
                <Label htmlFor="person_code">Personne (Contact Principal) *</Label>
                {loadingUsers ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                    <span className="ml-2 text-sm text-slate-500">Chargement des utilisateurs...</span>
                  </div>
                ) : (
                  <Controller
                    name="person_code"
                    control={control}
                    rules={{ 
                      required: "Veuillez sélectionner une personne",
                    }}
                    render={({ field }) => (
                      <Combobox
                        options={userOptions}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder="Rechercher et sélectionner une personne..."
                        emptyMessage="Aucun utilisateur trouvé."
                        disabled={isSubmitting || loadingUsers}
                        className={errors.person_code ? "border-red-500" : ""}
                      />
                    )}
                  />
                )}
                {errors.person_code ? (
                  <p className="text-red-500 text-[10px] font-medium mt-1">{errors.person_code.message}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                    <Info className="w-3 h-3" /> Recherchez et sélectionnez une personne existante dans le système.
                  </p>
                )}
              </div>
            </section>

            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
                <p className="text-xs text-blue-700 leading-relaxed">
                    <strong>Note:</strong> Cette action remplacera le contact Principal (superviseur) actuel par la personne sélectionnée dans le système.
                </p>
            </div>
          </form>
        </div>

        <DialogFooter className="p-3 border-t bg-slate-50 gap-3">
          <Button 
            variant="ghost" 
            onClick={onClose} 
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="link-person-form" 
            disabled={isSubmitting}
            variant={"info"}
          >
            {isSubmitting ? "Liaison..." : "Lier le contact"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}