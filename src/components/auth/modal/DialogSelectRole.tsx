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
import { getRoleLabel } from "@/hooks/useRoleSwitch";

interface DialogSelectRoleProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: string[];
  selectedRole: string;
  onSelectRole: (role: string) => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function DialogSelectRole({
  open,
  onOpenChange,
  roles,
  selectedRole,
  onSelectRole,
  onConfirm,
  loading = false,
}: DialogSelectRoleProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md ">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Sélection du profil
          </DialogTitle>
          <DialogDescription>
            Ce compte possède plusieurs profils. Choisissez celui avec lequel vous voulez continuer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {roles.map((role) => {
            const isSelected = selectedRole === role;

            return (
              <button
                key={role}
                type="button"
                onClick={() => onSelectRole(role)}
                className={`w-full rounded-lg border px-4 py-3 text-left transition-all ${
                  isSelected
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {getRoleLabel(role)}
                  </span>
                  {isSelected ? (
                    <BadgeCheck className="h-4 w-4 text-blue-600" />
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
            disabled={!selectedRole || loading}
            variant={"info"}
          >
            {loading ? "Connexion..." : "Continuer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

