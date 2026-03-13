"use client"

import React from 'react';
import { X, Loader2 } from 'lucide-react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { Absence } from '@/types/studentmyabsencesTypes';
import AbsencePdf from './AbsencePdf';


export interface DialogAbsenceViewerModalProp {
    isOpen: boolean;
    onClose: () => void;
    absence: Absence;
}

export default function DialogAbsenceViewerModal({ isOpen, onClose, absence }: DialogAbsenceViewerModalProp) {

    if (!isOpen) return null;

    const document = (
        <AbsencePdf absence={absence}></AbsencePdf>
    );
    const fileName = `absence-${absence.absence_code}.pdf`

    const handleClose = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Absence PDF viewer"
            onClick={handleClose}
        >
            <div
                className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >

                <PDFDownloadLink document={document} fileName={fileName}>
                    {({loading, url}) => (
                    <>
                        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 shrink-0">
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                                Absence #{absence.absence_code}
                            </h2>
                            <button
                                type="button"
                                onClick={handleClose}
                                className="p-2 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400"
                                aria-label="Close"
                            >
                                <X size={24} />
                            </button>
                        </div>


                        <div className="flex-1 min-h-0 p-4 overflow-hidden">
                            {loading ? (
                                <div className="flex items-center justify-center h-full min-h-[400px]">
                                    <Loader2 size={32} className="animate-spin text-primary-500" />
                                    <span className="ml-2 text-gray-600 dark:text-gray-400">Generating PDF...</span>
                                </div>
                            ) : url ? (
                                <iframe
                                    title={`Absence ${absence.absence_code}`}
                                    src={url}
                                    className="w-full h-full min-h-[500px] rounded-lg border border-gray-200 dark:border-gray-700"
                                />
                            ) : null}
                        </div>
                    </>
                    )}
                </PDFDownloadLink>
            </div>
        </div>
    )

}