export type LeaveStatusUI = {
  label: string;
  badgeClassName: string;
  cardBgClassName: string;
  cardBorderClassName: string;
  canApproveReject: boolean;
  customBadgeVariant?: "success" | "danger" | "warning" | "info" | "neutral" | "purple" | "yellow";
};

const defaultLeaveStatusUI: LeaveStatusUI = {
  label: "Statut",
  badgeClassName: "bg-muted text-foreground border-border",
  cardBgClassName: "bg-muted/40 dark:bg-muted/20",
  cardBorderClassName: "border-border/60",
  canApproveReject: false,
  customBadgeVariant: "neutral",
};

export const LEAVE_STATUS_CONFIG: Record<string, LeaveStatusUI> = {
  SUBMITTED: {
    label: "Soumise",
    badgeClassName: "bg-amber-100 text-amber-800 border-amber-200",
    cardBgClassName: "bg-amber-50/70 dark:bg-amber-950/15",
    cardBorderClassName: "border-amber-200/70",
    canApproveReject: true,
    customBadgeVariant: "yellow",
  },
  DEPT_APPROVED: {
    label: "Approuvée département",
    badgeClassName: "bg-blue-100 text-blue-800 border-blue-200",
    cardBgClassName: "bg-blue-50/70 dark:bg-blue-950/15",
    cardBorderClassName: "border-blue-200/70",
    canApproveReject: false,
    customBadgeVariant: "info",
  },
  HR_APPROVED: {
    label: "Approuvée RH",
    badgeClassName: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cardBgClassName: "bg-emerald-50/70 dark:bg-emerald-950/15",
    cardBorderClassName: "border-emerald-200/70",
    canApproveReject: false,
    customBadgeVariant: "success",
  },
  REJECTED: {
    label: "Rejetée",
    badgeClassName: "bg-red-100 text-red-800 border-red-200",
    cardBgClassName: "bg-red-50/70 dark:bg-red-950/15",
    cardBorderClassName: "border-red-200/70",
    canApproveReject: false,
    customBadgeVariant: "danger",
  },
};

export function getLeaveStatusUI(statusCode: string): LeaveStatusUI {
  return LEAVE_STATUS_CONFIG[statusCode] ?? defaultLeaveStatusUI;
}

