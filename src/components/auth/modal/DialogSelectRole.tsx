import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BadgeCheck, CheckCircle2 } from "lucide-react";
import type { ProfileDialogOption } from "@/hooks/useRoleSwitch";

interface DialogSelectRoleProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: ProfileDialogOption[];
  selectedValue: string;
  onSelectValue: (value: string) => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function DialogSelectRole({
  open,
  onOpenChange,
  options,
  selectedValue,
  onSelectValue,
  onConfirm,
  loading = false,
}: DialogSelectRoleProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md ">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
            Choix du profil
          </DialogTitle>
          <DialogDescription>
            Ce compte permet plusieurs espaces. Sélectionnez celui dans lequel vous souhaitez travailler.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {options.map((opt) => {
            const isSelected = selectedValue === opt.value;

            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSelectValue(opt.value)}
                className={`w-full rounded-xl border px-4 py-3.5 text-left transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/90"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{opt.label}</span>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-snug">
                      {opt.description}
                    </p>
                  </div>
                  {isSelected ? (
                    <BadgeCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" aria-hidden />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={!selectedValue || loading}
            variant={"info"}
          >
            {loading ? "Connexion..." : "Continuer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
