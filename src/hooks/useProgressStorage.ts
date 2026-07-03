import { useState, useEffect } from 'react';

export interface UserProgress {
  completedLessons: string[];
  completedExercises: string[];
  achievements: string[];
  lastUpdated: string;
  totalTime: number; // em minutos
  simulationHistory: SimulationRecord[];
}

export interface SimulationRecord {
  id: string;
  modelType: string;
  materialName: string;
  loadType: string;
  forceValue: number;
  maxStress: number;
  safetyFactor: number;
  timestamp: string;
}

const STORAGE_KEY = 'matheng_user_progress';
const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  completedExercises: [],
  achievements: [],
  lastUpdated: new Date().toISOString(),
  totalTime: 0,
  simulationHistory: [],
};

export const useProgressStorage = () => {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);

  // Carregar progresso do localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setProgress(parsed);
      } else {
        setProgress(DEFAULT_PROGRESS);
      }
    } catch (error) {
      console.error('Erro ao carregar progresso:', error);
      setProgress(DEFAULT_PROGRESS);
    }
    setIsLoaded(true);
  }, []);

  // Salvar progresso no localStorage sempre que mudar
  useEffect(() => {
    if (isLoaded) {
      try {
        const updatedProgress = {
          ...progress,
          lastUpdated: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProgress));
      } catch (error) {
        console.error('Erro ao salvar progresso:', error);
      }
    }
  }, [progress, isLoaded]);

  const addCompletedLesson = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: [...new Set([...prev.completedLessons, lessonId])],
    }));
  };

  const addCompletedExercise = (exerciseId: string) => {
    setProgress((prev) => ({
      ...prev,
      completedExercises: [...new Set([...prev.completedExercises, exerciseId])],
    }));
  };

  const addAchievement = (achievementId: string) => {
    setProgress((prev) => ({
      ...prev,
      achievements: [...new Set([...prev.achievements, achievementId])],
    }));
  };

  const addSimulationRecord = (record: Omit<SimulationRecord, 'id' | 'timestamp'>) => {
    setProgress((prev) => ({
      ...prev,
      simulationHistory: [
        ...prev.simulationHistory,
        {
          ...record,
          id: `sim_${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
      ].slice(-100), // Manter apenas os últimos 100 registros
    }));
  };

  const updateTotalTime = (minutes: number) => {
    setProgress((prev) => ({
      ...prev,
      totalTime: prev.totalTime + minutes,
    }));
  };

  const resetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
  };

  const exportProgress = () => {
    const dataStr = JSON.stringify(progress, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `matheng_progress_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importProgress = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        setProgress(imported);
      } catch (error) {
        console.error('Erro ao importar progresso:', error);
      }
    };
    reader.readAsText(file);
  };

  return {
    progress,
    isLoaded,
    addCompletedLesson,
    addCompletedExercise,
    addAchievement,
    addSimulationRecord,
    updateTotalTime,
    resetProgress,
    exportProgress,
    importProgress,
  };
};
