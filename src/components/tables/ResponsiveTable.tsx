/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { Search, ListCollapse, Inbox, Eraser, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Combobox } from "../ui/Combobox";
import { Label } from "../ui/label";

export interface TableColumn<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  priority?: 'high' | 'medium' | 'low';
}

interface ShowMoreOption {
  label?: string;
  url: string;
}

interface FilterOption {
  key: string;
  label?: string;
  values: { label: string; value: string }[];
}

interface ExternalPaginationConfig {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearchChange?: (term: string) => void;
  onFilterChange?: (filters: Record<string, string>) => void;
}

interface DataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  searchKey?: string | string[];
  paginate?: number;
  showMore?: ShowMoreOption;
  onRowClick?: (row: T) => void;
  locale?: "fr" | "en";
  isLoading?: boolean;
  filters?: FilterOption[];
  keyField?: string;
  selfPaginate?: boolean;
  externalPagination?: ExternalPaginationConfig;
  getRowClassName?: (row: T) => string;
  expandedRowRender?: (row: T) => React.ReactNode;
}

const SkeletonRow = React.memo(({ columnsCount }: { columnsCount: number }) => (
  <tr>
    {Array.from({ length: columnsCount }).map((_, index) => (
      <td key={uuidv4()} className="px-6 py-4">
        <div className="h-4 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-400 dark:to-gray-300 rounded animate-pulse"></div>
      </td>
    ))}
  </tr>
));
SkeletonRow.displayName = 'SkeletonRow';

const SkeletonCard = React.memo(() => (
  <div className="bg-white dark:bg-gray-800 rounded-xl p-2 md:p-6 shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
    <div className="space-y-4">
      <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-3/4"></div>
      <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-1/2"></div>
      <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded w-2/3"></div>
    </div>
  </div>
));
SkeletonCard.displayName = 'SkeletonCard';

const EmptyState = React.memo(({ locale }: { locale: "fr" | "en" }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4">
    <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
      <Inbox className="w-10 h-10 text-blue-400 dark:text-blue-500" />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
      {locale === "fr" ? "Aucune donnée disponible" : "No data available"}
    </h3>
    <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
      {locale === "fr"
        ? "Il n'y a actuellement aucune donnée à afficher dans ce tableau."
        : "There is currently no data to display in this table."}
    </p>
  </div>
));
EmptyState.displayName = 'EmptyState';

const getValueByKey = (obj: any, key: string) => {
  if (!obj) return "";
  const parts = key.split(".");
  let value: any = obj;
  for (const part of parts) {
    if (value == null) return "";
    value = value[part];
  }
  if (value == null) return "";
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v !== "object")) return value.join(", ");
    return value.map((v) => (typeof v === "object" ? Object.values(v).join(" ") : String(v))).join(" | ");
  }
  if (typeof value === "object") {
    return Object.values(value).join(" ");
  }
  return String(value);
};

