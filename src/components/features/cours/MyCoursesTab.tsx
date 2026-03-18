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
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { Progress } from "@/components/ui/progress";
import { Users, Edit, Eye, Target, Settings } from "lucide-react";
import { useCoursData } from "@/hooks/feature/cours/useCoursData";
import ContentLayout from "@/layout/ContentLayout";
import { useState } from "react";
import { Input } from "@/components/ui/input";

const MyCoursesTab = () => {
    const { teacherCoures } = useCoursData();
    const [searchTerm, setSearchTerm] = useState("");

    const getProgressColor = (progress: number) => {
        if (progress >= 80) return "bg-green-500";
        if (progress >= 60) return "bg-blue-500";
        if (progress >= 40) return "bg-yellow-500";
        return "bg-red-500";
    };

    const filteredCourses = teacherCoures.filter((course) => {
        const text = `${course.course_unit_name} ${course.curriculum_name} ${course.study_level} ${course.description ?? ""}`.toLowerCase();
        return text.includes(searchTerm.toLowerCase());
    });


    return (
        <ContentLayout
            title="Mes cours"
            description="Liste des unités d’enseignement dont vous êtes responsable"
            icon={<BookOpen className="h-6 w-6 text-primary mt-1" />}
            contentClassName="p-2 md:p-4"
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
                                {/* Progress */}
                                {/* <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span>Progression</span>
                                        <span className="font-medium">10%</span>
                                    </div>
                                    <Progress
                                        value={20}
                                        className={`h-2 ${getProgressColor(20)}`}
                                    />
                                    <div className="text-xs text-muted-foreground">
                                        10h / {course.lecture_hours}h
                                    </div>
                                </div> */}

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

                                {/* Actions */}
                                <div className="flex space-x-2">
                                    <Button variant="info" size="sm" className="flex-1">
                                        <Eye className="h-4 w-4 mr-1" />
                                        Détails
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <Settings className="h-4 w-4" />
                                    </Button>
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
