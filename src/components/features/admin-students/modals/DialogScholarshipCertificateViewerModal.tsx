"use client"

import React from 'react';
import { X, Loader2, Download, AlertCircle } from 'lucide-react';
import { IGetStudentDetail } from '@/types/userType';
import { Button } from '@/components/ui/button';
import { useScholarshipCertificate } from '@/hooks/feature/students/useStudentDetailsData';

export interface DialogScholarshipCertificateViewerModalProp {
    isOpen: boolean;
    onClose: () => void;
    student: IGetStudentDetail;
}
export default function DialogScholarshipCertificateViewerModal({ 
    isOpen, 
    onClose, 
    student 
}: DialogScholarshipCertificateViewerModalProp) {

    const { pdfUrl, isLoading, error, refresh } = useScholarshipCertificate(student);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-5xl h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                
                <div className="flex items-center justify-between p-4 border-b">
                    <div>
                        <h2 className="text-lg font-semibold">Certificat de Scolarité</h2>
                        <p className="text-sm text-muted-foreground">
                            {student.first_name} {student.last_name} — {student.user_code}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X /></button>
                </div>
                

                <div className="flex-1 bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center h-full">
                            <Loader2 className="animate-spin text-primary mb-2" size={32} />
                            <p className="text-sm font-medium">Génération en cours...</p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                            <AlertCircle className="h-10 w-10 text-destructive mb-3" />
                            <p className="text-sm text-destructive font-medium mb-4">{error}</p>
                            <Button variant="outline" onClick={() => refresh()}>Réessayer</Button>
                        </div>
                    ) : pdfUrl ? (
                        <iframe 
                           src={`${pdfUrl}#toolbar=1&view=FitH`} 
                           className="w-full h-full border-none bg-white" 
                           title="PDF Viewer"
                        />
                    ) : null}
                </div>
            </div>
        </div>
    );
}


// "use client"

// import React from 'react';
// import { X, Loader2 } from 'lucide-react';
// import { PDFDownloadLink } from '@react-pdf/renderer';
// import { IGetStudentDetail } from '@/types/userType';



// export interface DialogScholarshipCertificateViewerModalProp {
//     isOpen: boolean;
//     onClose: () => void;
//     student: IGetStudentDetail;
// }

// export default function DialogScholarshipCertificateViewerModal({ isOpen, onClose, student }: DialogScholarshipCertificateViewerModalProp) {

//     if (!isOpen) return null;

//     const document = (
//         { }
//     );
//     const fileName = `student-${student.user_code}.pdf`

//     const handleClose = (e: React.MouseEvent) => {
//         e.preventDefault();
//         e.stopPropagation();
//         onClose();
//     };

//     return (
//         <div
//             className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
//             role="dialog"
//             aria-modal="true"
//             aria-label="Student Scholarship Certificate PDF viewer"
//             onClick={handleClose}
//         >
//             <div
//                 className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
//                 onClick={(e) => e.stopPropagation()}
//             >

//                 <PDFDownloadLink document={} fileName={fileName}>
//                     {({loading, url}) => (
//                     <>
//                         <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 shrink-0">
//                             <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
//                                 Student #{student.user_code}
//                             </h2>
//                             <button
//                                 type="button"
//                                 onClick={handleClose}
//                                 className="p-2 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400"
//                                 aria-label="Close"
//                             >
//                                 <X size={24} />
//                             </button>
//                         </div>


//                         <div className="flex-1 min-h-0 p-4 overflow-hidden">
//                             {loading ? (
//                                 <div className="flex items-center justify-center h-full min-h-[400px]">
//                                     <Loader2 size={32} className="animate-spin text-primary-500" />
//                                     <span className="ml-2 text-gray-600 dark:text-gray-400">Generating PDF...</span>
//                                 </div>
//                             ) : url ? (
//                                 <iframe
//                                     title={`Absence ${student.user_code}`}
//                                     src={url}
//                                     className="w-full h-full min-h-[500px] rounded-lg border border-gray-200 dark:border-gray-700"
//                                 />
//                             ) : null}
//                         </div>
//                     </>
//                     )}
//                 </PDFDownloadLink>
//             </div>
//         </div>
//     )

// }