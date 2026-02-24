"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { TransformedLeaveRequest } from "../Cards/PendingLeaveCard";

type ActionType = "approve" | "reject";

interface DialogConfirmLeaveActionProps {
  open: boolean;
  onClose: () => void;
  actionType: ActionType;
  pendingAction: { type: ActionType; leave: TransformedLeaveRequest } | null;
  onConfirm: (comment?: string) => Promise<void>;
  isSubmitting: boolean;
}

interface ICommentForm {
  comment: string;
}

export function DialogConfirmLeaveAction({
  open,
  onClose,
  actionType,
  pendingAction,
  onConfirm,
  isSubmitting,
}: DialogConfirmLeaveActionProps) {
  const isApprove = actionType === "approve";

  const { handleSubmit, register, reset } = useForm<ICommentForm>({
    defaultValues: { comment: "" },
  });

  useEffect(() => {
    if (!open) {
      reset({ comment: "" });
    }
  }, [open, reset]);

  const onSubmit = async (data: ICommentForm) => {
    await onConfirm(data.comment.trim() || undefined);
  };

  const leave = pendingAction?.type === actionType ? pendingAction.leave : null;
  if (!leave) return null;

  const config = isApprove
    ? {
        title: "Confirmer l'approbation",
        description: `Êtes-vous sûr de vouloir approuver la demande de congé de ${leave.teacherName} ?`,
        icon: CheckCircle2,
        iconColor: "text-emerald-600",
        buttonLabel: "Approuver",
        buttonVariant: "success" as const,
      }
    : {
        title: "Confirmer le rejet",
        description: `Êtes-vous sûr de vouloir rejeter la demande de congé de ${leave.teacherName} ?`,
        icon: XCircle,
        iconColor: "text-red-600",
        buttonLabel: "Rejeter",
        buttonVariant: "destructive" as const,
      };

  const Icon = config.icon;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Icon className={`w-6 h-6 ${config.iconColor}`} />
            {config.title}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">{config.description}</p>
        </DialogHeader>

        <form
          id="confirm-leave-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-sm text-slate-700">
                <strong>Type:</strong> {leave.type}
              </p>
              <p className="text-sm text-slate-700">
                <strong>Période:</strong>{" "}
                {new Date(leave.startDate).toLocaleDateString("fr-FR")} -{" "}
                {new Date(leave.endDate).toLocaleDateString("fr-FR")}
              </p>
              <p className="text-sm text-slate-700">
                <strong>Durée:</strong> {leave.days} jours
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="comment">
                {isApprove ? "Commentaire" : "Motif du refus"}{" "}
                <span className="text-slate-500 font-normal">(optionnel)</span>
              </Label>
              <Textarea
                id="comment"
                rows={4}
                placeholder={
                  isApprove
                    ? "Ajoutez un commentaire (optionnel)..."
                    : "Ajoutez un motif de refus (optionnel)..."
                }
                className="resize-none"
                disabled={isSubmitting}
                {...register("comment")}
              />
            </div>
          </div>

          <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              form="confirm-leave-form"
              variant={config.buttonVariant}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Traitement...
                </>
              ) : (
                <>
                  <Icon className="w-4 h-4" />
                  {config.buttonLabel}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
