"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  locale?: "fr" | "en";
};

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  locale = "fr",
}) => {
  const handlePageChange = (newPage: number) => {
    const page = Math.max(1, Math.min(newPage, totalPages));
    onPageChange(page);
  };

  if (totalPages <= 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="h-8 px-3 text-xs text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        aria-label={locale === "fr" ? "Page précédente" : "Previous page"}
      >
        {locale === "fr" ? "Précédent" : "Previous"}
      </Button>

      <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-gray-800 rounded-md border border-gray-300 dark:border-gray-600">
        <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
          {locale === "fr" ? "Page" : "Page"}
        </span>
        <select
          value={currentPage}
          onChange={(e) => handlePageChange(Number(e.target.value))}
          className="h-6 rounded border-0 bg-transparent px-1.5 text-xs font-semibold text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer min-w-[2.5rem]"
          aria-label={locale === "fr" ? "Sélectionner la page" : "Select page"}
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <span className="text-xs text-gray-500 dark:text-gray-500">
          {locale === "fr" ? `sur ${totalPages}` : `of ${totalPages}`}
        </span>
      </div>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="h-8 px-3 text-xs text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        aria-label={locale === "fr" ? "Page suivante" : "Next page"}
      >
        {locale === "fr" ? "Suivant" : "Next"}
      </Button>
    </div>
  );
};

export default Pagination;
