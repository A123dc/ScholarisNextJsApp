'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon, Circle, Info } from 'lucide-react';
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type InfoCardVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'purple';

interface InfoCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: InfoCardVariant;
  main?: boolean;
  compact?: boolean;
  quote?: boolean;
  children?: React.ReactNode;
  className?: string;
  isLoading?: boolean;
}

const compactVariantStyles: Record<InfoCardVariant, string> = {
  success: "bg-green-50/50 border-l-2 border-green-400 text-slate-600 border-y-slate-100 border-r-slate-100",
  danger: "bg-red-50/50 border-l-2 border-red-400 text-slate-600 border-y-slate-100 border-r-slate-100",
  warning: "bg-yellow-50/50 border-l-2 border-yellow-400 text-slate-600 border-y-slate-100 border-r-slate-100",
  info: "bg-blue-50/50 border-l-2 border-blue-400 text-slate-600 border-y-slate-100 border-r-slate-100",
  neutral: "bg-gray-50/50 border-l-2 border-gray-400 text-slate-600 border-y-slate-100 border-r-slate-100",
  purple: "bg-purple-50/50 border-l-2 border-purple-400 text-slate-600 border-y-slate-100 border-r-slate-100",
};

const iconColors: Record<InfoCardVariant, string> = {
  success: "text-green-600",
  danger: "text-red-600",
  warning: "text-yellow-600",
  info: "text-blue-600",
  neutral: "text-gray-600",
  purple: "text-purple-600",
};

export const InfoCard: React.FC<InfoCardProps> = React.memo(({
  title,
  value,
  icon: Icon = Info,
  variant = 'info',
  compact = false,
  quote = false,
  children,
  className = '',
  isLoading = false,
}) => {

  if (isLoading) {
    return <Skeleton className={cn("w-full h-24 rounded-sm", className)} />;
  }

  // --- COMPACT MODE ---
 if (compact) {
  return (
    <div
      className={cn(
        "rounded-l-lg rounded-r-lg p-1 border w-full transition-all",
        compactVariantStyles[variant],
        className
      )}
    >
      <div className="flex items-start space-x-2">
        <div className="mt-0.5 flex-shrink-0">
          <Icon className={cn("w-3.5 h-3.5", iconColors[variant])} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium mb-0.5">
            {title}
          </p>
          <p
            className={cn(
              "mt-0.5 text-slate-600 ",
              quote && "italic"
            )}
          >
            {value}
          </p>
          {children && (
            <div className={cn("mt-0.5 font-medium", quote && "italic")}>
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
  // --- NORMAL MODE ---
 return (
  <Card
    className={cn(
      "border border-slate-200 shadow-sm rounded-sm overflow-hidden",
      "py-[2px] px-2",     
      "min-h-[28px]", 
      className
    )}
  >
    {title && (
      <CardHeader className="p-0 px-1 pb-[2px]">
        <div className="flex items-center justify-between leading-none">
          <CardTitle className="font-medium">
            {title}
          </CardTitle>
          <Icon className={cn("w-3.5 h-3.5 shrink-0", iconColors[variant])} />
        </div>
      </CardHeader>
    )}

    {/* CONTENT */}
    <CardContent className="p-0 px-1 leading-tight">
      <div className={cn(  "mt-0.5 text-slate-600", quote && "italic")}>
        {value}
      </div>

      {children && (
        <div className={cn("mt-0.5 font-medium", quote && "italic")}>
          {children}
        </div>
      )}
    </CardContent>
  </Card>
);


});

InfoCard.displayName = 'InfoCard';

export default InfoCard;

