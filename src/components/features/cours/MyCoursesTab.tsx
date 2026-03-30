'use client';

import { BookOpen, Search } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { v4 as uuidv4 } from "uuid";
import Badge from "@/components/custom-ui/Badge";
import { Users, Target } from "lucide-react";
import { useCoursData } from "@/hooks/feature/cours/useCoursData";
import ContentLayout from "@/layout/ContentLayout";
import { useState } from "react";
import { Input } from "@/components/ui/input";

const MyCoursesTab = () => {
    const { teacherCoures } = useCoursData();
    const [searchTerm, setSearchTerm] = useState("");

    const filteredCourses = teacherCoures.filter((course) => {
        const text = `${course.course_unit_name} ${course.curriculum_name} ${course.study_level} ${course.description ?? ""}`.toLowerCase();
        return text.includes(searchTerm.toLowerCase());
    });


    return (
        <ContentLayout
            title="Mes cours"
            description="Liste des unités d’enseignement dont vous êtes responsable"
            icon={<BookOpen className="h-6 w-6 text-primary mt-1" />}
            contentClassName="p-4 md:p-6"
            actions={
                <div className="flex justify-between items-center">
                    <div className="relative w-64">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher un cours..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                </div>
            }
        >
            {filteredCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <BookOpen className="h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-lg font-medium">
                        Aucun cours trouvé
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Essayez un autre mot-clé ou vérifiez l’orthographe.
                    </p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 space-x-3 space-y-3">
                    {filteredCourses.map((course) => (
                        <Card key={uuidv4()} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <CardTitle className="text-lg">
                                            {course.course_unit_name}
                                        </CardTitle>
                                        <CardDescription>
                                            {course.description && <>{course.description} • </>}
                                            {course.curriculum_name} - {course.study_level}
                                        </CardDescription>
                                    </div>
                                    <Badge
                                        size="sm"
                                        value={course.status_code}
                                        label={course.status_code}
                                    />
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-3">

                                {/* Stats */}
                                <div className="grid grid-cols-2 text-sm">
                                    <div className="flex items-center space-x-2">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span>45 étudiants</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Target className="h-4 w-4 text-muted-foreground" />
                                        <span>10 crédits</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </ContentLayout>

    )
};

export default MyCoursesTab;
