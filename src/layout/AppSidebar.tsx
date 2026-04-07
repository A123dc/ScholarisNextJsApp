"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { ChevronDownIcon, HorizontaLDots } from "../icons/index";
// import { v4 as uuidv4 } from 'uuid';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  DollarSign,
  MessageSquare,
  CalendarCheck,
  ClipboardCheck,
  UserCircle,
  ClipboardX,
  UserCheck,
  FileSpreadsheet,
  Inbox,
  UserPlus,
  Clock,
  Briefcase,
  Mail,
  BarChart3,
} from 'lucide-react';
import { useMemo } from "react";
import { useUserStore } from "@/store/useAuthStore";


type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  authorizedRoles: string[],
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean, authorizedRoles: string[], }[];
};

const navItems: NavItem[] = [
  {
    icon: <LayoutDashboard className="w-5 h-5" />,
    name: "Dashboard Taches",
    path: "/dashboard/admin",
    authorizedRoles: [
      "ADMIN_SUPER",
      "ADMIN_ACADEMIC",
    ],
  },
  {
    icon: <Briefcase className="w-5 h-5" />,
    name: "Vacances",
    path: "/dashboard/admin/vacancy",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR", "STAFF"],
    subItems: [
      {
        name: "Traitement",
        path: "/dashboard/admin/vacancy",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR", "STAFF"],
      },
      {
        name: "Configuration",
        path: "/dashboard/admin/vacancy/configuration",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR"],
      },
    ],
  },
  {
    icon: <Inbox className="w-5 h-5" />,
    name: "Requêtes",
    path: "/dashboard/admin/requests",
    authorizedRoles: [
      "ADMIN_SUPER",
      "ADMIN_ACADEMIC",
      "ADMIN_HR",
    ],
    subItems: [
      {
        name: "Traitement",
        path: "/dashboard/admin/requests",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ADMIN_HR"],
      },
      {
        name: "Configuration",
        path: "/dashboard/admin/requests/configuration",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ADMIN_HR"],
      },
    ],
  },
  {
    icon: <GraduationCap className="w-5 h-5" />,
    name: "Stage",
    authorizedRoles: [
      "ADMIN_SUPER",
      "ADMIN_ACADEMIC",
    ],
    subItems: [
      {
        name: "Terrains",
        path: "/dashboard/admin/areas",
        authorizedRoles: [
          "ADMIN_SUPER",
          "ADMIN_ACADEMIC",
        ],
      },
      {
        name: "Planification",
        path: "/dashboard/admin/internship-planification",
        authorizedRoles: [
          "ADMIN_SUPER",
          "ADMIN_ACADEMIC",
        ],
      },
      // {
      //   name: "Evaluation de stage",
      //   path: "/dashboard/admin/internship-evaluation",
      //   authorizedRoles: [
      //     "ADMIN_SUPER",
      //     "ADMIN_ACADEMIC",
      //   ],
      // },
      {
        name: "Configuration de stage",
        path: "/dashboard/admin/internship-configuration",
        authorizedRoles: [
          "ADMIN_SUPER",
          "ADMIN_ACADEMIC",
        ],
      },
    ],
  },
  {
    icon: <LayoutDashboard className="w-5 h-5" />,
    name: "Dashboard",
    path: "/dashboard/student",
    authorizedRoles: [
      "STUDENT",
    ],
  },
  {
    icon: <Briefcase className="w-5 h-5" />,
    name: "Stages",
    path: "/dashboard/student/internship",
    authorizedRoles: [
      "STUDENT",
    ],
  },
  {
    icon: <Inbox className="w-5 h-5" />,
    name: "Requêtes",
    path: "/dashboard/student/requests",
    authorizedRoles: [
      "STUDENT",
    ],
  },
  {
    icon: <LayoutDashboard className="w-5 h-5" />,
    name: "Dashboard",
    path: "/dashboard/teacher",
    authorizedRoles: [
      "TEACHER",
    ],
  },
  {
    icon: <UserPlus className="w-5 h-5" />,
    name: "Recrutement",
    path: "/dashboard/admin/recrutement",
    authorizedRoles: ["ADMIN_HR"],
  },
  {
    icon: <Mail className="w-5 h-5" />,
    name: "Messages",
    path: "/dashboard/admin/cases",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR", "ADMIN_ACADEMIC"],
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    name: "Timesheet",
    path: "/dashboard/admin/teacher-hours",
    authorizedRoles: ["ADMIN_SUPER", "TIMESHEET_ADMIN", "ADMIN_HR"],
  },
  {
    icon: <Users className="w-5 h-5" />,
    name: "Utilisateurs",
    path: "/dashboard/admin/users",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR"],
  },
  {
    icon: <BookOpen className="w-5 h-5" />,
    name: "Programmes",
    path: "/dashboard/admin/programs",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ACADEMIC_AGENT"],
  },
  {
    icon: <GraduationCap className="w-5 h-5" />,
    name: "Etudiants",
    path: "/dashboard/admin/students",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ACADEMIC_AGENT", "STUDENT_APPLICATION_MANAGER"],
  },
  {
    icon: <UserCheck className="w-5 h-5" />,
    name: "Enseignants",
    path: "/dashboard/admin/teachers",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "DEPT_HEAD"],
  },
  {
    icon: <MessageSquare className="w-5 h-5" />,
    name: "Feedback System",
    path: "/dashboard/admin/feedback-system",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "DEPT_HEAD"],
  },
  {
    icon: <MessageSquare className="w-5 h-5" />,
    name: "Feedback",
    path: "/dashboard/student/feedback",
    authorizedRoles: ["STUDENT"],
  },
  {
    icon: <ClipboardX className="w-5 h-5" />,
    name: "Absences",
    path: "/dashboard/admin/absences",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ATTENDANCE_ADMIN", "ACADEMIC_AGENT"],
  },
  {
    icon: <Calendar className="w-5 h-5" />,
    name: "Planning & Ressources",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ACADEMIC_AGENT"],
    subItems: [
      {
        name: "Planification des Cours",
        path: "/dashboard/admin/planification",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ACADEMIC_AGENT"],
      },
      {
        name: "Ressources matérielles",
        path: "/dashboard/admin/classroom",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "ACADEMIC_AGENT"],
      },
    ],
  },
  {
    icon: <Calendar className="w-5 h-5" />,
    name: "Plann. des évaluations",
    authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "GRADES_MANAGER", "GRADES_AGENT"],
    subItems: [
      {
        name: "Planification des Évaluations",
        path: "/dashboard/admin/exam-planning",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "GRADES_MANAGER"],
      },
      {
        name: "Gestion des notes",
        path: "/dashboard/admin/grade-management",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "GRADES_MANAGER", "GRADES_AGENT"],
      },
      {
        name: "Procès-verbaux",
        path: "/dashboard/admin/grade-publishment",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_ACADEMIC", "GRADES_MANAGER"],
      },
    ],
  },
  {
    icon: <ClipboardCheck className="w-5 h-5" />,
    name: "Gestion des notes",
    path: "/dashboard/teacher/grade-management",
    authorizedRoles: ["TEACHER"],
  },
  {
    icon: <Briefcase className="w-5 h-5" />,
    name: "Mes Encadrements", // Or "Gestion des stages" 
    path: "/dashboard/teacher/internship",
    authorizedRoles: ["TEACHER"],
  },
  {
    icon: <Briefcase className="w-5 h-5" />,
    name: "Mes congés", // Or "Gestion des stages" 
    path: "/dashboard/teacher/vacancy",
    authorizedRoles: ["TEACHER"],
  },
  {
    icon: <Clock className="w-5 h-5" />,
    name: "Mes heures",
    path: "/dashboard/teacher/hours",
    authorizedRoles: ["TEACHER"],
  },
  {
    icon: <DollarSign className="w-5 h-5" />,
    name: "Gestion Financière",
    authorizedRoles: ["ADMIN_SUPER", "FINANCE", "FINANCIAL_AGENT", "FINANCIAL_MANAGER"],
    subItems: [
      {
        name: "Gestion des Paiements",
        path: "/dashboard/admin/payment-management",
        authorizedRoles: ["ADMIN_SUPER", "FINANCE", "FINANCIAL_AGENT", "FINANCIAL_MANAGER"],
      },
      {
        name: "Frais universitaires",
        path: "/dashboard/admin/payment-setup",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR", "ADMIN_ACADEMIC", "TEACHER", "FINANCE", "FINANCIAL_MANAGER"],
      },
      {
        name: "Gestion des dépenses",
        path: "/dashboard/admin/expenses-tracking",
        authorizedRoles: ["ADMIN_SUPER", "ADMIN_HR", "ADMIN_ACADEMIC", "TEACHER", "FINANCE", "FINANCIAL_MANAGER"],
      },

    ],
  },
  {
    icon: <FileSpreadsheet className="w-5 h-5" />,
    name: "Notes",
    path: "/dashboard/student/grades",
    authorizedRoles: ["STUDENT"],
  },
  {
    icon: <CalendarCheck className="w-5 h-5" />,
    name: "Mes Absences",
    path: "/dashboard/student/my-absences",
    authorizedRoles: ["STUDENT"],
  },
  {
    icon: <UserCircle className="w-5 h-5" />,
    name: "Profile",
    path: "/dashboard/student/profile",
    authorizedRoles: ["STUDENT"],
  },
  {
    icon: <UserCircle className="w-5 h-5" />,
    name: "Profile",
    path: "/dashboard/teacher/profile",
    authorizedRoles: ["TEACHER"],
  }
];


