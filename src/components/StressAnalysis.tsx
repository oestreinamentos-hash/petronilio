import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface StressAnalysisProps {
  force: number;
  material: string;
  modelType: string;
}

interface AnalysisResult {
  stress: number;
  strain: number;
  deformation: number;
  safetyFactor: number;
  maxStress: number;
  minStress: number;
  averageStress: number;
  status: 'safe' | 'warning' | 'danger';
}

export const StressAnalysis: React.FC<StressAnalysisProps> = ({
  force,
  material,
  modelType,
}) => {
  const [results, setResults] = useState<AnalysisResult>({
    stress: 0,
    strain: 0,
    deformation: 0,
    safetyFactor: 1,
    maxStress: 0,
    minStress: 0,
    averageStress: 0,
    status: 'safe',
  });

  const [stressDistribution, setStressDistribution] = useState<number[]>([]);

  useEffect(() => {
    calculateAnalysis();
  }, [force, material, modelType]);

  const calculateAnalysis = () => {
    // Dados de materiais
    const materials: Record<string, { yieldStrength: number; youngsModulus: number; density: number }> = {
      steel: { yieldStrength: 250, youngsModulus: 210000, density: 7850 },
      stainless_steel: { yieldStrength: 170, youngsModulus: 193000, density: 8000 },
      aluminum: { yieldStrength: 275, youngsModulus: 69000, density: 2700 },
      copper: { yieldStrength: 70, youngsModulus: 130000, density: 8960 },
      titanium: { yieldStrength: 880, youngsModulus: 103000, density: 4506 },
      plastic: { yieldStrength: 40, youngsModulus: 2300, density: 1050 },
      concrete: { yieldStrength: 30, youngsModulus: 30000, density: 2400 },
      glass: { yieldStrength: 50, youngsModulus: 70000, density: 2500 },
    };

    // Áreas de seção transversal por tipo de modelo (mm²)
    const areas: Record<string, number> = {
      beam_simple: 5000,
      cylinder_shaft: 1963.5,
      plate_flat: 250000,
      hollow_cylinder: 1413.7,
      sphere: 7854,
      cone: 3926.99,
      bracket: 2000,
    };

    const matData = materials[material] || materials.steel;
    const area = areas[modelType] || 5000;

    // Cálculos de engenharia
    const stress = force / area; // MPa
    const strain = stress / matData.youngsModulus; // Deformação unitária
    const deformation = strain * 100; // mm (assumindo 100mm de comprimento)
    const safetyFactor = matData.yieldStrength / (stress + 0.01);

    // Distribuição de tensão (simulada)
    const distribution: number[] = [];
    for (let i = 0; i < 10; i++) {
      const variation = Math.sin((i / 10) * Math.PI) * stress;
      distribution.push(Math.max(0, stress + variation));
    }

    // Determinar status
    let status: 'safe' | 'warning' | 'danger' = 'safe';
    if (safetyFactor < 1) {
      status = 'danger';
    } else if (safetyFactor < 2) {
      status = 'warning';
    }

    setResults({
      stress: Math.max(0, stress),
      strain: Math.max(0, strain),
      deformation: Math.max(0, deformation),
      safetyFactor: Math.max(0.1, safetyFactor),
      maxStress: Math.max(...distribution),
      minStress: Math.min(...distribution),
      averageStress: distribution.reduce((a, b) => a + b) / distribution.length,
      status,
    });

    setStressDistribution(distribution);
  };

  const chartData = {
    labels: Array.from({ length: 10 }, (_, i) => `${i * 10}%`),
    datasets: [
      {
        label: 'Distribuição de Tensão',
        data: stressDistribution,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: 'rgb(59, 130, 246)',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Distribuição de Tensão ao Longo do Componente',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Tensão (MPa)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Posição (%)',
        },
      },
    },
  };

  const statusColors = {
    safe: { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', badge: 'bg-green-500' },
    warning: { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', badge: 'bg-yellow-500' },
    danger: { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', badge: 'bg-red-500' },
  };

  const colors = statusColors[results.status];

  return (
    <div className="space-y-6">
      {/* Status Geral */}
      <div className={`rounded-lg border-2 ${colors.border} ${colors.bg} p-6`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-bold ${colors.text}`}>
              Status da Análise
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {results.status === 'safe' && '✅ Componente seguro para operação'}
              {results.status === 'warning' && '⚠️ Componente em limite de segurança'}
              {results.status === 'danger' && '❌ Componente em risco de falha'}
            </p>
          </div>
          <div className={`${colors.badge} text-white rounded-full px-6 py-3 font-bold text-lg`}>
            {results.status.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Resultados Principais */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ResultBox
          title="Tensão Máxima"
          value={results.maxStress.toFixed(2)}
          unit="MPa"
          icon="📊"
          color="blue"
        />
        <ResultBox
          title="Tensão Mínima"
          value={results.minStress.toFixed(2)}
          unit="MPa"
          icon="📉"
          color="green"
        />
        <ResultBox
          title="Deformação"
          value={results.deformation.toFixed(3)}
          unit="mm"
          icon="📏"
          color="orange"
        />
        <ResultBox
          title="Fator de Segurança"
          value={results.safetyFactor.toFixed(2)}
          unit="FS"
          icon="🛡️"
          color={results.safetyFactor > 2 ? 'green' : results.safetyFactor > 1 ? 'yellow' : 'red'}
        />
      </div>

      {/* Gráfico de Distribuição */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div style={{ height: '300px' }}>
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Análise Detalhada */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cálculos */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📐 Cálculos</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Tensão Nominal (σ)</span>
              <span className="font-mono font-bold">{results.stress.toFixed(2)} MPa</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Deformação Unitária (ε)</span>
              <span className="font-mono font-bold">{(results.strain * 1000).toFixed(4)} ‰</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Deformação Total</span>
              <span className="font-mono font-bold">{results.deformation.toFixed(3)} mm</span>
            </div>
            <div className="flex justify-between items-center border-b pb-2">
              <span className="text-gray-600">Tensão Média</span>
              <span className="font-mono font-bold">{results.averageStress.toFixed(2)} MPa</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-gray-600 font-semibold">Fator de Segurança</span>
              <span className={`font-mono font-bold ${
                results.safetyFactor > 2 ? 'text-green-600' :
                results.safetyFactor > 1 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {results.safetyFactor.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Recomendações */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">💡 Recomendações</h3>
          <div className="space-y-3 text-sm">
            {results.safetyFactor > 3 && (
              <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
                <p className="text-green-700 font-semibold">✅ Componente Superdimensionado</p>
                <p className="text-green-600 text-xs mt-1">Considere usar material mais leve ou reduzir dimensões</p>
              </div>
            )}
            {results.safetyFactor > 2 && results.safetyFactor <= 3 && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                <p className="text-blue-700 font-semibold">✅ Design Adequado</p>
                <p className="text-blue-600 text-xs mt-1">Componente bem dimensionado com margem de segurança</p>
              </div>
            )}
            {results.safetyFactor > 1 && results.safetyFactor <= 2 && (
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 rounded">
                <p className="text-yellow-700 font-semibold">⚠️ Limite de Segurança</p>
                <p className="text-yellow-600 text-xs mt-1">Aumentar dimensões ou usar material mais resistente</p>
              </div>
            )}
            {results.safetyFactor <= 1 && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded">
                <p className="text-red-700 font-semibold">❌ Risco de Falha</p>
                <p className="text-red-600 text-xs mt-1">Aumentar significativamente dimensões ou usar material mais resistente</p>
              </div>
            )}
            <div className="bg-gray-50 border-l-4 border-gray-500 p-3 rounded">
              <p className="text-gray-700 font-semibold">📝 Próximos Passos</p>
              <ul className="text-gray-600 text-xs mt-1 space-y-1">
                <li>• Validar com análise FEA completa</li>
                <li>• Considerar fatores de segurança adicionais</li>
                <li>• Testar protótipo em laboratório</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ResultBoxProps {
  title: string;
  value: string;
  unit: string;
  icon: string;
  color: 'blue' | 'green' | 'orange' | 'red' | 'yellow';
}

const ResultBox: React.FC<ResultBoxProps> = ({ title, value, unit, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  };

  return (
    <div className={`rounded-lg border-2 p-4 ${colorClasses[color]}`}>
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-xs font-medium opacity-75">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs opacity-60 mt-1">{unit}</p>
    </div>
  );
};
