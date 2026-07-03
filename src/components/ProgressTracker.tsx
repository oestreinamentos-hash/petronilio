import React, { useState, useEffect } from 'react';
import lessonsData from '../data/lessons.json';
import exercisesData from '../data/exercises.json';

interface ProgressTrackerProps {
  completedLessons: string[];
  completedExercises: string[];
  onLessonComplete: (lessonId: string) => void;
  onExerciseComplete: (exerciseId: string) => void;
}

interface UserStats {
  totalLessons: number;
  completedLessons: number;
  totalExercises: number;
  completedExercises: number;
  overallProgress: number;
  studyTime: number;
  streak: number;
  achievements: Achievement[];
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedDate?: Date;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  completedLessons,
  completedExercises,
  onLessonComplete,
  onExerciseComplete,
}) => {
  const [stats, setStats] = useState<UserStats>({
    totalLessons: 0,
    completedLessons: 0,
    totalExercises: 0,
    completedExercises: 0,
    overallProgress: 0,
    studyTime: 0,
    streak: 0,
    achievements: [],
  });

  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  useEffect(() => {
    const totalLessons = lessonsData.modules.reduce(
      (sum, module) => sum + module.lessons.length,
      0
    );

    const totalExercises = exercisesData.exercises.length;
    const overallProgress = Math.round(
      ((completedLessons.length + completedExercises.length) /
        (totalLessons + totalExercises)) *
        100
    );

    const achievements = generateAchievements(
      completedLessons.length,
      completedExercises.length,
      overallProgress
    );

    setStats({
      totalLessons,
      completedLessons: completedLessons.length,
      totalExercises,
      completedExercises: completedExercises.length,
      overallProgress,
      studyTime: completedLessons.length * 15,
      streak: Math.floor(Math.random() * 10) + 1,
      achievements,
    });
  }, [completedLessons, completedExercises]);

  const generateAchievements = (
    lessons: number,
    exercises: number,
    progress: number
  ): Achievement[] => {
    const achievements: Achievement[] = [
      {
        id: 'first_lesson',
        title: 'Primeiro Passo',
        description: 'Complete sua primeira lição',
        icon: '🎯',
        unlocked: lessons >= 1,
      },
      {
        id: 'five_lessons',
        title: 'Aprendiz',
        description: 'Complete 5 lições',
        icon: '📚',
        unlocked: lessons >= 5,
      },
      {
        id: 'ten_lessons',
        title: 'Estudioso',
        description: 'Complete 10 lições',
        icon: '🏆',
        unlocked: lessons >= 10,
      },
      {
        id: 'first_exercise',
        title: 'Prática Inicial',
        description: 'Resolva seu primeiro exercício',
        icon: '✏️',
        unlocked: exercises >= 1,
      },
      {
        id: 'ten_exercises',
        title: 'Praticante',
        description: 'Resolva 10 exercícios',
        icon: '💪',
        unlocked: exercises >= 10,
      },
      {
        id: 'fifty_percent',
        title: 'Meio do Caminho',
        description: 'Atinja 50% de progresso',
        icon: '⚡',
        unlocked: progress >= 50,
      },
      {
        id: 'complete',
        title: 'Mestre da Matemática',
        description: 'Complete 100% do curso',
        icon: '👑',
        unlocked: progress === 100,
      },
    ];

    return achievements;
  };

  const moduleStats = lessonsData.modules.map((module) => {
    const moduleLessons = module.lessons;
    const completedInModule = completedLessons.filter((id) =>
      moduleLessons.some((l) => l.id === id)
    ).length;

    return {
      id: module.id,
      title: module.title,
      total: moduleLessons.length,
      completed: completedInModule,
      percentage: Math.round((completedInModule / moduleLessons.length) * 100),
    };
  });

  return (
    <div className="space-y-8">
      {/* Estatísticas Gerais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon="📚"
          title="Lições"
          value={stats.completedLessons}
          total={stats.totalLessons}
          color="blue"
        />
        <StatCard
          icon="✅"
          title="Exercícios"
          value={stats.completedExercises}
          total={stats.totalExercises}
          color="green"
        />
        <StatCard
          icon="⏱️"
          title="Tempo de Estudo"
          value={`${stats.studyTime}h`}
          total="∞"
          color="orange"
        />
        <StatCard
          icon="🔥"
          title="Sequência"
          value={stats.streak}
          total="dias"
          color="red"
        />
      </div>

      {/* Progresso Geral */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Progresso Geral</h2>
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-lg font-semibold text-gray-700">
              {stats.overallProgress}%
            </span>
            <span className="text-sm text-gray-600">
              {stats.completedLessons + stats.completedExercises} de{' '}
              {stats.totalLessons + stats.totalExercises} itens
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-full transition-all duration-500 flex items-center justify-center"
              style={{ width: `${stats.overallProgress}%` }}
            >
              <span className="text-white font-bold text-sm">
                {stats.overallProgress > 10 && `${stats.overallProgress}%`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progresso por Módulo */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Progresso por Módulo</h2>
        <div className="space-y-6">
          {moduleStats.map((module) => (
            <div
              key={module.id}
              className="border-l-4 border-blue-500 bg-gray-50 rounded-lg p-6 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() =>
                setSelectedModule(selectedModule === module.id ? null : module.id)
              }
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-900">{module.title}</h3>
                <span className="text-sm font-medium text-gray-600">
                  {module.completed} de {module.total}
                </span>
              </div>
              <div className="w-full bg-gray-300 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-full transition-all duration-300"
                  style={{ width: `${module.percentage}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">{module.percentage}% completo</p>

              {selectedModule === module.id && (
                <div className="mt-4 pt-4 border-t border-gray-300">
                  <p className="text-sm text-gray-700 mb-3">
                    Continue estudando para progredir neste módulo!
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Conquistas */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">🏆 Conquistas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`rounded-lg p-6 text-center transition-all ${
                achievement.unlocked
                  ? 'bg-yellow-50 border-2 border-yellow-400 shadow-lg'
                  : 'bg-gray-100 border-2 border-gray-300 opacity-60'
              }`}
            >
              <div className="text-4xl mb-2">{achievement.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{achievement.title}</h3>
              <p className="text-xs text-gray-600">{achievement.description}</p>
              {achievement.unlocked && (
                <div className="mt-3 inline-block px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-xs font-semibold">
                  ✓ Desbloqueado
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recomendações */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500 p-8">
        <h3 className="text-xl font-bold text-blue-900 mb-4">💡 Próximos Passos</h3>
        <ul className="space-y-3 text-blue-800">
          {stats.overallProgress < 25 && (
            <li>✓ Você está começando bem! Continue com os fundamentos.</li>
          )}
          {stats.overallProgress >= 25 && stats.overallProgress < 50 && (
            <li>✓ Ótimo progresso! Você já domina os conceitos básicos.</li>
          )}
          {stats.overallProgress >= 50 && stats.overallProgress < 75 && (
            <li>✓ Você está no meio do caminho! Foco nos tópicos avançados.</li>
          )}
          {stats.overallProgress >= 75 && stats.overallProgress < 100 && (
            <li>✓ Quase lá! Você está prestes a dominar toda a matemática para engenharia.</li>
          )}
          {stats.overallProgress === 100 && (
            <li>✓ Parabéns! Você completou todo o curso!</li>
          )}
          <li>✓ Resolva mais exercícios para consolidar seu aprendizado.</li>
          <li>✓ Use a calculadora para praticar cálculos complexos.</li>
          <li>✓ Consulte o glossário sempre que tiver dúvidas sobre termos.</li>
        </ul>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: string;
  title: string;
  value: number | string;
  total: number | string;
  color: 'blue' | 'green' | 'orange' | 'red';
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, total, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    red: 'bg-red-50 border-red-200 text-red-700',
  };

  return (
    <div className={`rounded-lg border-2 p-6 ${colorClasses[color]}`}>
      <div className="text-4xl mb-2">{icon}</div>
      <p className="text-sm font-medium opacity-75">{title}</p>
      <p className="text-3xl font-bold">
        {value}
        <span className="text-lg opacity-50 ml-1">/ {total}</span>
      </p>
    </div>
  );
};
