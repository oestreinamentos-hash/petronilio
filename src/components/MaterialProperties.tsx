import React, { useState } from 'react';
import models3dData from '../data/models3d.json';

interface MaterialData {
  id: string;
  name: string;
  density: number;
  youngsModulus: number;
  poissonRatio: number;
  yieldStrength: number;
  tensileStrength: number;
  color: string;
  category: string;
}

interface CalculationResult {
  stress: number;
  strain: number;
  deformation: number;
  safetyFactor: number;
  mass: number;
  weight: number;
}

export const MaterialProperties: React.FC = () => {
  const [selectedMaterial, setSelectedMaterial] = useState('steel');
  const [force, setForce] = useState(1000);
  const [area, setArea] = useState(5000);
  const [length, setLength] = useState(100);
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareMaterial, setCompareMaterial] = useState('aluminum');

  const currentMaterial = models3dData.materials.find((m) => m.id === selectedMaterial) as MaterialData;
  const comparisonMaterial = models3dData.materials.find((m) => m.id === compareMaterial) as MaterialData;

  const calculateProperties = () => {
    if (!currentMaterial) return;

    const stress = force / area;
    const strain = stress / currentMaterial.youngsModulus;
    const deformation = strain * length;
    const safetyFactor = currentMaterial.yieldStrength / (stress + 0.01);
    const volume = (area * length) / 1e9; // Converter para cm³
    const mass = volume * currentMaterial.density;
    const weight = mass * 9.81;

    setResults({
      stress: Math.max(0, stress),
      strain: Math.max(0, strain),
      deformation: Math.max(0, deformation),
      safetyFactor: Math.max(0.1, safetyFactor),
      mass,
      weight,
    });
  };

  React.useEffect(() => {
    calculateProperties();
  }, [selectedMaterial, force, area, length]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">⚙️ Propriedades de Materiais</h2>
        <p className="text-gray-600">Explore propriedades de materiais e calcule comportamento sob carga</p>
      </div>

      {/* Controles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Seleção de Material */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Selecione Material</h3>
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
          >
            {models3dData.materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name} - {material.category}
              </option>
            ))}
          </select>

          {currentMaterial && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded border-2 border-gray-300"
                  style={{ backgroundColor: currentMaterial.color }}
                />
                <span className="font-semibold text-gray-900">{currentMaterial.name}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Categoria:</span>
                  <span className="font-semibold">{currentMaterial.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Densidade:</span>
                  <span className="font-semibold">{currentMaterial.density} kg/m³</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Módulo Young:</span>
                  <span className="font-semibold">{currentMaterial.youngsModulus} MPa</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Coef. Poisson:</span>
                  <span className="font-semibold">{currentMaterial.poissonRatio}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Parâmetros de Cálculo */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Parâmetros de Cálculo</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Força Aplicada (N)
              </label>
              <input
                type="number"
                value={force}
                onChange={(e) => setForce(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="range"
                min="0"
                max="10000"
                step="100"
                value={force}
                onChange={(e) => setForce(Number(e.target.value))}
                className="w-full mt-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Área de Seção (mm²)
              </label>
              <input
                type="number"
                value={area}
                onChange={(e) => setArea(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comprimento (mm)
              </label>
              <input
                type="number"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Resultados */}
      {results && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Resultados de Cálculo</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <ResultCard
              title="Tensão"
              value={results.stress.toFixed(2)}
              unit="MPa"
              icon="📈"
            />
            <ResultCard
              title="Deformação Unitária"
              value={(results.strain * 1000).toFixed(4)}
              unit="‰"
              icon="📉"
            />
            <ResultCard
              title="Deformação Total"
              value={results.deformation.toFixed(3)}
              unit="mm"
              icon="📏"
            />
            <ResultCard
              title="Fator de Segurança"
              value={results.safetyFactor.toFixed(2)}
              unit="FS"
              icon="🛡️"
            />
            <ResultCard
              title="Massa"
              value={results.mass.toFixed(2)}
              unit="kg"
              icon="⚖️"
            />
            <ResultCard
              title="Peso"
              value={results.weight.toFixed(2)}
              unit="N"
              icon="⬇️"
            />
          </div>
        </div>
      )}

      {/* Comparação de Materiais */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">🔄 Comparar Materiais</h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={compareMode}
              onChange={(e) => setCompareMode(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm text-gray-700">Ativar comparação</span>
          </label>
        </div>

        {compareMode && comparisonMaterial && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Material 1 */}
            <div className="border-2 border-blue-200 rounded-lg p-4">
              <h4 className="font-bold text-blue-900 mb-3">{currentMaterial?.name}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Tensão:</span>
                  <span className="font-semibold">{results?.stress.toFixed(2)} MPa</span>
                </div>
                <div className="flex justify-between">
                  <span>Fator Segurança:</span>
                  <span className="font-semibold">{results?.safetyFactor.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Massa:</span>
                  <span className="font-semibold">{results?.mass.toFixed(2)} kg</span>
                </div>
                <div className="flex justify-between">
                  <span>Custo Relativo:</span>
                  <span className="font-semibold">1.0x</span>
                </div>
              </div>
            </div>

            {/* Material 2 */}
            <div className="border-2 border-green-200 rounded-lg p-4">
              <h4 className="font-bold text-green-900 mb-3">{comparisonMaterial.name}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Tensão:</span>
                  <span className="font-semibold">
                    {(force / area / comparisonMaterial.youngsModulus * comparisonMaterial.youngsModulus).toFixed(2)} MPa
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Fator Segurança:</span>
                  <span className="font-semibold">
                    {(comparisonMaterial.yieldStrength / (force / area + 0.01)).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Massa:</span>
                  <span className="font-semibold">
                    {((area * length / 1e9) * comparisonMaterial.density).toFixed(2)} kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Custo Relativo:</span>
                  <span className="font-semibold">
                    {(comparisonMaterial.density / (currentMaterial?.density || 1)).toFixed(2)}x
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {compareMode && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
              Comparar com:
            </label>
            <select
              value={compareMaterial}
              onChange={(e) => setCompareMaterial(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {models3dData.materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tabela de Propriedades */}
      <div className="bg-white rounded-lg shadow-lg p-6 overflow-x-auto">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📋 Tabela de Propriedades</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left py-2 px-3 font-bold text-gray-900">Material</th>
              <th className="text-right py-2 px-3 font-bold text-gray-900">Densidade</th>
              <th className="text-right py-2 px-3 font-bold text-gray-900">Módulo Young</th>
              <th className="text-right py-2 px-3 font-bold text-gray-900">Limite Escoamento</th>
              <th className="text-right py-2 px-3 font-bold text-gray-900">Resistência Tração</th>
            </tr>
          </thead>
          <tbody>
            {models3dData.materials.map((material) => (
              <tr
                key={material.id}
                className={`border-b ${
                  material.id === selectedMaterial ? 'bg-blue-50' : 'hover:bg-gray-50'
                }`}
              >
                <td className="py-2 px-3 font-medium text-gray-900">{material.name}</td>
                <td className="text-right py-2 px-3 text-gray-700">{material.density}</td>
                <td className="text-right py-2 px-3 text-gray-700">{material.youngsModulus}</td>
                <td className="text-right py-2 px-3 text-gray-700">{material.yieldStrength}</td>
                <td className="text-right py-2 px-3 text-gray-700">{material.tensileStrength}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface ResultCardProps {
  title: string;
  value: string;
  unit: string;
  icon: string;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, value, unit, icon }) => (
  <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200 p-4">
    <div className="text-2xl mb-2">{icon}</div>
    <p className="text-xs font-medium text-gray-600 mb-1">{title}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-xs text-gray-600 mt-1">{unit}</p>
  </div>
);
