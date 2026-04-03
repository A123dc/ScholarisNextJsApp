'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { InternshipEvaluationDetailContent } from '@/components/features/teacher-my-internship';

const InternshipTeacherDetailPage = () => {
    const params = useParams();
    const internshipCode = params.internshipId as string;

    return (
        <InternshipEvaluationDetailContent
            internshipCode={internshipCode}
            backUrl="/dashboard/teacher/internship"
        />
    );
};

export default InternshipTeacherDetailPage;
