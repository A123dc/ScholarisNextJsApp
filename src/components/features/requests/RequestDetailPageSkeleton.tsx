import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import ContentLayout from "@/layout/ContentLayout";

export function RequestDetailPageSkeleton() {
  return (
    <div>
      <div className="p-6">
        <div className="space-y-6">
          {/* Informations de la requête skeleton */}
          <ContentLayout
            title="Informations"
            description="Informations sur la requête"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-5 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-5 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-5 w-3/4" />
              </div>
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-5 w-2/3" />
              </div>
            </div>
            <div className="mt-4">
              <Skeleton className="h-3 w-36 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </ContentLayout>

          {/* Conversation skeleton */}
          <ContentLayout
            title="Conversation"
            description="Messages et échanges concernant cette requête"
          >
            <div className="space-y-4">
              {/* Messages skeleton */}
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {/* Message admin (gauche) */}
                <div className="flex justify-start items-start gap-3">
                  <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                  <div className="max-w-[75%] rounded-lg p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <Skeleton className="h-3 w-24 mb-2" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <Skeleton className="h-3.5 w-3.5 rounded" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </div>

                {/* Message étudiant (droite) */}
                <div className="flex justify-end items-start gap-3">
                  <div className="max-w-[75%] rounded-lg p-4 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                    </div>
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
                      <Skeleton className="h-3.5 w-3.5 rounded" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                </div>

                {/* Message admin (gauche) - variant plus court */}
                <div className="flex justify-start items-start gap-3">
                  <Skeleton className="w-8 h-8 rounded-full flex-shrink-0" />
                  <div className="max-w-[75%] rounded-lg p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <Skeleton className="h-3 w-20 mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <Skeleton className="h-3.5 w-3.5 rounded" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Formulaire skeleton */}
              <div className="flex items-end gap-2 bg-white dark:bg-gray-800 rounded-lg p-2 border border-gray-200 dark:border-gray-700">
                <div className="flex-1">
                  <Skeleton className="h-10 w-full rounded-md" />
                </div>
                <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
              </div>
            </div>
          </ContentLayout>
        </div>
      </div>
    </div>
  );
}

