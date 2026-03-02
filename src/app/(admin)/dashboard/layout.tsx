"use client";

import { getConfig } from "@/actions/utilitiesActions";
import { useSidebar } from "@/context/SidebarContext";
import { useInitConfigs } from "@/hooks/useInitConfigs";
import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";
import Backdrop from "@/layout/Backdrop";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { useUserStore } from "@/store/useAuthStore";
import { useClassroomStore } from "@/store/useClassroomStore";
import { useTeacherStore } from "@/store/useTeacherStore";
import React, { useEffect } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const {fetchPrograms} = useFactorizedProgramStore();
  const {fetchTeacher} = useTeacherStore();
  const {fetchClassrooms} = useClassroomStore();
  const {fetchAcademicYears, getCurrentAcademicYear, setSelectedAcademicYear} = useAcademicYearStore();
  const { user } = useUserStore();
  const { initConfigs } = useInitConfigs();

  // On calcule la marge du contenu en fonction de la sidebar
  const mainContentMargin = isMobileOpen
    ? "ml-0"
    : isExpanded || isHovered
    ? "lg:ml-[290px]"
    : "lg:ml-[90px]";

  useEffect(() => {
    if(user?.roles && !user.roles.includes("STUDENT")&& !user.roles.includes("TEACHER")) {
      fetchTeacher();
      fetchClassrooms();
      setSelectedAcademicYear(getCurrentAcademicYear()?.academic_year_code ?? "")
      initConfigs(getConfig);
    }
    fetchPrograms();
    fetchAcademicYears();
  }, [fetchPrograms, fetchTeacher, fetchClassrooms, fetchAcademicYears, user?.roles, initConfigs, setSelectedAcademicYear, getCurrentAcademicYear]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 xl:flex">
        {/* Sidebar */}
        <AppSidebar />
        <Backdrop />

        <div className="flex-1 min-w-0 overflow-x-hidden">
          {/* Header fixe qui prend toute la largeur */}
          <AppHeader />

          {/* Contenu avec marge dynamique */}
          <main className={`transition-all duration-300 ease-in-out pt-20 min-w-0 overflow-x-hidden ${mainContentMargin}`}>
            <div className="mx-auto min-w-0">
              {children}
            </div>
          </main>
        </div>
    </div>
  );
}
