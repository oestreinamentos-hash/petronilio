import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { LessonView } from './components/LessonView';
import { Calculator } from './components/Calculator';
import { AdvancedCalculator } from './components/AdvancedCalculator';
import { GraphViewer } from './components/GraphViewer';
import { FunctionPlotter } from './components/FunctionPlotter';
import { Simulator3D } from './components/Simulator3D';
import { MaterialProperties } from './components/MaterialProperties';
import { Dashboard } from './components/Dashboard';
import { Glossary } from './components/Glossary';
import { AdvancedViewer3D } from './components/AdvancedViewer3D';
import { CADImporter } from './components/CADImporter';
import { AdvancedFEAAnalysis } from './components/AdvancedFEAAnalysis';
import { GeometryEditor } from './components/GeometryEditor';
import { DynamicSimulation } from './components/DynamicSimulation';
import './App.css';

type ViewType = 'dashboard' | 'lesson' | 'tools' | 'glossary' | 'simulator3d' | 'materials' | 'advanced3d';
type ToolTab = 'calculator' | 'advanced' | 'graphs' | 'plotter';

interface SimulationState {
  modelType: string;
  materialName: string;
  loadType: string;
  forceValue: number;
}

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ToolTab>('calculator');
  const [simulationState, setSimulationState] = useState<SimulationState>({
    modelType: 'viga',
    materialName: 'aco',
    loadType: 'tracao',
    forceValue: 500,
  });

  const handleSelectModule = (moduleId: string) => {
    setSelectedModule(moduleId);
    setCurrentView('lesson');
  };

  const handleSelectLesson = (lessonId: string, moduleId: string) => {
    setSelectedLesson(lessonId);
    setSelectedModule(moduleId);
    setCurrentView('lesson');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar
        onSelectModule={handleSelectModule}
        onSelectLesson={handleSelectLesson}
        selectedModule={selectedModule}
        selectedLesson={selectedLesson}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4 flex items-center justify-between flex-wrap gap-2">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                📊 Dashboard
              </button>
              <button
                onClick={() => setCurrentView('lesson')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'lesson'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                📚 Lições
              </button>
              <button
                onClick={() => setCurrentView('tools')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'tools'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                🛠️ Ferramentas
              </button>
              <button
                onClick={() => setCurrentView('simulator3d')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'simulator3d'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                🏗️ Simulador 3D
              </button>
              <button
                onClick={() => setCurrentView('materials')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'materials'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                ⚙️ Materiais
              </button>
              <button
                onClick={() => setCurrentView('glossary')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'glossary'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                📖 Glossário
              </button>
              <button
                onClick={() => setCurrentView('advanced3d')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'advanced3d'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                🚀 3D Profissional
              </button>
            </div>
            <div className="text-sm text-gray-600">
              Lições: {completedLessons.length} | Exercícios: {completedExercises.length}
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {currentView === 'dashboard' && (
            <div className="overflow-y-auto h-full p-8">
              <Dashboard
                completedLessons={completedLessons}
                completedExercises={completedExercises}
              />
            </div>
          )}

          {currentView === 'lesson' && selectedModule && selectedLesson ? (
            <LessonView lessonId={selectedLesson} moduleId={selectedModule} />
          ) : currentView === 'lesson' ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-2xl text-gray-500 mb-4">📚 Selecione uma lição para começar</p>
                <p className="text-gray-400">Clique em um módulo na barra lateral</p>
              </div>
            </div>
          ) : null}

          {currentView === 'tools' && (
            <div className="flex flex-col h-full p-6 overflow-hidden">
              {/* Tab Navigation */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {(
                  [
                    { id: 'calculator', label: '🧮 Calculadora' },
                    { id: 'advanced', label: '🔬 Avançada' },
                    { id: 'graphs', label: '📊 Gráficos' },
                    { id: 'plotter', label: '📈 Plotter' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-hidden">
                {activeTab === 'calculator' && <Calculator />}
                {activeTab === 'advanced' && <AdvancedCalculator />}
                {activeTab === 'graphs' && <GraphViewer />}
                {activeTab === 'plotter' && <FunctionPlotter />}
              </div>
            </div>
          )}

          {currentView === 'simulator3d' && (
            <Simulator3D />
          )}

          {currentView === 'materials' && (
            <div className="overflow-y-auto h-full p-8">
              <MaterialProperties />
            </div>
          )}

          {currentView === 'glossary' && (
            <div className="overflow-y-auto h-full p-8">
              <Glossary />
            </div>
          )}

          {currentView === 'advanced3d' && (
            <div className="overflow-y-auto h-full p-8 space-y-6">
              <h1 className="text-4xl font-bold text-gray-900">🚀 Simulador 3D Profissional</h1>
              
              <div className="bg-white rounded-lg shadow p-6 space-y-6">
                {/* Controles de Simulação */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Modelo:</label>
                    <select 
                      value={simulationState.modelType}
                      onChange={(e) => setSimulationState({...simulationState, modelType: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                    >
                      <option value="viga">Viga</option>
                      <option value="cilindro">Cilindro</option>
                      <option value="esfera">Esfera</option>
                      <option value="placa">Placa</option>
                      <option value="cone">Cone</option>
                      <option value="toro">Toro</option>
                      <option value="tubo">Tubo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Material:</label>
                    <select 
                      value={simulationState.materialName}
                      onChange={(e) => setSimulationState({...simulationState, materialName: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                    >
                      <option value="aco">Aço Carbono</option>
                      <option value="aluminio">Alumínio</option>
                      <option value="titanio">Titânio</option>
                      <option value="cobre">Cobre</option>
                      <option value="plastico">Plástico</option>
                      <option value="concreto">Concreto</option>
                      <option value="vidro">Vidro</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Carregamento:</label>
                    <select 
                      value={simulationState.loadType}
                      onChange={(e) => setSimulationState({...simulationState, loadType: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                    >
                      <option value="tracao">Tração</option>
                      <option value="compressao">Compressão</option>
                      <option value="flexao">Flexão</option>
                      <option value="torcao">Torção</option>
                      <option value="cisalhamento">Cisalhamento</option>
                      <option value="pressao">Pressão</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Força (N):</label>
                    <input 
                      type="range"
                      min="0"
                      max="1000"
                      value={simulationState.forceValue}
                      onChange={(e) => setSimulationState({...simulationState, forceValue: parseFloat(e.target.value)})}
                      className="w-full"
                    />
                    <p className="text-sm text-gray-600 mt-1">{simulationState.forceValue.toFixed(0)} N</p>
                  </div>
                </div>

                {/* Visualizador 3D Avançado */}
                <div className="bg-gray-900 rounded-lg overflow-hidden" style={{ height: '600px' }}>
                  <AdvancedViewer3D 
                    modelType={simulationState.modelType}
                    materialName={simulationState.materialName}
                    loadType={simulationState.loadType}
                    forceValue={simulationState.forceValue}
                  />
                </div>

                {/* Análise FEA */}
                <AdvancedFEAAnalysis 
                  modelType={simulationState.modelType}
                  materialName={simulationState.materialName}
                  loadType={simulationState.loadType}
                  forceValue={simulationState.forceValue}
                />

                {/* Simulação Dinâmica */}
                <DynamicSimulation 
                  modelType={simulationState.modelType}
                  materialName={simulationState.materialName}
                  forceValue={simulationState.forceValue}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
