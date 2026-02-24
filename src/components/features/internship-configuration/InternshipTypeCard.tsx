"use client";

import React, { useState, useEffect, useCallback } from "react";
import { BookOpen, Plus, Edit, Trash2, MoreHorizontal } from "lucide-react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import ContentLayout from "@/layout/ContentLayout";
import { showToast } from "@/components/ui/showToast";
import {
  getInternshipTypeList,
  createInternshipType,
  updateInternshipType,
  deleteInternshipType,
} from "@/actions/internshipAction";
import type {
  IGetInternshipType,
  ICreateInternshipType,
} from "@/types/internshipAreaType";

interface InternshipTypeCardProps {
  onTypesLoad?: (list: IGetInternshipType[]) => void;
}

export function InternshipTypeCard({ onTypesLoad }: InternshipTypeCardProps) {
  const [types, setTypes] = useState<IGetInternshipType[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editType, setEditType] = useState<IGetInternshipType | null>(null);
  const [deleteType, setDeleteType] = useState<IGetInternshipType | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [createForm, setCreateForm] = useState<ICreateInternshipType>({
    internship_type_code: "",
    title: "",
  });
  const [editTitle, setEditTitle] = useState("");

  const fetchTypes = useCallback(async () => {
    setLoading(true);
    const result = await getInternshipTypeList();
    console.log("--> fetchTypes.result", result);
    setLoading(false);
    if (result.code === "success" && result.data.body != null) {
      const list = Array.isArray(result.data.body)
        ? result.data.body
        : (result.data.body as { data?: IGetInternshipType[] })?.data ?? [];
      setTypes(list);
      onTypesLoad?.(list);
    } else if (result.code !== "success") {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de charger les types de stage",
        position: "top-center",
      });
    }
  }, [onTypesLoad]);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  const handleCreate = async () => {
    if (!createForm.internship_type_code?.trim() || !createForm.title?.trim()) {
      showToast({
        variant: "error-solid",
        message: "Champs requis",
        description: "Code et intitulé sont obligatoires",
        position: "top-center",
      });
      return;
    }
    const result = await createInternshipType(createForm);
    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Type créé",
        description: `${createForm.title} a été créé avec succès`,
        position: "top-center",
      });
      setCreateOpen(false);
      setCreateForm({ internship_type_code: "", title: "" });
      fetchTypes();
    } else {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de créer le type",
        position: "top-center",
      });
    }
  };

  const handleUpdate = async () => {
    if (!editType || !editTitle.trim()) return;
    const result = await updateInternshipType(editTitle, editType.internship_type_code);
    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Type modifié",
        description: `${editTitle} a été mis à jour avec succès`,
        position: "top-center",
      });
      setEditType(null);
      setEditTitle("");
      fetchTypes();
    } else {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de modifier le type",
        position: "top-center",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteType) return;
    const result = await deleteInternshipType(deleteType.internship_type_code);
    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: "Type supprimé",
        description: `${deleteType.title} a été supprimé`,
        position: "top-center",
      });
      setDeleteOpen(false);
      setDeleteType(null);
      fetchTypes();
    } else {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de supprimer le type",
        position: "top-center",
      });
    }
  };

  const columns: TableColumn<IGetInternshipType>[] = [
    {
      key: "internship_type_code",
      label: "Code",
      priority: "high",
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-4 h-4 text-white" />
          </div>
          <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
            {value}
          </span>
        </div>
      ),
    },
    {
      key: "title",
      label: "Intitulé",
      priority: "high",
      render: (value) => (
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {value}
        </span>
      ),
    },
    {
      key: "is_active",
      label: "Statut",
      priority: "medium",
      render: (value) => (
        <Badge
          variant={value === 1 ? "default" : "secondary"}
          className={
            value === 1
              ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300"
              : ""
          }
        >
          {value === 1 ? "Actif" : "Inactif"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  setEditType(row);
                  setEditTitle(row.title);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setDeleteType(row);
                  setDeleteOpen(true);
                }}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <>
      <ContentLayout
        title="Types de Stages Configurés"
        description={
          <span>
            {types.length} type(s) de stage disponible(s) pour l&apos;affectation
          </span>
        }
        actions={
          <Button onClick={() => setCreateOpen(true)} variant="info">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau type
          </Button>
        }
        contentClassName="px-0 md:px-0"
      >
        <div className="p-2 md:p-4">
          <ResponsiveTable
            columns={columns}
            data={types}
            searchKey={["type_code", "title"]}
            paginate={10}
            locale="fr"
            keyField="type_code"
            isLoading={loading}
          />
        </div>
      </ContentLayout>

      {/* Modal Création */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-600" />
              Nouveau type de stage
            </DialogTitle>
            <DialogDescription>
              Saisissez le code et l&apos;intitulé du type de stage
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type_code">Code *</Label>
              <Input
                id="type_code"
                placeholder="Ex: STAGE_CLINIQUE"
                value={createForm.internship_type_code}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, type_code: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Intitulé *</Label>
              <Input
                id="title"
                placeholder="Ex: Stage de Cardiologie Clinique"
                value={createForm.title}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Modification */}
      <Dialog
        open={!!editType}
        onOpenChange={(open) => {
          if (!open) {
            setEditType(null);
            setEditTitle("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-blue-600" />
              Modifier le type de stage
            </DialogTitle>
            <DialogDescription>
              Modifiez l&apos;intitulé (le code ne peut pas être changé)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Code</Label>
              <Input
                value={editType?.internship_type_code ?? ""}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit_title">Intitulé *</Label>
              <Input
                id="edit_title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Intitulé du type"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditType(null);
                setEditTitle("");
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleUpdate}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Suppression */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              Supprimer le type de stage
            </DialogTitle>
          </DialogHeader>
          <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
            <AlertDescription className="text-red-800 dark:text-red-200">
              <p className="font-semibold mb-2">Action irréversible</p>
              Le type <span className="font-bold">{deleteType?.title}</span>{" "}
              sera définitivement supprimé. Cette action ne peut pas être
              annulée.
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
