import React from "react";

const PublicRecrutementSkeletonDetail: React.FC = () => {
  return (
    <div className="lg:col-span-2 space-y-8">
      <div className="bg-white rounded-3xl shadow-xl p-8 relative animate-pulse">

        {/* Status badge skeleton (top right) */}
        <div className="absolute top-6 right-6 h-6 w-24 bg-gray-200 rounded-lg" />

        {/* Title skeleton */}
        <div className="h-8 w-1/3 bg-gray-200 rounded-md mb-8" />

        {/* Content skeleton */}
        <div className="space-y-5">

          {/* Description */}
          <div className="space-y-2">
            <div className="h-4 w-32 bg-gray-300 rounded" />
            <div className="h-4 w-full bg-gray-200 rounded" />
            <div className="h-4 w-5/6 bg-gray-200 rounded" />
            <div className="h-4 w-4/6 bg-gray-200 rounded" />
          </div>

          {/* Profil recherché */}
          <div className="space-y-2">
            <div className="h-4 w-40 bg-gray-300 rounded" />
            <div className="h-4 w-full bg-gray-200 rounded" />
            <div className="h-4 w-3/4 bg-gray-200 rounded" />
          </div>

          {/* Type de contrat */}
          <div className="flex items-center gap-3">
            <div className="h-4 w-32 bg-gray-300 rounded" />
            <div className="h-6 w-24 bg-gray-200 rounded-lg" />
          </div>

          {/* Rémunération */}
          <div className="h-4 w-48 bg-gray-200 rounded" />

          {/* Published at */}
          <div className="h-4 w-56 bg-gray-200 rounded" />

          {/* Deadline */}
          <div className="h-4 w-56 bg-gray-200 rounded" />

          {/* Documents requis */}
          <div className="space-y-2">
            <div className="h-4 w-40 bg-gray-300 rounded" />
            <div className="h-4 w-64 bg-gray-200 rounded" />
            <div className="h-4 w-52 bg-gray-200 rounded" />
            <div className="h-4 w-60 bg-gray-200 rounded" />
          </div>

        </div>
      </div>
    </div>
  );
};

export default PublicRecrutementSkeletonDetail;
