import {
  CheckCircle2,
  XCircle,
  FileText,
  Sparkles,
  Clock,
} from 'lucide-react';
import { application_statuses } from '@/constant';

export const applicationStatusConfig = {
  [application_statuses.SUBMITTED]: {
    label: 'Reçue',
    color: 'bg-blue-100 text-blue-800',
    icon: Clock,
  },
  [application_statuses.IN_PROGRESS]: {
    label: 'En cours',
    color: 'bg-purple-100 text-purple-800',
    icon: Sparkles,
  },
  [application_statuses.APPROVED]: {
    label: 'Approuvée',
    color: 'bg-green-100 text-green-800',
    icon: CheckCircle2,
  },
  [application_statuses.REJECTED]: {
    label: 'Refusée',
    color: 'bg-red-100 text-red-800',
    icon: XCircle,
  },
  [application_statuses.DRAFT]: {
    label: 'Brouillon',
    color: 'bg-gray-100 text-gray-800',
    icon: FileText,
  },
};

