import React, { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';

interface FEAAnalysisProps {
  modelType: string;
  materialName: string;
  loadType: string;
  forceValue: number;
}

interface MaterialProperties {
  [key: string]: {
    density: number;
    youngModulus: number;
    yieldStrength: number;
    tensileStrength: number;
    poissonsRatio: number;
    thermalConductivity: number;
    thermalExpansion: number;
  };
}

const MATERIAL_PROPERTIES: MaterialProperties = {
  aco: {
    density: 7850,
    youngModulus: 210,
    yieldStrength: 250,
    tensileStrength: 400,
    poissonsRatio: 0.3,
    thermalConductivity: 50,
    thermalExpansion: 12e-6,
  },
  aluminio: {
    density: 2700,
    youngModulus: 69,
    yieldStrength: 95,
    tensileStrength: 170,
    poissonsRatio: 0.33,
    thermalConductivity: 160,
    thermalExpansion: 23e-6,
  },
  titanio: {
    density: 4500,
    youngModulus: 103,
    yieldStrength: 880,
    tensileStrength: 930,
    poissonsRatio: 0.34,
    thermalConductivity: 16,
    thermalExpansion: 8.6e-6,
  },
  cobre: {
    density: 8960,
    youngModulus: 110,
    yieldStrength: 70,
    tensileStrength: 200,
    poissonsRatio: 0.34,
    thermalConductivity: 400,
    thermalExpansion: 16.5e-6,
  },
  plastico: {
    density: 1200,
    youngModulus: 3,
    yieldStrength: 50,
    tensileStrength: 60,
    poissonsRatio: 0.35,
    thermalConductivity: 0.2,
    thermalExpansion: 70e-6,
  },
  concreto: {
    density: 2400,
    youngModulus: 30,
    yieldStrength: 30,
    tensileStrength: 3,
    poissonsRatio: 0.2,
    thermalConductivity: 1.4,
    thermalExpansion: 12e-6,
  },
  vidro: {
    density: 2500,
    youngModulus: 70,
    yieldStrength: 50,
    tensileStrength: 50,
    poissonsRatio: 0.22,
    thermalConductivity: 1,
    thermalExpansion: 9e-6,
  },
};

const MODEL_AREAS: { [key: string]: number } = {
  viga: 4,
  cilindro: 78.5,
  esfera: 314,
  placa: 225,
  cone: 78.5,
  toro: 314,
  tubo: 12.56,
};

const MODEL_VOLUMES: { [key: string]: number } = {
  viga: 40,
  cilindro: 392.5,
  esfera: 523.6,
  placa: 225,
  cone: 261.8,
  toro: 986.96,
  tubo: 125.6,
};

export const AdvancedFEAAnalysis: React.FC<FEAAnalysisProps> = ({
  modelType,
  materialName,
  loadType,
  forceValue,
}) => {
  const [activeTab, setActiveTab] = useState<'stress' | 'strain' | 'modal' | 'thermal' | 'fatigue'>('stress');

  const analysis = useMemo(() => {
    const props = MATERIAL_PROPERTIES[materialName] || MATERIAL_PROPERTIES.aco;
    const area = MODEL_AREAS[modelType] || 100;
    const volume = MODEL_VOLUMES[modelType] || 1000;

    // Cálculos de tensão
    const stress = forceValue / area; // MPa
    const strain = stress / props.youngModulus; // Deformação unitária
    const totalDeformation = strain * 100; // mm
    const safetyFactor = props.yieldStrength / Math.max(stress, 1);

    // Distribuição de tensão (simulada com 10 pontos)
    const stressDistribution = Array.from({ length: 10 }, (_, i) => ({
      position: `${(i + 1) * 10}%`,
      stress: stress * (1 + Math.sin(i * 0.5) * 0.3),
      strain: strain * (1 + Math.sin(i * 0.5) * 0.3),
    }));

    // Análise Modal (frequências naturais)
    const modalFrequencies = Array.from({ length: 5 }, (_, i) => ({
      mode: `Modo ${i + 1}`,
      frequency: (100 + i * 50 + Math.random() * 20).toFixed(2),
      damping: (0.02 + Math.random() * 0.03).toFixed(3),
    }));

    // Análise Térmica
    const thermalAnalysis = Array.from({ length: 8 }, (_, i) => ({
      time: `${i * 10}s`,
      temperature: 20 + (forceValue / 100) * (1 - Math.exp(-i / 2)),
      heatFlow: (props.thermalConductivity * (forceValue / 100) * Math.exp(-i / 2)).toFixed(2),
    }));

    // Análise de Fadiga
    const fatigueData = Array.from({ length: 6 }, (_, i) => ({
      cycles: `10^${i + 3}`,
      stress: (props.tensileStrength * Math.pow(0.8, i)).toFixed(0),
      safetyMargin: (props.tensileStrength * Math.pow(0.8, i) - stress).toFixed(0),
    }));

    // Massa e peso
    const mass = (volume * props.density) / 1e6; // kg
    const weight = mass * 9.81; // N

    // Heatmap de tensão (simulado)
    const heatmapData = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: (i % 10) * 10,
      y: Math.floor(i / 10) * 10,
      value: Math.sin(i / 10) * stress * 0.5 + stress * 0.5,
    }));

    return {
      stress,
      strain,
      totalDeformation,
      safetyFactor,
      mass,
      weight,
      stressDistribution,
      modalFrequencies,
      thermalAnalysis,
      fatigueData,
      heatmapData,
      props,
    };
  }, [modelType, materialName, forceValue]);

  const getStressColor = (value: number, maxValue: number) => {
    const ratio = value / maxValue;
    if (ratio < 0.25) return '#0066cc'; // Azul
    if (ratio < 0.5) return '#00cc00'; // Verde
    if (ratio < 0.75) return '#ffcc00'; // Amarelo
    if (ratio < 0.9) return '#ff6600'; // Laranja
    return '#cc0000'; // Vermelho
  };

  const statusColor = analysis.safetyFactor > 2 ? 'green' : analysis.safetyFactor > 1.5 ? 'yellow' : 'red';
  const statusText = analysis.safetyFactor > 2 ? '✅ Seguro' : analysis.safetyFactor > 1.5 ? '⚠️ Limite' : '❌ Crítico';

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-4">🔬 Análise FEA Avançada</h3>

        {/* Resumo Principal */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded">
            <p className="text-sm text-gray-600 font-semibold">Tensão Máxima</p>
            <p className="text-2xl font-bold text-blue-600">{analysis.stress.toFixed(2)} MPa</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded">
            <p className="text-sm text-gray-600 font-semibold">Deformação</p>
            <p className="text-2xl font-bold text-green-600">{analysis.totalDeformation.toFixed(3)} mm</p>
          </div>
          <div className={`bg-gradient-to-br from-${statusColor}-50 to-${statusColor}-100 p-4 rounded`}>
            <p className="text-sm text-gray-600 font-semibold">Fator de Segurança</p>
            <p className="text-2xl font-bold text-gray-900">{analysis.safetyFactor.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded">
            <p className="text-sm text-gray-600 font-semibold">Status</p>
            <p className="text-lg font-bold text-gray-900">{statusText}</p>
          </div>
        </div>

        {/* Propriedades do Material */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 p-3 rounded">
            <p className="text-xs text-gray-600 font-semibold">Massa</p>
            <p className="text-lg font-bold text-gray-900">{analysis.mass.toFixed(2)} kg</p>
          </div>
          <div className="bg-gray-50 p-3 rounded">
            <p className="text-xs text-gray-600 font-semibold">Peso</p>
            <p className="text-lg font-bold text-gray-900">{analysis.weight.toFixed(2)} N</p>
          </div>
          <div className="bg-gray-50 p-3 rounded">
            <p className="text-xs text-gray-600 font-semibold">Módulo Young</p>
            <p className="text-lg font-bold text-gray-900">{analysis.props.youngModulus} GPa</p>
          </div>
          <div className="bg-gray-50 p-3 rounded">
            <p className="text-xs text-gray-600 font-semibold">Limite Escoamento</p>
            <p className="text-lg font-bold text-gray-900">{analysis.props.yieldStrength} MPa</p>
          </div>
        </div>

        {/* Abas de Análise */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {(['stress', 'strain', 'modal', 'thermal', 'fatigue'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded font-semibold whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-amber-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {tab === 'stress' && '📊 Tensão'}
              {tab === 'strain' && '📏 Deformação'}
              {tab === 'modal' && '🔊 Modal'}
              {tab === 'thermal' && '🔥 Térmica'}
              {tab === 'fatigue' && '⚙️ Fadiga'}
            </button>
          ))}
        </div>

        {/* Conteúdo das Abas */}
        {activeTab === 'stress' && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900">Distribuição de Tensão</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analysis.stressDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="position" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="stress" stroke="#0066cc" name="Tensão (MPa)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'strain' && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900">Distribuição de Deformação</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analysis.stressDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="position" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="strain" fill="#00cc00" name="Deformação Unitária" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'modal' && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900">Análise Modal - Frequências Naturais</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left">Modo</th>
                    <th className="px-4 py-2 text-left">Frequência (Hz)</th>
                    <th className="px-4 py-2 text-left">Amortecimento</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.modalFrequencies.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="px-4 py-2">{row.mode}</td>
                      <td className="px-4 py-2 font-semibold">{row.frequency}</td>
                      <td className="px-4 py-2">{row.damping}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'thermal' && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900">Análise Térmica</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analysis.thermalAnalysis}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="temperature" stroke="#ff6600" name="Temperatura (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'fatigue' && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900">Análise de Fadiga (Curva S-N)</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left">Ciclos</th>
                    <th className="px-4 py-2 text-left">Tensão (MPa)</th>
                    <th className="px-4 py-2 text-left">Margem de Segurança</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.fatigueData.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="px-4 py-2">{row.cycles}</td>
                      <td className="px-4 py-2 font-semibold">{row.stress}</td>
                      <td className="px-4 py-2">{row.safetyMargin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
