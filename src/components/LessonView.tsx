import React, { useState } from 'react';
import lessonsData from '../data/lessons.json';
import exercisesData from '../data/exercises.json';

interface LessonViewProps {
  lessonId: string;
  moduleId: string;
}

export const LessonView: React.FC<LessonViewProps> = ({ lessonId, moduleId }) => {
  const [showExercises, setShowExercises] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  const module = lessonsData.modules.find((m) => m.id === moduleId);
  const lesson = module?.lessons.find((l) => l.id === lessonId);
  const lessonExercises = exercisesData.exercises.filter(
    (ex) => ex.lessonId === lessonId
  );

  if (!lesson) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Selecione uma lição para começar</p>
      </div>
    );
  }

  const handleExerciseComplete = (exerciseId: string) => {
    setCompletedExercises([...completedExercises, exerciseId]);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto p-8">
        {/* Header da Lição */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">📚</span>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{lesson.title}</h1>
              <p className="text-gray-600 mt-1">
                ⏱️ {lesson.duration} minutos | Dificuldade: {'⭐'.repeat(lesson.difficulty)}
              </p>
            </div>
          </div>
        </div>

        {/* Conteúdo da Lição */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="prose prose-lg max-w-none">
            {lesson.content.split('\n').map((line, idx) => {
              if (line.startsWith('# ')) {
                return (
                  <h2 key={idx} className="text-3xl font-bold text-gray-900 mt-6 mb-4">
                    {line.replace('# ', '')}
                  </h2>
                );
              }
              if (line.startsWith('## ')) {
                return (
                  <h3 key={idx} className="text-2xl font-semibold text-gray-800 mt-5 mb-3">
                    {line.replace('## ', '')}
                  </h3>
                );
              }
              if (line.startsWith('### ')) {
                return (
                  <h4 key={idx} className="text-xl font-semibold text-gray-700 mt-4 mb-2">
                    {line.replace('### ', '')}
                  </h4>
                );
              }
              if (line.startsWith('- ')) {
                return (
                  <li key={idx} className="ml-6 text-gray-700 mb-2">
                    {line.replace('- ', '')}
                  </li>
                );
              }
              if (line.startsWith('**') && line.endsWith('**')) {
                return (
                  <p key={idx} className="text-gray-700 mb-4 font-semibold">
                    {line.replace(/\*\*/g, '')}
                  </p>
                );
              }
              if (line.trim()) {
                return (
                  <p key={idx} className="text-gray-700 mb-4 leading-relaxed">
                    {line}
                  </p>
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Exemplos */}
        {lesson.examples && lesson.examples.length > 0 && (
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">📝 Exemplos Práticos</h3>
            <div className="grid gap-4">
              {lesson.examples.map((example, idx) => (
                <div key={idx} className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-6">
                  <h4 className="font-semibold text-blue-900 mb-2">{example.title}</h4>
                  <p className="text-gray-700 mb-3">{example.description}</p>
                  <div className="bg-white rounded p-4 mb-3 font-mono text-lg text-blue-600">
                    {example.calculation}
                  </div>
                  <p className="text-gray-600 italic">{example.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botão de Exercícios */}
        <div className="mb-8">
          <button
            onClick={() => setShowExercises(!showExercises)}
            className="btn-primary w-full py-3 text-lg"
          >
            {showExercises ? '✕ Fechar Exercícios' : '✓ Ver Exercícios'}
          </button>
        </div>

        {/* Exercícios */}
        {showExercises && lessonExercises.length > 0 && (
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">🎯 Exercícios</h3>
            <div className="space-y-6">
              {lessonExercises.map((exercise, idx) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  index={idx + 1}
                  isCompleted={completedExercises.includes(exercise.id)}
                  onComplete={() => handleExerciseComplete(exercise.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Rodapé */}
        <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-6 mt-8">
          <p className="text-green-900">
            ✅ <strong>Parabéns!</strong> Você completou esta lição. Continue aprendendo!
          </p>
        </div>
      </div>
    </div>
  );
};

interface ExerciseCardProps {
  exercise: any;
  index: number;
  isCompleted: boolean;
  onComplete: () => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  index,
  isCompleted,
  onComplete,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleSubmit = () => {
    if (selectedAnswer === exercise.correctAnswer) {
      onComplete();
      setShowExplanation(true);
    } else {
      setShowExplanation(true);
    }
  };

  const isCorrect = selectedAnswer === exercise.correctAnswer;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
          {index}
        </div>
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">{exercise.question}</h4>

          <div className="space-y-3 mb-6">
            {exercise.options.map((option: string, optIdx: number) => (
              <label
                key={optIdx}
                className="flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors"
                style={{
                  borderColor:
                    selectedAnswer === option
                      ? isCorrect
                        ? '#10b981'
                        : '#ef4444'
                      : '#e5e7eb',
                  backgroundColor:
                    selectedAnswer === option
                      ? isCorrect
                        ? '#ecfdf5'
                        : '#fef2f2'
                      : '#f9fafb',
                }}
              >
                <input
                  type="radio"
                  name={`exercise-${exercise.id}`}
                  value={option}
                  checked={selectedAnswer === option}
                  onChange={() => setSelectedAnswer(option)}
                  className="w-4 h-4"
                />
                <span className="ml-3 text-gray-700">{option}</span>
              </label>
            ))}
          </div>

          {selectedAnswer && !showExplanation && (
            <button onClick={handleSubmit} className="btn-success">
              Verificar Resposta
            </button>
          )}

          {showExplanation && (
            <div
              className={`rounded-lg p-4 ${
                isCorrect
                  ? 'bg-green-50 border-l-4 border-green-500'
                  : 'bg-red-50 border-l-4 border-red-500'
              }`}
            >
              <p className={`font-semibold mb-2 ${isCorrect ? 'text-green-900' : 'text-red-900'}`}>
                {isCorrect ? '✅ Correto!' : '❌ Incorreto'}
              </p>
              <p className="text-gray-700 mb-3">{exercise.explanation}</p>
              <button
                onClick={() => {
                  setSelectedAnswer(null);
                  setShowExplanation(false);
                }}
                className="btn-secondary"
              >
                Tentar Novamente
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
