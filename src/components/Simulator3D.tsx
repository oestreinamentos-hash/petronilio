import React, { useState } from 'react';
import { Viewer3D } from './Viewer3D';
import { StressAnalysis } from './StressAnalysis';
import models3dData from '../data/models3d.json';

type SimulatorTab = 'viewer' | 'analysis' | 'report';

export const Simulator3D: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState('beam_simple');
  const [selectedMaterial, setSelectedMaterial] = useState('steel');
  const [selectedLoadType, setSelectedLoadType] = useState('tension');
  const [loadForce, setLoadForce] = useState(100);
  const [showResults, setShowResults] = useState(false);
  const [analysisType, setAnalysisType] = useState('static');
  const [activeTab, setActiveTab] = useState<SimulatorTab>('viewer');

  const currentModel = models3dData.models.find((m) => m.id === selectedModel);
  const currentMaterial = models3dData.materials.find((m) => m.id === selectedMaterial);
  const currentLoadCase = models3dData.loadCases.find((l) => l.id === selectedLoadType);

  const handleCalculate = () => {
    setShowResults(true);
    setActiveTab('analysis');
  };

  const handleExport = () => {
    const report = {
      model: currentModel?.name,
      material: currentMaterial?.name,
      loadType: currentLoadCase?.name,
      loadForce: loadForce,
      analysisType: analysisType,
      timestamp: new Date().toISOString(),
      materialProperties: {
        density: currentMaterial?.density,
        youngsModulus: currentMaterial?.youngsModulus,
        yieldStrength: currentMaterial?.yieldStrength,
      },
    };

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2)));
    element.setAttribute('download', `relatorio_simulacao_${Date.now()}.json`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleReset = () => {
    setSelectedModel('beam_simple');
    setSelectedMaterial('steel');
    setSelectedLoadType('tension');
    setLoadForce(100);
    setShowResults(false);
    setAnalysisType('static');
    setActiveTab('viewer');
  };

  return (
    <div className="h-full flex flex-col bg-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 p-4">
        <h1 className="text-3xl font-bold text-gray-900">🏗️ Simulador 3D de Engenharia</h1>
        <p className="text-gray-600 mt-1">Projete, simule e analise componentes de engenharia com resultados visuais tipo SolidWorks</p>
      </div>

      {/* Conteúdo Principal */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden">
        {/* Painel de Controle */}
        <div className="w-80 bg-white rounded-lg shadow-lg overflow-y-auto p-6 space-y-6">
          {/* Seleção de Modelo */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">📦 Modelo</h3>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {models3dData.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.thumbnail} {model.name}
                </option>
              ))}
            </select>
            {currentModel && (
              <p className="text-sm text-gray-600 mt-2">{currentModel.description}</p>
            )}
          </div>

          {/* Seleção de Material */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">⚙️ Material</h3>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {models3dData.materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name}
                </option>
              ))}
            </select>
            {currentMaterial && (
              <div className="text-sm text-gray-600 mt-2 space-y-1 bg-gray-50 p-3 rounded">
                <p><strong>Densidade:</strong> {currentMaterial.density} kg/m³</p>
                <p><strong>Módulo Young:</strong> {currentMaterial.youngsModulus} MPa</p>
                <p><strong>Limite Escoamento:</strong> {currentMaterial.yieldStrength} MPa</p>
                <p><strong>Resistência Tração:</strong> {currentMaterial.tensileStrength} MPa</p>
              </div>
            )}
          </div>

          {/* Tipo de Carregamento */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">📊 Tipo de Carregamento</h3>
            <select
              value={selectedLoadType}
              onChange={(e) => setSelectedLoadType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {models3dData.loadCases.map((loadCase) => (
                <option key={loadCase.id} value={loadCase.id}>
                  {loadCase.icon} {loadCase.name}
                </option>
              ))}
            </select>
            {currentLoadCase && (
              <p className="text-sm text-gray-600 mt-2">{currentLoadCase.description}</p>
            )}
          </div>

          {/* Magnitude da Força */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">💪 Força Aplicada</h3>
            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={loadForce}
                onChange={(e) => setLoadForce(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-blue-600">{loadForce}</span>
                <span className="text-sm text-gray-600">N</span>
              </div>
            </div>
          </div>

          {/* Tipo de Análise */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-3">🔬 Tipo de Análise</h3>
            <div className="space-y-2">
              {models3dData.analysisTypes.map((analysis) => (
                <label key={analysis.id} className="flex items-center p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="analysis"
                    value={analysis.id}
                    checked={analysisType === analysis.id}
                    onChange={(e) => setAnalysisType(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="ml-3">
                    <span className="text-lg">{analysis.icon}</span>
                    <span className="ml-2 font-medium text-gray-700">{analysis.name}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="space-y-2 pt-4 border-t border-gray-200">
            <button
              onClick={handleCalculate}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              ▶️ Executar Simulação
            </button>
            <button
              onClick={handleExport}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              📥 Exportar Relatório
            </button>
            <button
              onClick={handleReset}
              className="w-full px-4 py-2 bg-gray-400 text-white rounded-lg font-semibold hover:bg-gray-500 transition-colors"
            >
              🔄 Resetar
            </button>
          </div>
        </div>

        {/* Área Principal */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Tabs */}
          <div className="flex gap-2 bg-white rounded-lg shadow-sm p-2">
            <button
              onClick={() => setActiveTab('viewer')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'viewer'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              📐 Visualizador 3D
            </button>
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'analysis'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              📊 Análise de Tensão
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'report'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              📄 Relatório
            </button>
          </div>

          {/* Conteúdo das Tabs */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'viewer' && (
              <Viewer3D
                modelType={selectedModel}
                material={selectedMaterial}
                loadForce={loadForce}
                loadType={selectedLoadType}
              />
            )}

            {activeTab === 'analysis' && showResults && (
              <div className="bg-white rounded-lg shadow-lg p-6 overflow-y-auto">
                <StressAnalysis
                  force={loadForce}
                  material={selectedMaterial}
                  modelType={selectedModel}
                />
              </div>
            )}

            {activeTab === 'analysis' && !showResults && (
              <div className="bg-white rounded-lg shadow-lg p-8 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-2xl text-gray-500 mb-4">📊 Clique em "Executar Simulação" para ver a análise</p>
                  <p className="text-gray-400">Os resultados de tensão e deformação aparecerão aqui</p>
                </div>
              </div>
            )}

            {activeTab === 'report' && showResults && (
              <div className="bg-white rounded-lg shadow-lg p-6 overflow-y-auto">
                <ReportView
                  model={currentModel}
                  material={currentMaterial}
                  loadCase={currentLoadCase}
                  loadForce={loadForce}
                  analysisType={analysisType}
                />
              </div>
            )}

            {activeTab === 'report' && !showResults && (
              <div className="bg-white rounded-lg shadow-lg p-8 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-2xl text-gray-500 mb-4">📄 Relatório não disponível</p>
                  <p className="text-gray-400">Execute uma simulação para gerar o relatório</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ReportViewProps {
  model: any;
  material: any;
  loadCase: any;
  loadForce: number;
  analysisType: string;
}

const ReportView: React.FC<ReportViewProps> = ({
  model,
  material,
  loadCase,
  loadForce,
  analysisType,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Relatório de Simulação</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Modelo</p>
            <p className="text-lg font-semibold text-gray-900">{model?.name}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Material</p>
            <p className="text-lg font-semibold text-gray-900">{material?.name}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Tipo de Carregamento</p>
            <p className="text-lg font-semibold text-gray-900">{loadCase?.name}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Força Aplicada</p>
            <p className="text-lg font-semibold text-gray-900">{loadForce} N</p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
        <h3 className="font-bold text-blue-900 mb-2">💾 Exportar Relatório</h3>
        <p className="text-blue-800 text-sm">Use o botão "Exportar Relatório" no painel de controle para salvar os resultados em JSON</p>
      </div>
    </div>
  );
};
