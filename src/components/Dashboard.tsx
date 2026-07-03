import React, { useState, useEffect } from 'react';
import lessonsData from '../data/lessons.json';
import { ProgressTracker } from './ProgressTracker';

interface DashboardProps {
  completedLessons: string[];
  completedExercises: string[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  completedLessons,
  completedExercises,
}) => {
  const [stats, setStats] = useState({
    totalLessons: 0,
    totalExercises: 0,
    completionPercentage: 0,
    studyTime: 0,
  });

  useEffect(() => {
    const totalLessons = lessonsData.modules.reduce(
      (sum, module) => sum + module.lessons.length,
      0
    );
    const completionPercentage = Math.round(
      (completedLessons.length / totalLessons) * 100
    );

    setStats({
      totalLessons,
      totalExercises: completedExercises.length,
      completionPercentage,
      studyTime: completedLessons.length * 15,
    });
  }, [completedLessons, completedExercises]);

  const handleLessonComplete = (lessonId: string) => {
    console.log('Lição completada:', lessonId);
  };

  const handleExerciseComplete = (exerciseId: string) => {
    console.log('Exercício completado:', exerciseId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Seu Dashboard</h1>
        <p className="text-gray-600">
          Bem-vindo! Aqui você pode acompanhar seu progresso no aprendizado de matemática para
          engenharia.
        </p>
      </div>

      {/* Progresso Tracker */}
      <ProgressTracker
        completedLessons={completedLessons}
        completedExercises={completedExercises}
        onLessonComplete={handleLessonComplete}
        onExerciseComplete={handleExerciseComplete}
      />

      {/* Dicas de Estudo */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">📖 Dicas para Aprender Melhor</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <TipCard
            icon="🎯"
            title="Defina Metas"
            description="Estabeleça objetivos claros para cada semana de estudo. Isso ajuda a manter o foco e a motivação."
          />
          <TipCard
            icon="⏰"
            title="Estude Regularmente"
            description="Dedique 30-60 minutos por dia ao estudo. Consistência é mais importante que intensidade."
          />
          <TipCard
            icon="✍️"
            title="Pratique Exercícios"
            description="Resolva muitos exercícios para consolidar o aprendizado. A prática leva à perfeição!"
          />
          <TipCard
            icon="🤔"
            title="Entenda Conceitos"
            description="Não apenas decore fórmulas. Entenda o 'por quê' por trás de cada conceito matemático."
          />
          <TipCard
            icon="📝"
            title="Faça Anotações"
            description="Escreva resumos e anotações enquanto estuda. Isso ajuda a fixar o aprendizado."
          />
          <TipCard
            icon="💬"
            title="Tire Dúvidas"
            description="Use o glossário e revise as lições sempre que tiver dúvidas. Não deixe lacunas no aprendizado."
          />
        </div>
      </div>

      {/* Recursos Úteis */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">🛠️ Recursos Disponíveis</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ResourceCard
            icon="📚"
            title="Lições Interativas"
            description="Aprenda novos conceitos com explicações claras e exemplos práticos."
            link="Ir para Lições"
          />
          <ResourceCard
            icon="🧮"
            title="Calculadoras"
            description="Use calculadoras científicas e avançadas para praticar cálculos complexos."
            link="Ir para Ferramentas"
          />
          <ResourceCard
            icon="📊"
            title="Visualizações"
            description="Veja gráficos e plotagens de funções para entender melhor os conceitos."
            link="Ir para Gráficos"
          />
          <ResourceCard
            icon="📖"
            title="Glossário"
            description="Consulte definições de termos matemáticos e técnicos sempre que precisar."
            link="Ir para Glossário"
          />
          <ResourceCard
            icon="✅"
            title="Exercícios"
            description="Resolva exercícios práticos para consolidar seu aprendizado em cada tópico."
            link="Ir para Exercícios"
          />
          <ResourceCard
            icon="🏆"
            title="Conquistas"
            description="Desbloqueie conquistas conforme progride no curso e alcança marcos importantes."
            link="Ver Conquistas"
          />
        </div>
      </div>
    </div>
  );
};

interface TipCardProps {
  icon: string;
  title: string;
  description: string;
}

const TipCard: React.FC<TipCardProps> = ({ icon, title, description }) => (
  <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 border-l-4 border-blue-500">
    <div className="text-3xl mb-3">{icon}</div>
    <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-700 text-sm">{description}</p>
  </div>
);

interface ResourceCardProps {
  icon: string;
  title: string;
  description: string;
  link: string;
}

const ResourceCard: React.FC<ResourceCardProps> = ({ icon, title, description, link }) => (
  <div className="bg-white rounded-lg border-2 border-gray-200 p-6 hover:shadow-lg transition-shadow">
    <div className="text-4xl mb-3">{icon}</div>
    <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-700 text-sm mb-4">{description}</p>
    <button className="text-blue-600 font-semibold hover:text-blue-700 text-sm">
      {link} →
    </button>
  </div>
);