export const ResponsiveTable = <T extends Record<string, any>>({
  columns,
  data,
  searchKey,
  paginate,
  showMore,
  onRowClick,
  locale = "fr",
  isLoading = false,
  filters = [],
  keyField = "id",
  selfPaginate = true,
  externalPagination,
  getRowClassName,
  expandedRowRender,
}: DataTableProps<T>) => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchInputDisplay, setSearchInputDisplay] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const defaultPageSize = paginate ?? 20;
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  const getRowKey = (row: T): string => String((row as any)[keyField] ?? '');

  const toggleExpand = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const effectiveColumnCount = columns.length + (expandedRowRender ? 1 : 0);

  const highPriorityColumns = columns.filter((col) => col.priority === 'high');
  const mediumPriorityColumns = columns.filter((col) => col.priority === 'medium');
  const lowPriorityColumns = columns.filter((col) => col.priority === 'low');

  const localFilteredData = selfPaginate ? data.filter((row) => {
    let matchesSearch = true;
    if (searchTerm) {
      const keys = searchKey
        ? (Array.isArray(searchKey) ? searchKey : [searchKey])
        : columns.map((c) => c.key);
      const term = searchTerm.toString().toLowerCase();
      matchesSearch = keys.some((k) => {
        const str = getValueByKey(row, k).toLowerCase();
        return str.includes(term);
      });
    }

    if (!matchesSearch) return false;

    for (const f of filters) {
      const sel = selectedFilters[f.key];
      if (sel && sel !== "") {
        const valStr = String(getValueByKey(row, f.key)).toLowerCase();
        if (sel === "true" || sel === "false") {
          if (valStr !== sel) return false;
        } else {
          if (!valStr.includes(String(sel).toLowerCase())) return false;
        }
      }
    }

    return true;
  }) : data;

  useEffect(() => {
    if (selfPaginate) {
      setPage(1);
    }
  }, [searchTerm, selectedFilters, selfPaginate]);

  // Valeurs résolues selon le mode de pagination
  const resolvedPage = selfPaginate ? page : (externalPagination?.currentPage ?? 1);
  const resolvedPageSize = selfPaginate ? pageSize : (externalPagination?.pageSize ?? defaultPageSize);
  // En mode externe, on utilise totalItems s'il est > 0, sinon data.length comme fallback
  const resolvedTotal = selfPaginate
    ? localFilteredData.length
    : ((externalPagination?.totalItems != null && externalPagination.totalItems > 0)
      ? externalPagination.totalItems
      : data.length);
  const resolvedPaginatedData = selfPaginate
    ? localFilteredData.slice((resolvedPage - 1) * resolvedPageSize, resolvedPage * resolvedPageSize)
    : data;
  const resolvedTotalPages = Math.max(1, Math.ceil(resolvedTotal / resolvedPageSize));
  const resolvedStartIndex = (resolvedPage - 1) * resolvedPageSize;
  const resolvedEndIndex = resolvedStartIndex + resolvedPageSize;

  // L'état selectedFilters est utilisé dans les deux modes pour l'affichage
  const resolvedSelectedFilters = selectedFilters;

  const handlePageChange = (newPage: number) => {
    if (selfPaginate) {
      setIsTransitioning(true);
      setTimeout(() => {
        setPage(newPage);
        setTimeout(() => setIsTransitioning(false), 50);
      }, 200);
    } else {
      externalPagination?.onPageChange(newPage);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    if (selfPaginate) {
      setPageSize(newSize);
      setPage(1);
    } else {
      externalPagination?.onPageSizeChange(newSize);
    }
  };

  // Debounce de la recherche en mode externe (400ms après la dernière frappe)
  useEffect(() => {
    if (selfPaginate) return;
    const timer = setTimeout(() => {
      externalPagination?.onSearchChange?.(searchInputDisplay);
    }, 600);
    return () => clearTimeout(timer);
  }, [externalPagination, searchInputDisplay, selfPaginate]);

  const handleSearchChange = (term: string) => {
    setSearchInputDisplay(term);
    if (selfPaginate) {
      setSearchTerm(term);
    }
    // Mode externe : géré par le useEffect debounce ci-dessus
  };

  const handleFilterChange = (key: string, value: string) => {
    const updated = { ...selectedFilters, [key]: value };
    setSelectedFilters(updated);
    if (!selfPaginate) {
      externalPagination?.onFilterChange?.(updated);
    }
  };

  const handleFiltersReset = () => {
    setSelectedFilters({});
    if (!selfPaginate) {
      externalPagination?.onFilterChange?.({});
    }
    setShowFilters(false);
  };

  const skeletonCount = 10;

  const anyFilterActive = Object.values(resolvedSelectedFilters).some((v) => v && v !== "");

  return (
    <div className="w-full space-y-4">
      {/* Barre recherche + filtres compacte - Mobile uniquement */}
      <div className="md:hidden bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
        <div className="space-y-3">
          {/* Barre de recherche */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none z-10" />
            <Input
              placeholder={locale === "fr" ? "Rechercher..." : "Search..."}
              value={searchInputDisplay}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 pr-4 h-10 w-full text-sm font-normal"
              disabled={isLoading}
            />
          </div>

          {/* Toggle filtres */}
          {filters.length > 0 && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="w-full h-9"
                onClick={() => setShowFilters(!showFilters)}
              >
                <ChevronDown className={`w-4 h-4 mr-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                {locale === "fr" ? "Filtres" : "Filters"}
                {anyFilterActive && (
                  <span className="ml-2 px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
                    {Object.values(resolvedSelectedFilters).filter(v => v && v !== "").length}
                  </span>
                )}
              </Button>

              {showFilters && (
                <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                  {filters.map((filter) => (
                    <div key={filter.key} className="space-y-1">
                      <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        {filter.label ?? filter.key}
                      </Label>
                      <Combobox
                        value={resolvedSelectedFilters[filter.key] || ""}
                        className="h-9 text-sm font-normal"
                        onChange={(value) => handleFilterChange(filter.key, value)}
                        options={[
                          { value: "", label: locale === "fr" ? "Tous" : "All" },
                          ...filter.values
                        ]}
                        placeholder={
                          locale === "fr"
                            ? `Filtrer par ${filter.label ?? filter.key}`
                            : `Filter by ${filter.label ?? filter.key}`
                        }
                      />
                    </div>
                  ))}
                  {anyFilterActive && (
                    <Button
                      size="sm"
                      variant="outline-info"
                      className="w-full h-9"
                      onClick={handleFiltersReset}
                    >
                      <Eraser className="w-4 h-4 mr-2" />
                      {locale === "fr" ? "Réinitialiser" : "Reset"}
                    </Button>
                  )}
                </div>
              )}
            </>
          )}

          {/* Compteur résultats */}
          {(searchInputDisplay || anyFilterActive) && (
            <div className="text-xs text-gray-600 dark:text-gray-400">
              <span className="font-medium text-gray-900 dark:text-gray-100">{resolvedTotal}</span> {locale === "fr" ? "résultat" : "result"}{resolvedTotal !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      </div>

      {/* Vue Mobile - Cartes */}
      <div className={`md:hidden space-y-3 transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
        {isLoading ? (
          Array.from({ length: skeletonCount }).map((_, index) => (
            <SkeletonCard key={uuidv4()} />
          ))
        ) : resolvedPaginatedData.length === 0 && data.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <EmptyState locale={locale} />
          </div>
        ) : resolvedPaginatedData.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-2xl flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {locale === "fr" ? "Aucun résultat trouvé" : "No results found"}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {locale === "fr" ? "Essayez de modifier votre recherche" : "Try adjusting your search"}
              </p>
            </div>
          </div>
        ) : (
          resolvedPaginatedData.map((row) => {
            const rKey = getRowKey(row) || uuidv4();
            const isExpanded = expandedKeys.has(rKey);
            return (
              <div
                key={rKey}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "bg-white dark:bg-gray-800 rounded-xl px-5 py-3 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-800 cursor-pointer transition-all duration-300 transform hover:-translate-y-1",
                  getRowClassName?.(row),
                )}
              >
                <div className="space-y-3">
                  {highPriorityColumns.map((col) => (
                    <div key={uuidv4()} className="flex justify-between items-start gap-3">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 min-w-fit">
                        {col.label}:
                      </span>
                      <span className="text-sm text-right text-gray-900 dark:text-gray-100 font-medium">
                        {col.render ? col.render(getValueByKey(row, col.key), row) : getValueByKey(row, col.key)}
                      </span>
                    </div>
                  ))}
                </div>
                {mediumPriorityColumns.length > 0 && (
                  <div className="border-t border-gray-100 dark:border-gray-700 mb-3 mt-2"></div>
                )}
                <div className="space-y-2">
                  {mediumPriorityColumns.map((col) => (
                    <div key={uuidv4()} className="flex justify-between items-start gap-3">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400 min-w-fit">
                        {col.label}:
                      </span>
                      <span className="text-sm text-right text-gray-800 dark:text-gray-200">
                        {col.render ? col.render(getValueByKey(row, col.key), row) : getValueByKey(row, col.key)}
                      </span>
                    </div>
                  ))}
                </div>
                {lowPriorityColumns.length > 0 && (
                  <>
                    <div className="border-t border-gray-100 dark:border-gray-700 my-3"></div>
                    <div className="space-y-2">
                      {lowPriorityColumns.map((col) => (
                        <div key={uuidv4()} className="flex justify-between items-start gap-3">
                          <span className="text-xs text-gray-500 dark:text-gray-400 min-w-fit">
                            {col.label}:
                          </span>
                          <span className="text-xs text-right text-gray-700 dark:text-gray-300">
                            {col.render ? col.render(getValueByKey(row, col.key), row) : getValueByKey(row, col.key)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {expandedRowRender && (
                  <>
                    <div className="border-t border-gray-100 dark:border-gray-700 mt-3 pt-2">
                      <button
                        className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
                        onClick={(e) => { e.stopPropagation(); toggleExpand(rKey, e); }}
                      >
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", isExpanded && "rotate-180")} />
                        {isExpanded ? (locale === "fr" ? "Masquer le détail" : "Hide details") : (locale === "fr" ? "Voir le détail" : "Show details")}
                      </button>
                    </div>
                    {isExpanded && (
                      <div className="mt-2 pt-2">
                        {expandedRowRender(row)}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Vue Desktop - Tableau avec recherche intégrée */}
      <div className="mb-0 hidden md:block bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-x-auto max-w-full">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead>
            {/* Ligne de recherche et filtres */}
            <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-200 dark:border-gray-700">
              <th colSpan={effectiveColumnCount} className="px-6 py-3">
                <div className="flex items-end gap-3">
                  {/* Barre de recherche compacte */}
                  <div className="relative flex-1 max-w-md flex flex-col gap-1">
                    <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                      {locale === "fr" ? "Recherche" : "Search"}
                    </Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none z-10" />
                      <Input
                        placeholder={locale === "fr" ? "Rechercher..." : "Search..."}
                        value={searchInputDisplay}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-10 pr-4 h-9 w-full text-sm font-normal bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600"
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Filtres en ligne */}
                  {filters.length > 0 && (
                    <div className="flex items-end gap-3 flex-1">
                      {filters.map((filter) => (
                        <div key={filter.key} className="flex flex-col gap-1">
                          <Label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                            {filter.label ?? filter.key}
                          </Label>
                          <Combobox
                            value={resolvedSelectedFilters[filter.key] || ""}
                            className={cn(
                              "h-9 text-sm font-normal",
                              filter.key === "cirriculum.curriculum_code" || filter.key === "curriculum.curriculum_code"
                                ? "w-[450px] min-w-[400px]"
                                : "w-48 min-w-[140px]"
                            )}
                            onChange={(value) => handleFilterChange(filter.key, value)}
                            options={[
                              { value: "", label: locale === "fr" ? "Tous" : "All" },
                              ...filter.values
                            ]}
                            placeholder={filter.label ?? filter.key}
                          />
                        </div>
                      ))}

                      {anyFilterActive && (
                        <Button
                          size="sm"
                          variant="neutral"
                          className="h-9 px-3 "
                          onClick={handleFiltersReset}
                        >
                          <Eraser className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Compteur de résultats */}
                  {(searchInputDisplay || anyFilterActive) && (
                    <div className="text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      <span className="font-semibold text-gray-900 dark:text-gray-100">{resolvedTotal}</span> {locale === "fr" ? "résultat" : "result"}{resolvedTotal !== 1 ? "s" : ""}
                    </div>
                  )}
                </div>
              </th>
            </tr>

            {/* Ligne d'en-têtes de colonnes */}
            <tr className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
              {expandedRowRender && <th className="w-8 px-3 py-3" />}
              {columns.map((col) => (
                <th
                  key={uuidv4()}
                  className="px-6 py-3 text-left font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wide text-xs"
                >
                  {isLoading ? (
                    <div className="h-4 bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-500 rounded w-24 animate-pulse"></div>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className={`divide-y divide-gray-100 dark:divide-gray-700 transition-opacity duration-200 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            {isLoading ? (
              Array.from({ length: skeletonCount }).map((_, index) => (
                <SkeletonRow key={uuidv4()} columnsCount={columns.length} />
              ))
            ) : resolvedPaginatedData.length === 0 && data.length === 0 ? (
              <tr>
                <td colSpan={effectiveColumnCount} className="p-0">
                  <EmptyState locale={locale} />
                </td>
              </tr>
            ) : resolvedPaginatedData.length === 0 ? (
              <tr>
                <td colSpan={effectiveColumnCount} className="text-center py-12">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-2xl flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                      {locale === "fr" ? "Aucun résultat trouvé" : "No results found"}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {locale === "fr" ? "Essayez de modifier votre recherche" : "Try adjusting your search"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              resolvedPaginatedData.map((row) => {
                const rKey = getRowKey(row) || uuidv4();
                const isExpanded = expandedKeys.has(rKey);
                return (
                  <React.Fragment key={rKey}>
                    <tr
                      className={cn(
                        "hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-900/10 dark:hover:to-indigo-900/10 cursor-pointer transition-all duration-200",
                        isExpanded && "bg-blue-50/40 dark:bg-blue-900/10",
                        getRowClassName?.(row),
                      )}
                      onClick={(e) => {
                        if (expandedRowRender) toggleExpand(rKey, e);
                        onRowClick?.(row);
                      }}
                    >
                      {expandedRowRender && (
                        <td className="w-8 px-3 py-2 text-gray-400">
                          <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", isExpanded && "rotate-180")} />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td
                          key={uuidv4()}
                          className="px-6 py-2 text-gray-800 dark:text-gray-200"
                        >
                          {col.render ? col.render(getValueByKey(row, col.key), row) : getValueByKey(row, col.key)}
                        </td>
                      ))}
                    </tr>
                    {expandedRowRender && isExpanded && (
                      <tr className="bg-blue-50/30 dark:bg-blue-900/5">
                        <td colSpan={effectiveColumnCount} className="px-8 py-3 border-b border-blue-100 dark:border-blue-900/30">
                          {expandedRowRender(row)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>

        {/* Pagination - Intégrée au tableau */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-row items-center gap-4 px-6 py-3">
            {/* Sélecteur de taille de page - À gauche */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                {locale === "fr" ? "Par page" : "Per page"}
              </span>
              <select
                value={resolvedPageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="h-8 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2.5 text-xs font-normal text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            {/* Informations sur les résultats - Au centre */}
            <div className="flex items-center justify-center flex-1 text-xs text-gray-600 dark:text-gray-400">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {/* {locale === "fr"
                  ? `Affichage de ${resolvedStartIndex + 1} à ${Math.min(resolvedEndIndex, resolvedTotal)} sur ${resolvedTotal}`
                  : `Showing ${resolvedStartIndex + 1} to ${Math.min(resolvedEndIndex, resolvedTotal)} of ${resolvedTotal}`
                } */}
                {resolvedTotal === 0
                  ? (locale === "fr"
                    ? "Aucun résultat"
                    : "No results")
                  : (locale === "fr"
                    ? `Affichage de ${resolvedStartIndex + 1} à ${Math.min(resolvedEndIndex, resolvedTotal)} sur ${resolvedTotal}`
                    : `Showing ${resolvedStartIndex + 1} to ${Math.min(resolvedEndIndex, resolvedTotal)} of ${resolvedTotal}`
                  )
                }
              </span>
            </div>

            {/* Contrôles de pagination - À droite */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handlePageChange(Math.max(resolvedPage - 1, 1))}
                disabled={resolvedPage === 1 || isTransitioning}
                className="h-8 px-3 text-xs text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {locale === "fr" ? "Précédent" : "Previous"}
              </Button>

              {/* Sélecteur de page */}
              <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white dark:bg-gray-800 rounded-md border border-gray-300 dark:border-gray-600">
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                  {locale === "fr" ? "Page" : "Page"}
                </span>
                <select
                  value={resolvedPage}
                  onChange={(e) => handlePageChange(Number(e.target.value))}
                  className="h-6 rounded border-0 bg-transparent px-1.5 text-xs font-normal text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  {Array.from({ length: resolvedTotalPages }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-gray-500 dark:text-gray-500">
                  {locale === "fr" ? `sur ${resolvedTotalPages}` : `of ${resolvedTotalPages}`}
                </span>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => handlePageChange(Math.min(resolvedPage + 1, resolvedTotalPages))}
                disabled={resolvedPage === resolvedTotalPages || isTransitioning}
                className="h-8 px-3 text-xs text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {locale === "fr" ? "Suivant" : "Next"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination Mobile */}
      <div className="md:hidden bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-3">
        {/* Ligne principale : Précédent | Page X/Y | Suivant */}
        <div className="flex items-center justify-between gap-2 min-h-11">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePageChange(Math.max(resolvedPage - 1, 1))}
            disabled={resolvedPage === 1 || isTransitioning}
            className="min-w-11 h-11 shrink-0 rounded-lg border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 disabled:opacity-40"
          >
            {locale === "fr" ? "Préc." : "Prev"}
          </Button>

          <div className="flex flex-col items-center justify-center min-w-0 flex-1 px-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {locale === "fr" ? "Page" : "Page"}
            </span>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 tabular-nums">
              {resolvedPage} / {resolvedTotalPages}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-full text-center">
              {resolvedStartIndex + 1}-{Math.min(resolvedEndIndex, resolvedTotal)} {locale === "fr" ? "sur" : "of"} {resolvedTotal}
            </span>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => handlePageChange(Math.min(resolvedPage + 1, resolvedTotalPages))}
            disabled={resolvedPage === resolvedTotalPages || isTransitioning}
            className="min-w-11 h-11 shrink-0 rounded-lg border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 disabled:opacity-40"
          >
            {locale === "fr" ? "Suiv." : "Next"}
          </Button>
        </div>

        {/* Ligne secondaire : sélecteur de page + par page */}
        <div className="flex items-center justify-between gap-2 pt-2 mt-2 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5 min-w-0">
            <label htmlFor="mobile-page-select" className="text-xs text-gray-500 dark:text-gray-400 shrink-0">
              {locale === "fr" ? "Aller à" : "Go to"}
            </label>
            <select
              id="mobile-page-select"
              value={resolvedPage}
              onChange={(e) => handlePageChange(Number(e.target.value))}
              className="h-8 min-w-14 rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 text-sm font-normal text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: resolvedTotalPages }, (_, i) => i + 1).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {locale === "fr" ? "Par page" : "Per page"}
            </span>
            <select
              value={resolvedPageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="h-8 w-14 rounded-md border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 px-2 text-sm font-normal text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[10, 20, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ShowMore link - Affiche seulement si showMore est défini et qu'on n'utilise pas la pagination */}
      {!isLoading && showMore && (
        <div className="text-center pt-2">
          <a
            href={showMore.url}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/30 dark:hover:to-indigo-900/30 text-blue-700 dark:text-blue-400 font-medium rounded-lg border border-blue-200 dark:border-blue-800 transition-all duration-200 hover:shadow-md"
          >
            {showMore.label || (locale === "fr" ? "Voir plus" : "Show more")}
            <ListCollapse size={18} />
          </a>
        </div>
      )}
    </div>
  );
};