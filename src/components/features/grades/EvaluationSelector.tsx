import React from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent} from '@/components/ui/card';
import { Combobox } from '@/components/ui/Combobox';

interface EvaluationOption {
    value: string;
    label: string;
}

interface EvaluationSelectorProps {
    examList: EvaluationOption[];
    selectedExam: string;
    onExamChange: (value: string) => void;
    isLoadingExam: boolean;
}

export const EvaluationSelector: React.FC<EvaluationSelectorProps> = ({
    examList,
    selectedExam,
    onExamChange,
    isLoadingExam,
}) => {
    return (
        <>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Évaluation
                </label>
                <Combobox
                    options={examList}
                    value={selectedExam}
                    onChange={onExamChange}
                    placeholder={isLoadingExam ? "Chargement des évaluations..." : "Sélectionner une évaluation"}
                    className='py-5'
                />
                {isLoadingExam && (
                    <Card className="mt-3 border shadow-sm bg-blue-50">
                        <CardContent className="flex items-center gap-2 py-3">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            <p className="text-sm text-blue-700 font-medium">
                                Chargement des évaluations...
                            </p>
                        </CardContent>
                    </Card>
                )}
                {!isLoadingExam && examList.length === 0 && (
                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
                        <p className="text-sm text-amber-800">
                            Aucune évaluation disponible pour cette année académique.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
};
