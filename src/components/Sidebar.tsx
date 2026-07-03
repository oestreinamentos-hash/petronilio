import React, { useState } from 'react';
import lessonsData from '../data/lessons.json';

interface SidebarProps {
  onSelectModule: (moduleId: string) => void;
  onSelectLesson: (lessonId: string, moduleId: string) => void;
  selectedModule: string | null;
  selectedLesson: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onSelectModule,
  onSelectLesson,
  selectedModule,
  selectedLesson,
}) => {
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  const toggleModule = (moduleId: string) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
    onSelectModule(moduleId);
  };

  return (
    <aside className="w-64 bg-white shadow-lg overflow-y-auto h-screen">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-600">📐 MathEng</h1>
        <p className="text-sm text-gray-600 mt-1">Aprenda Matemática para Engenharia</p>
      </div>

      <nav className="p-4">
        {lessonsData.modules.map((module) => (
          <div key={module.id} className="mb-2">
            <button
              onClick={() => toggleModule(module.id)}
              className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${
                selectedModule === module.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{module.title === 'Fundamentos Essenciais' ? '🔢' : 
                                      module.title === 'Álgebra Fundamental' ? '📝' :
                                      module.title === 'Trigonometria' ? '📐' :
                                      module.title === 'Cálculo' ? '∫' :
                                      module.title === 'Engenharia Mecânica' ? '⚙️' : '📚'}</span>
              {module.title}
            </button>

            {expandedModule === module.id && (
              <div className="ml-4 mt-2 space-y-1">
                {module.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => onSelectLesson(lesson.id, module.id)}
                    className={`w-full text-left px-4 py-2 rounded text-sm transition-colors ${
                      selectedLesson === lesson.id
                        ? 'bg-blue-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {lesson.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200 mt-4">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">
            💡 <strong>Dica:</strong> Comece pelos fundamentos e progrida gradualmente!
          </p>
        </div>
      </div>
    </aside>
  );
};
