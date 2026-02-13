import React from 'react';
import { Loader2 } from 'lucide-react';

export const CalendarSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-8">
      <div className="flex flex-col items-center justify-center space-y-4 min-h-[500px]">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
          Chargement du calendrier...
        </p>
      </div>
    </div>
  );
};

export default CalendarSkeleton;

