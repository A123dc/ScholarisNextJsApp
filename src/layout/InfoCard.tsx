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


// 'use client';

// import * as React from "react";
// import { cva, type VariantProps } from "class-variance-authority";
// import { cn } from "@/lib/utils";
// import { Skeleton } from "@/components/ui/skeleton";
// import { LucideIcon } from "lucide-react";

// const quoteVariants = cva(
//   "leading-relaxed p-2 rounded-lg flex-1 transition-all border w-full",
//   {
//     variants: {
//       variant: {
//         indigo: "text-indigo-900",
//         orange: "text-orange-900",
//         yellow: "text-yellow-900",
//         rose: "text-rose-900",
//         cyan: "text-cyan-900",
//         emerald: "text-emerald-900",
//         slate: "text-slate-700",
//       },
//       // variant: {

//         indigo: "bg-indigo-50/50 border-l-2 border-indigo-400 text-slate-600",

//       //   orange: "bg-orange-50/60 border-l-2 border-orange-400 text-orange-900",

//       //   yellow: "bg-yellow-50/60 border-l-2 border-yellow-400 text-yellow-900",

//       //   rose: "bg-rose-50/60 border-l-2 border-rose-400 text-rose-900",

//       //   cyan: "bg-cyan-50/60 border-l-2 border-cyan-400 text-cyan-900",

//       //   emerald: "bg-emerald-50/50 border border-emerald-100 text-slate-600",

//       //   amber: "bg-amber-50/50 border border-amber-100 text-amber-900 text-[11px]",

//       //   slate: "bg-slate-50 border border-slate-200 text-slate-600",

     

//       // },
//     },
//     defaultVariants: {
//       variant: "indigo",
//     },
//   }
// );

// interface QuoteCardProps extends VariantProps<typeof quoteVariants> {
//   title?: string;
//   description?: React.ReactNode;
//   icon?: LucideIcon;
//   quote?: boolean;
//   isLoading?: boolean;
//   className?: string;
// }

// const InfoCard = ({
//   title,
//   description,
//   variant = "indigo",
//   icon: Icon,
//   quote = false,
//   isLoading = false,
//   className,
// }: QuoteCardProps) => {
  
//   if (isLoading) {
//     return (
//       <div className="space-y-3 w-full">
//         <div className="flex items-center gap-2">
//           <Skeleton className="h-4 w-4 rounded-full" />
//           <Skeleton className="h-4 w-24" />
//         </div>
//         <Skeleton className="h-20 w-full rounded-lg" />
//       </div>
//     );
//   }

//   return (
    // <section className={cn("flex flex-col w-full", className)}>
    //   {/* Header with Title and Icon/Dot */}
    //   {title && (
    //     <div className="flex items-center gap-2 mb-2">
    //       {Icon ? (
    //         <Icon className={cn("w-4 h-4", 
    //           variant === 'indigo' && "text-indigo-500",
    //           variant === 'orange' && "text-orange-500",
    //           variant === 'yellow' && "text-yellow-500",
    //           variant === 'rose' && "text-rose-500",
    //           variant === 'emerald' && "text-emerald-500",
    //           variant === 'slate' && "text-slate-500",
    //         )} />
    //       ) : (
    //         <div className={cn("h-1 w-1 rounded-full", 
    //             variant === 'indigo' && "bg-indigo-500",
    //             variant === 'orange' && "bg-orange-500",
    //             variant === 'yellow' && "bg-yellow-500",
    //             variant === 'rose' && "bg-rose-500",
    //             variant === 'emerald' && "bg-emerald-500",
    //             variant === 'slate' && "bg-slate-400",
    //         )} />
    //       )}
    //       <h4 className=" text-slate-600">
    //         {title}
    //       </h4>
    //     </div>
    //   )}

//       {/* Main Body */}
//       <div className={cn(
//         quoteVariants({ variant }),
//         quote ? "italic" : "not-italic"
//       )}>
//         {description && (
//           <div>
//             {description}
//           </div>
//         )}
//       </div>
//     </section>
//   );
// };

// export default InfoCard;