const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const { user } = useUserStore();
  const userRoles = useMemo(() => user?.roles || [], [user?.roles]);

  const [openSubmenu, setOpenSubmenu] = useState<{ index: number } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [manualOpenIndex, setManualOpenIndex] = useState<number | null>(null);

  const allNavPaths = useMemo(() => {
    const paths: string[] = [];
    navItems.forEach((nav) => {
      if (nav.path) paths.push(nav.path);
      if (nav.subItems) {
        nav.subItems.forEach((s) => {
          if (s.path) paths.push(s.path);
        });
      }
    });
    return Array.from(new Set(paths)); // garantir unicité
  }, []);

  const normalizePath = (p: string) => {
    const base = p.split("?")[0].split("#")[0];
    return base === "/" ? "/" : base.replace(/\/+$/, "");
  };
  const currentPath = normalizePath(pathname ?? "/");

  const matchLength = useCallback(
    (p: string) => {
      if (!p) return 0;
      const t = normalizePath(p);
      if (t === "/") return currentPath === "/" ? 1 : 0;
      if (currentPath === t) return t.length; // exact match
      if (currentPath.startsWith(`${t}/`)) return t.length; // sous-chemin
      return 0;
    },
    [currentPath] // dépend seulement du path courant
  );

  const bestMatchLength = useMemo(() => {
    if (!currentPath) return 0;
    let best = 0;
    for (const p of allNavPaths) {
      const len = matchLength(p);
      if (len > best) best = len;
    }
    return best;
  }, [allNavPaths, currentPath, matchLength]);

  const isActive = useCallback(
    (path: string) => matchLength(path) === bestMatchLength && bestMatchLength > 0,
    [bestMatchLength, matchLength]
  );

  useEffect(() => {
     if (manualOpenIndex !== null) return; //  prevent auto override

    let submenuMatched = false;
    navItems.forEach((nav, index) => {
      if (nav.subItems) {
        nav.subItems.forEach((subItem) => {
          if (isActive(subItem.path)) {
            setOpenSubmenu({ index });
            submenuMatched = true;
          }
        });
      }
    });
    // if (!submenuMatched) setOpenSubmenu(null);
    if (!submenuMatched) {
      // Do NOT close submenu automatically
      // keep previous state
    }
  }, [pathname, isActive, manualOpenIndex]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  // const handleSubmenuToggle = (index: number) => {
  //   setOpenSubmenu((prev) => (prev?.index === index ? null : { index }));
  // };
const handleSubmenuToggle = (index: number) => {
  setManualOpenIndex(index);
  setOpenSubmenu((prev) => (prev?.index === index ? null : { index }));
};




  const effectiveRoles = useMemo(() => {
    const selectedRole = user?.selectedRole;
    if (selectedRole === "TEACHER") return ["TEACHER"];
    if (selectedRole === "STUDENT") return ["STUDENT"];
    // Mode staff : on exclut TEACHER et STUDENT pour éviter le mélange
    return userRoles.filter((r) => r !== "TEACHER" && r !== "STUDENT");
  }, [user?.selectedRole, userRoles]);

  const filteredNavItems = useMemo(() => {
    return navItems
      .map((nav) => {
        // Vérifie si l'utilisateur peut voir le nav principal
        const canSeeNav = nav.authorizedRoles.some((r) =>
          effectiveRoles.includes(r)
        );

        if (!canSeeNav) return null;

        // Si le nav a des subItems, on filtre aussi
        let subItems = nav.subItems;
        if (subItems) {
          subItems = subItems.filter((sub) =>
            sub.authorizedRoles.some((r) => effectiveRoles.includes(r))
          );
          if (subItems.length === 0) {
            // si plus aucun subItem autorisé → pas d'affichage du parent
            return null;
          }
        }

        return { ...nav, subItems };
      })
      .filter(Boolean) as NavItem[];
  }, [effectiveRoles]);

  const renderMenuItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        // key={uuidv4()}
        <li key={nav.path || nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index)}
              className={`menu-item group ${openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
                } cursor-pointer ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
                }`}
            >
              <span
                className={`${openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                    }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                href={nav.path}
                className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                  }`}
              >
                <span
                  className={`${isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                    }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}

          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.index === index
                    ? `${subMenuHeight[`${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      href={subItem.path}
                      className={`menu-dropdown-item ${isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                        }`}
                    >
                      {subItem.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed pt-[100px] top-0 left-0 flex flex-col px-5 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out border-r border-gray-200 ${isMobileOpen ? "z-[55]" : "z-50"
        }
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Menu" : <HorizontaLDots />}
              </h2>
              {renderMenuItems(filteredNavItems)}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
