"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function CandidatureViewDetailSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto animate-pulse space-y-6">

        {/* PAGE HEADER */}
        <div className="h-10 w-1/3 bg-slate-200 rounded-lg" />

        {/* MAIN HEADER CARD */}
        <Card className="border-2 border-slate-200">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row gap-6">
              
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-slate-200" />

              <div className="flex-1 space-y-4">
                {/* Name */}
                <div className="h-6 w-1/3 bg-slate-200 rounded-md" />

                {/* Contact line */}
                <div className="flex gap-3">
                  <div className="h-4 w-32 bg-slate-200 rounded" />
                  <div className="h-4 w-32 bg-slate-200 rounded" />
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-20 bg-slate-200 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT COLUMN */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Tabs */}
            <div className="flex gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-8 w-32 bg-slate-200 rounded-lg" />
              ))}
            </div>

            {/* Cards inside tab */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4 space-y-3">
                    <div className="h-4 w-1/2 bg-slate-200 rounded" />
                    <div className="h-3 w-1/3 bg-slate-200 rounded" />
                    <div className="h-8 w-full bg-slate-200 rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN – ACTIONS */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="h-4 w-1/2 bg-slate-200 rounded" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-10 w-full bg-slate-200 rounded-lg" />
                ))}

                <Separator />

                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-9 w-full bg-slate-200 rounded-lg" />
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
