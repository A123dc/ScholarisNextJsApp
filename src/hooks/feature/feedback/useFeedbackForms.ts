/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback } from 'react';
import {
  getFeedbackFormList,
  getSingleFeedbackForms,
  createFeedbackForm as apiCreateFeedbackForm,
  addQuestionsToForm,
  updateFeedbackForm as apiUpdateFeedbackForm,
  updateQuestion,
  deleteFeedbackForm,
  duplicateFeedbackForm,
  getFeedBackTargetLevel,
  upsertQuestionsToForm,
  deleteQuestion
} from '@/actions/feedbackAction';
import {
  UIFeedbackForm,
  UIQuestion,
  transformAPIFormToUI,
  transformUIQuestionToAPI,
  transformUIFormToAPICreate,
  transformUIFormToAPIUpdate,
  transformUIQuestionToAPIUpdate
} from '@/lib/feedbackTransformers';
import { showToast } from '@/components/ui/showToast';
import { IDeleteQuestionResponse, IGetFeedbackForm, IGetFeedBackTargetLevel } from '@/types/feedbackTypes';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';

export function useFeedbackForms() {
  const [forms, setForms] = useState<UIFeedbackForm[]>([]);
  const [formsList, setFormsList] = useState<IGetFeedbackForm[]>([]);
  const [targetLevels, setTargetLevels] = useState<IGetFeedBackTargetLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {selectedAcademicYear} = useAcademicYearStore()

  // Load forms list on mount
 const loadForms = useCallback(async () => {
  setLoading(true);
  setError(null);

  try {
    const result = await getFeedbackFormList(selectedAcademicYear ?? "");

    if (result.code === 'success') {

      console.log('Available Forms:', result);
      const data: IGetFeedbackForm[] = result.data.body.forms;

      setFormsList(data.length > 0 ? Array.from(data).filter(item => item.target_level_code !== "INTERNSHIPS") : []);
    } else {
      setError(result.error || 'Erreur lors du chargement');
    }
  } catch (err) {
    console.error('Error loading forms:', err);
    setError('Erreur lors du chargement des formulaires');
  } finally {
    setLoading(false);
  }
}, [selectedAcademicYear]);

  // Load target levels
  const loadTargetLevels = useCallback(async () => {
    try {
      const result = await getFeedBackTargetLevel(selectedAcademicYear ?? "");

      if (result.code === 'success' && result.data) {
        console.log('--- VALID TARGET LEVELS ---', result.data.body); 
        setTargetLevels(result.data.body);
      }
    } catch (err) {
      console.error('Error loading target levels:', err);
    }
  }, [selectedAcademicYear]);

  const loadSingleForm = useCallback(async (formCode: string): Promise<UIFeedbackForm | null> => {
    try {
      const result = await getSingleFeedbackForms(formCode);

      if (result.code === 'success' && result.data) {
        return transformAPIFormToUI(result.data.body);
      }

      return null;
    } catch (err) {
      console.error('Error loading form:', err);
      return null;
    }
  }, []);

  const createForm = useCallback(async (
    name: string,
    description: string,
    targetLevelCode: string,
    isDefault: boolean,
    questions: UIQuestion[]
  ): Promise<boolean> => {
    try {
      const formData = transformUIFormToAPICreate(name, description, targetLevelCode, isDefault, questions);

      const createResult = await apiCreateFeedbackForm(formData);

      if (createResult.code !== 'success' || !createResult.data) {
        showToast({
          variant: 'error-solid',
          message: 'Erreur',
          description: createResult.error || 'Erreur lors de la création du formulaire',
          position: 'top-center',
        });
        return false;
      }

      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'Formulaire créé avec succès',
        position: 'top-center',
      });

      // Reload forms list
      await loadForms();
      return true;

    } catch (err) {
      console.error('Error creating form:', err);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Une erreur est survenue lors de la création',
        position: 'top-center',
      });
      return false;
    }
  }, [loadForms]);

  const updateForm = useCallback(async (
    formCode: string,
    name: string,
    description: string,
    targetLevelCode: string,
    isDefault: boolean,
    questions: UIQuestion[],
    existingQuestions: UIQuestion[]
  ): Promise<boolean> => {
    try {
      const formData = transformUIFormToAPIUpdate(name, description, targetLevelCode, isDefault);
      console.log('Form data:', formData);
      const updateResult = await apiUpdateFeedbackForm(formData, formCode);

      if (updateResult.code !== 'success') {
        showToast({
          variant: 'error-solid',
          message: 'Erreur',
          description: updateResult.error || 'Erreur lors de la mise à jour du formulaire',
          position: 'top-center',
        });
        return false;
      }

      const questionsToUpsert: UIQuestion[] = [];

      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];
        const existingQuestion = existingQuestions.find((eq) => eq.id === question.id);

        if (existingQuestion) {
          questionsToUpsert.push({...question, displayOrder: i});
        } else {
          questionsToUpsert.push({...question, id:'', displayOrder: i});
        }
      }

      
      const apiQuestions = questionsToUpsert.map((question) =>
        transformUIQuestionToAPIUpdate(question)
      );
      
      const upsertResult = await upsertQuestionsToForm(formCode, apiQuestions);
      if (upsertResult.code !== 'success') {
        showToast({
          variant: 'error-solid',
          message: 'Erreur',
          description: upsertResult.error || 'Erreur lors de la mise à jour des questions',
          position: 'top-center',
        });
      }
 

      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'Formulaire mis à jour avec succès',
        position: 'top-center',
      });

      await loadForms();
      return true;

    } catch (err) {
      console.error('Error updating form:', err);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Une erreur est survenue lors de la mise à jour',
        position: 'top-center',
      });
      return false;
    }
  }, [loadForms]);

  // Delete a feedback form
  const deleteForm = useCallback(async (formCode: string): Promise<boolean> => {
    try {
      const result = await deleteFeedbackForm(formCode);

      if (result.code === 'success') {

        // Reload forms list
        await loadForms();
        return true;
      }

      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || 'Erreur lors de la suppression',
        position: 'top-center',
      });

      return false;
    } catch (err) {
      console.error('Error deleting form:', err);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Une erreur est survenue lors de la suppression',
        position: 'top-center',
      });
      return false;
    }
  }, [loadForms]);

  // Duplicate a form (utilise l'action duplicateFeedbackForm du backend)
  const duplicateForm = useCallback(async (formCode: string): Promise<boolean> => {
    try {
      const result = await duplicateFeedbackForm(formCode);

      if (result.code === 'success') {
        await loadForms();
        return true;
      }

      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || 'Une erreur est survenue lors de la duplication',
        position: 'top-center',
      });
      return false;
    } catch (err) {
      console.error('Error duplicating form:', err);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Une erreur est survenue lors de la duplication',
        position: 'top-center',
      });
      return false;
    }
  }, [loadForms]);

  // Load data on mount
  useEffect(() => {
    loadForms();
    loadTargetLevels();
  }, [loadForms, loadTargetLevels]);

  const deleteQuestionMethod = useCallback(async (formCode: string, questionCode: string): Promise<IDeleteQuestionResponse | string | null> => {
    const result = await deleteQuestion(formCode, questionCode);
    if(result.code  == "success"){
      return result.data as IDeleteQuestionResponse;
    } else {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || 'Une erreur est survenue lors de la supression de la question',
        position: 'top-center',
      });
      return result.error;
    }
  }, []);

  return {
    forms,
    formsList,
    targetLevels,
    loading,
    error,
    loadForms,
    loadSingleForm,
    createForm,
    updateForm,
    deleteForm,
    duplicateForm,
    deleteQuestionMethod,
  };
}