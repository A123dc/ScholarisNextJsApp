"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import ContentLayout from "@/layout/ContentLayout";
import { TeacherTimesheet } from "@/types/teacherTimesheetTypes";
import { UserTimesheetMainCards } from "./week-filter-component/UserTimesheetMainCards";
import { TeacherMainCards } from "./teacher-filter-component/TeacherMainCards";

interface UserTimesheetListSectionProps {
    items: TeacherTimesheet[];
    isLoading: boolean;
    refresh: () => void;
}

type GroupByType = "week" | "teacher";

export default function UserTimesheetListSection({ items, isLoading, refresh }: UserTimesheetListSectionProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [groupBy, setGroupBy] = useState<GroupByType>("week");

    // State for Collapsibles
    const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set());
    const [expandedTeacherWeeks, setExpandedTeacherWeeks] = useState<Set<string>>(new Set());
    const [expandedTeachers, setExpandedTeachers] = useState<Set<string>>(new Set());

// 1. FILTER LOGIC
const filteredItems = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    if (!query) return items;

    // Check if the user is typing "Semaine X" or just "X"
    // This regex extracts the number from a string like "Semaine 8"
    const weekMatch = query.match(/(?:semaine\s*)(\d+)/i);
    const numericSearch = weekMatch ? weekMatch[1] : query;

    return items.filter(item => {
        const fullName = `${item.user_first_name} ${item.user_last_name}`.toLowerCase();
        const weekNum = item.week_number.toString();
        const teacherCode = item.teacher_user_code.toLowerCase();

        return (
            fullName.includes(query) ||
            teacherCode.includes(query) ||
            // Matches if the week number is in the query OR if the query is just the number
            weekNum === numericSearch || 
            weekNum.includes(query)
        );
    });
}, [items, searchTerm]);
    // 2. AUTO-EXPAND LOGIC
    // When the user types, we automatically expand all matching sections
    useEffect(() => {
        if (searchTerm.trim().length > 1) {
            const weeks = new Set<number>();
            const teachers = new Set<string>();
            const teacherWeeks = new Set<string>();

            filteredItems.forEach(item => {
                weeks.add(item.week_number);
                teachers.add(item.teacher_user_code);
                teacherWeeks.add(`${item.teacher_user_code}-${item.week_number}`);
            });

            setExpandedWeeks(weeks);
            setExpandedTeachers(teachers);
            setExpandedTeacherWeeks(teacherWeeks);
        }
    }, [filteredItems, searchTerm]);

    // Data grouped for the "Week" view
    const groupedByWeek = useMemo(() => {
        const weeksMap = new Map<number, Map<string, TeacherTimesheet[]>>();
        filteredItems.forEach((item) => {
            if (!weeksMap.has(item.week_number)) weeksMap.set(item.week_number, new Map());
            const teachersInWeek = weeksMap.get(item.week_number)!;
            if (!teachersInWeek.has(item.teacher_user_code)) {
                teachersInWeek.set(item.teacher_user_code, []);
            }
            teachersInWeek.get(item.teacher_user_code)!.push(item);
        });
        return new Map([...weeksMap.entries()].sort((a, b) => b[0] - a[0]));
    }, [filteredItems]);

    // Inside UserTimesheetListSection.tsx
    const groupedByTeacher = useMemo(() => {
        const teacherMap = new Map<string, Map<number, TeacherTimesheet[]>>();

        filteredItems.forEach((item) => {
            if (!teacherMap.has(item.teacher_user_code)) {
                teacherMap.set(item.teacher_user_code, new Map());
            }
            const weeksForTeacher = teacherMap.get(item.teacher_user_code)!;
            if (!weeksForTeacher.has(item.week_number)) {
                weeksForTeacher.set(item.week_number, []);
            }
            weeksForTeacher.get(item.week_number)!.push(item);
        });
        return teacherMap;
    }, [filteredItems]);

    // const toggleWeek = (week: number) => {
    //     const newSet = new Set(expandedWeeks);
    //     newSet.has(week) ? newSet.delete(week) : newSet.add(week);
    //     setExpandedWeeks(newSet);
    // };
    const toggleWeek = (week: number) => {
    const newSet = new Set(expandedWeeks);
    
    if (newSet.has(week)) {
        newSet.delete(week);
    } else {
        newSet.add(week);
    }
    
    setExpandedWeeks(newSet);
};

    // const toggleTeacher = (teacherKey: string) => {
    //     const newSet = new Set(expandedTeachers);
    //     newSet.has(teacherKey) ? newSet.delete(teacherKey) : newSet.add(teacherKey);
    //     setExpandedTeachers(newSet);
    // };

    // const toggleTeacherWeek = (key: string) => {
    //     const newSet = new Set(expandedTeacherWeeks);
    //     newSet.has(key) ? newSet.delete(key) : newSet.add(key);
    //     setExpandedTeacherWeeks(newSet);
    // };

    const toggleTeacher = (teacherKey: string) => {
    const newSet = new Set(expandedTeachers);
    
    // Change this from a ternary to an if/else
    if (newSet.has(teacherKey)) {
        newSet.delete(teacherKey);
    } else {
        newSet.add(teacherKey);
    }
    
    setExpandedTeachers(newSet);
};

const toggleTeacherWeek = (key: string) => {
    const newSet = new Set(expandedTeacherWeeks);
    
    // Change this from a ternary to an if/else
    if (newSet.has(key)) {
        newSet.delete(key);
    } else {
        newSet.add(key);
    }
    
    setExpandedTeacherWeeks(newSet);
};

    return (
        <ContentLayout
            title="Audit des Feuilles de Temps"
            description="Gestion hebdomadaire des relevés"
            actions={
                <div className="flex items-center gap-2 min-w-[200px]">
                    <Select value={groupBy} onValueChange={(value: GroupByType) => setGroupBy(value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Grouper par..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="week">Par Semaine</SelectItem>
                            <SelectItem value="teacher">Par Enseignant</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            }
        >
            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Rechercher un enseignant ou une semaine..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>


            </div>

            <div className="space-y-4">
                {isLoading ? (
                    <div className="text-center py-10 text-slate-500">Chargement...</div>
                ) : groupBy === "week" ? (
                    Array.from(groupedByWeek.entries()).map(([weekNum, teachersMap]) => (
                        <UserTimesheetMainCards
                            key={weekNum}
                            weekNum={weekNum}
                            teachersMap={teachersMap}
                            isWeekExpanded={expandedWeeks.has(weekNum)}
                            onToggleWeek={toggleWeek}
                            expandedTeachers={expandedTeachers}
                            onToggleTeacher={toggleTeacher}
                            refresh={refresh}
                        />
                    ))
                ) : (
                    Array.from(groupedByTeacher.entries()).map(([uCode, weeksMap]) => (
                        <TeacherMainCards
                            key={uCode}
                            uCode={uCode}
                            weeksMap={weeksMap}
                            isTeacherExpanded={expandedTeachers.has(uCode)}
                            onToggleTeacher={toggleTeacher}
                            expandedWeeks={expandedTeacherWeeks}
                            onToggleWeek={toggleTeacherWeek}
                            refresh={refresh}
                        />
                    ))
                )}
            </div>
        </ContentLayout>
    );
}