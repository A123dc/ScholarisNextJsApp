import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface CustomCardsProps {
  title?: string;
  icon?: ReactNode;
  description?: string | ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  cardClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
}

const CompactContentLayout: React.FC<CustomCardsProps> = ({
  title,
  icon,
  description,
  actions,
  children,
  className,
  cardClassName,
  headerClassName,
  contentClassName,
}) => {
  return (
    <div className={cn("", className)}>
      <Card className={cn("w-full pb-1 pt-0 overflow-hidden gap-3", cardClassName)}>
        {(title || icon || description || actions) && (
          <CardHeader className={cn(
              "flex flex-col md:flex-row md:items-center justify-between space-y-0px-3 md:px-4 border-b bg-gray-50 pb-0 py-3 [.border-b]:pb-2", 
            headerClassName
          )}>
            <div className="flex items-center gap-2"> 
              {icon && <div className="text-muted-foreground scale-90">{icon}</div>} 
              
              <div className="flex flex-col leading-tight">
                {title && (
                  <h3 className="font-lg tracking-tight text-slate-800 font-semibold"> 
                    {title}
                  </h3>
                )}
                {description && (
                  <div className="font-sm text-muted-foreground leading-none">
                    {description}
                  </div>
                )}
              </div>
            </div>
            
            {actions && (
              <div className="flex items-center gap-1.5 ml-2"> 
                {actions}
              </div>
            )}
          </CardHeader>
        )}

        <CardContent className={cn("px-3 md:px-4 pb-2.5", contentClassName)}> {/* Reduced padding from md:px-6 to p-3 */}
          {children}
        </CardContent>
      </Card>
    </div>
  );
};

export default CompactContentLayout;