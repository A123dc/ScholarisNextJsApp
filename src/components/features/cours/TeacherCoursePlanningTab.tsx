/* eslint-disable @typescript-eslint/no-unused-vars */
import ContentLayout from '@/layout/ContentLayout'
import React from 'react'

const TeacherCoursePlanningTab = () => {
    return (
  <ContentLayout
    title="Planification des cours"
    description="Vue d'ensemble de vos enseignements"
    contentClassName="p-4"
  >
   
      <div className="text-center py-10 text-gray-500">
        <p className="font-medium text-gray-700">
          Aucune planification disponible
        </p>
        <p className="text-sm mt-1">
          Vos séances apparaîtront ici dès qu&apos;elles seront programmées.
        </p>

      </div>
   

   
  </ContentLayout>
);

}

export default TeacherCoursePlanningTab