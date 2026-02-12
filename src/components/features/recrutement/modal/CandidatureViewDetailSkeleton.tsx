"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from "@/layout/PageHeader";

export default function CandidatureViewDetailSkeleton() {
  return (
    <div>
      {/* Page Header Skeleton */}
      <PageHeader 
        title="Dossier du Candidat" 
        description="Chargement..." 
        backUrl="/dashboard/admin/recrutement/" 
        backLabel="Retour"
        loading={true}
      />

      <div className="p-2 sm:p-4">
        {/* Main Header Card */}
        <Card className="bg-white mb-6 shadow-sm overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row items-start gap-6">
              {/* Avatar Skeleton */}
              <Skeleton className="w-24 h-24 rounded-full shadow-lg border-2 border-white" />

              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    {/* Name Skeleton */}
                    <Skeleton className="h-8 w-64 mb-3" />
                    
                    {/* Contact Info Skeleton */}
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-5 w-40" />
                      <Skeleton className="h-5 w-24 rounded-full" />
                    </div>
                  </div>
                  
                  {/* Badge Skeleton */}
                  <Skeleton className="h-8 w-36 rounded-2xl" />
                </div>

                {/* StatCards Grid Skeleton */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <Card key={i} className="bg-white/80 backdrop-blur-sm border border-slate-200">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 justify-between">
                          <Skeleton className="w-10 h-10 rounded-lg" />
                          <div className="min-w-0 flex-1 space-y-2">
                            <Skeleton className="h-3 w-20" />
                            <Skeleton className="h-4 w-24" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Details & Tabs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs Skeleton */}
            <div className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm">
              <div className="flex flex-nowrap space-x-1 overflow-x-auto">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-9 w-32 rounded-lg flex-shrink-0" />
                ))}
              </div>
            </div>

            {/* Tab Content Skeleton */}
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="bg-white/80 backdrop-blur-sm border border-slate-200">
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3 justify-between mb-3">
                        <Skeleton className="w-10 h-10 rounded-lg" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <Skeleton className="h-3 w-24" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Skeleton className="h-3 w-full" />
                        <div className="flex items-center justify-between">
                          <Skeleton className="h-2 w-24" />
                          <Skeleton className="h-7 w-7 rounded" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Actions Sidebar */}
          <div className="space-y-4">
            <Card className="bg-white shadow-sm">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  {/* Title Skeleton */}
                  <div className="flex items-center gap-2 mb-4">
                    <Skeleton className="w-5 h-5 rounded" />
                    <Skeleton className="h-5 w-40" />
                  </div>

                  {/* Action Buttons Skeleton */}
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-10 w-full rounded-lg" />

                  <Separator className="my-2" />

                  {/* Communication Section */}
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-9 w-full rounded-lg" />
                    <Skeleton className="h-9 w-full rounded-lg" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
