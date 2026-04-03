"use client";

import React from 'react';

export default function TeacherHoursCardsSkeleton() {
  return (
    <div className="space-y-1.5 animate-pulse">
      <div className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2">
          {/* Chevron Box */}
          <div className="w-6 h-6 bg-slate-200 rounded-md" />
          <div className="space-y-2">
            {/* Title */}
            <div className="h-4 w-24 bg-slate-200 rounded" />
            {/* Date */}
            <div className="h-3 w-32 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {/* Status Badge */}
          <div className="h-4 w-16 bg-slate-100 rounded-full" />
          {/* Hours */}
          <div className="h-4 w-8 bg-blue-100 rounded" />
        </div>
      </div>
    </div>
  );
}