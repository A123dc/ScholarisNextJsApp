"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { programKeys } from "@/lib/react-query/programQueryKeys";
import {
  createCurriculum,
  updateCurriculum,
  createDomain,
  updateDomain,
  createSemester,
  updateSemester,
  toggleProgramStatus,
  toggleSemesterStatus,
  toggleDomainStatus,
} from "@/actions/programsAction";
import { showToast } from "@/components/ui/showToast";
import { ICreateCurriculum, ICreateDomain, ICreateSemester } from "@/types/programTypes";

function invalidateCurriculumList(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: programKeys.curriculumList() });
}

export function useCreateCurriculumMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (curriculum: ICreateCurriculum) => {
      const result = await createCurriculum(curriculum);
      if (result.code !== "success") {
        const msg =
          result.code === "500"
            ? "Il existe déjà un curriculum avec ce code"
            : (result.error ?? "Impossible de créer le curriculum");
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return curriculum;
    },
    onSuccess: (curriculum) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Curriculum créé avec succès",
        description: `${curriculum.curriculum_name} a été ajouté.`,
        position: "top-center",
      });
    },
  });
}

export function useUpdateCurriculumMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      curriculum,
      curriculumCode,
    }: {
      curriculum: ICreateCurriculum;
      curriculumCode: string;
    }) => {
      const result = await updateCurriculum(curriculum, curriculumCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le curriculum";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return curriculum;
    },
    onSuccess: (curriculum) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Curriculum mis à jour avec succès",
        description: `${curriculum.curriculum_name} a été modifié.`,
        position: "top-center",
      });
    },
  });
}

export function useCreateDomainMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (domain: ICreateDomain & { curriculum_code: string }) => {
      const result = await createDomain({
        ...domain,
        domain_code: domain.internal_code,
      });
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer le domaine";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return domain;
    },
    onSuccess: (domain) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Domaine créé avec succès",
        description: `${domain.domain_name} a été ajouté.`,
        position: "top-center",
      });
    },
  });
}

export function useUpdateDomainMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (domain: ICreateDomain & { curriculum_code: string }) => {
      const result = await updateDomain({ ...domain });
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le domaine";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return domain;
    },
    onSuccess: (domain) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Domaine mis à jour avec succès",
        description: `${domain.domain_name} a été modifié.`,
        position: "top-center",
      });
    },
  });
}

export function useCreateSemesterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sequence: ICreateSemester) => {
      const result = await createSemester(sequence);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer la séquence";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return sequence;
    },
    onSuccess: (sequence) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Séquence créée avec succès",
        description: `${sequence.sequence_name} a été ajoutée.`,
        position: "top-center",
      });
    },
  });
}

export function useUpdateSemesterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sequence,
      sequenceCode,
    }: {
      sequence: ICreateSemester;
      sequenceCode: string;
    }) => {
      const result = await updateSemester(sequence, sequenceCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour la séquence";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return sequence;
    },
    onSuccess: (sequence) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: "Séquence mise à jour avec succès",
        description: `${sequence.sequence_name} a été modifiée.`,
        position: "top-center",
      });
    },
  });
}

export function useToggleCurriculumStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      curriculumCode,
      isActive,
    }: {
      curriculumCode: string;
      isActive: boolean;
    }) => {
      const result = await toggleProgramStatus(isActive, curriculumCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut du curriculum";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { curriculumCode, isActive };
    },
    onSuccess: ({ isActive }) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: isActive ? "Curriculum activé" : "Curriculum désactivé",
        position: "top-center",
      });
    },
  });
}

export function useToggleSemesterStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sequenceCode,
      isActive,
    }: {
      sequenceCode: string;
      isActive: boolean;
    }) => {
      const result = await toggleSemesterStatus(isActive, sequenceCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut de la séquence";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { sequenceCode, isActive };
    },
    onSuccess: ({ isActive }) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: isActive ? "Séquence activée" : "Séquence désactivée",
        position: "top-center",
      });
    },
  });
}

export function useToggleDomainStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      domainCode,
      isActive,
    }: {
      domainCode: string;
      isActive: boolean;
    }) => {
      const result = await toggleDomainStatus(isActive, domainCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut du domaine";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { domainCode, isActive };
    },
    onSuccess: ({ isActive }) => {
      invalidateCurriculumList(queryClient);
      showToast({
        variant: "success-solid",
        message: isActive ? "Domaine activé" : "Domaine désactivé",
        position: "top-center",
      });
    },
  });
}
