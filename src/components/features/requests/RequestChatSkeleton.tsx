import { Skeleton } from "@/components/ui/skeleton";

export function RequestChatSkeleton() {
  return (
    <div className="flex flex-col h-full">
      {/* Zone des messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 min-h-0 max-h-[400px] sm:max-h-[500px]">
        {/* Séparateur de date */}
        <div className="flex items-center justify-center">
          <Skeleton className="h-4 w-20 rounded-full" />
        </div>

        {/* Message admin (gauche) */}
        <div className="flex gap-2 max-w-[70%] mr-auto">
          <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
          <div className="rounded-2xl rounded-tl-sm bg-muted px-3 py-2 space-y-1.5 flex-1">
            <Skeleton className="h-2.5 w-16" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-2 w-10 mt-1" />
          </div>
        </div>

        {/* Message étudiant (droite) */}
        <div className="flex gap-2 max-w-[70%] ml-auto flex-row-reverse">
          <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
          <div className="rounded-2xl rounded-tr-sm bg-primary/20 px-3 py-2 space-y-1.5 flex-1">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-3/4" />
            <div className="flex justify-end">
              <Skeleton className="h-2 w-10 mt-1" />
            </div>
          </div>
        </div>

        {/* Message admin court */}
        <div className="flex gap-2 max-w-[50%] mr-auto">
          <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
          <div className="rounded-2xl rounded-tl-sm bg-muted px-3 py-2 space-y-1.5 flex-1">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-2 w-10 mt-1" />
          </div>
        </div>
      </div>

      {/* Zone de saisie */}
      <div className="border-t bg-background p-3">
        <div className="flex items-end gap-2">
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
          <Skeleton className="h-10 flex-1 rounded-2xl" />
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
        </div>
      </div>
    </div>
  );
}
