import React, { useState } from 'react';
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

interface PlotData {
  labels: string[];
  data: number[];
  color: string;
  label: string;
}

export const FunctionPlotter: React.FC = () => {
  const [selectedFunction, setSelectedFunction] = useState<string>('sine');
  const [xMin, setXMin] = useState(-10);
  const [xMax, setXMax] = useState(10);
  const [step, setStep] = useState(0.5);

  const functions: Record<string, (x: number) => number> = {
    sine: (x) => Math.sin(x),
    cosine: (x) => Math.cos(x),
    tangent: (x) => Math.tan(x),
    linear: (x) => 2 * x + 1,
    quadratic: (x) => x * x - 2 * x + 1,
    cubic: (x) => x * x * x - x,
    exponential: (x) => Math.exp(x / 5),
    logarithm: (x) => (x > 0 ? Math.log(x) : 0),
    absolute: (x) => Math.abs(x),
    sqrt: (x) => (x >= 0 ? Math.sqrt(x) : 0),
  };

  const functionDescriptions: Record<string, string> = {
    sine: 'y = sen(x)',
    cosine: 'y = cos(x)',
    tangent: 'y = tan(x)',
    linear: 'y = 2x + 1',
    quadratic: 'y = x² - 2x + 1',
    cubic: 'y = x³ - x',
    exponential: 'y = e^(x/5)',
    logarithm: 'y = ln(x)',
    absolute: 'y = |x|',
    sqrt: 'y = √x',
  };

  const generatePlotData = (): PlotData => {
    const labels: string[] = [];
    const data: number[] = [];
    const func = functions[selectedFunction];

    for (let x = xMin; x <= xMax; x += step) {
      labels.push(x.toFixed(1));
      data.push(func(x));
    }

    return {
      labels,
      data,
      color: 'rgb(59, 130, 246)',
      label: functionDescriptions[selectedFunction],
    };
  };

  const plotData = generatePlotData();

  const chartData = {
    labels: plotData.labels,
    datasets: [
      {
        label: plotData.label,
        data: plotData.data,
        borderColor: plotData.color,
        backgroundColor: plotData.color + '20',
        tension: 0.4,
        fill: true,
        pointRadius: 1,
        pointBackgroundColor: plotData.color,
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
        text: plotData.label,
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'y',
        },
      },
      x: {
        title: {
          display: true,
          text: 'x',
        },
      },
    },
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">📈 Plotter de Funções</h2>

      {/* Controles */}
      <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Selecione uma função:
          </label>
          <select
            value={selectedFunction}
            onChange={(e) => setSelectedFunction(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {Object.entries(functionDescriptions).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              X mínimo:
            </label>
            <input
              type="number"
              value={xMin}
              onChange={(e) => setXMin(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              X máximo:
            </label>
            <input
              type="number"
              value={xMax}
              onChange={(e) => setXMax(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Passo:
            </label>
            <input
              type="number"
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Gráfico */}
      <div className="flex-1 relative mb-4">
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* Informações */}
      <div className="bg-blue-50 rounded-lg p-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">💡 Informações:</p>
        <ul className="space-y-1 text-xs">
          <li>• Função: <span className="font-mono">{plotData.label}</span></li>
          <li>• Intervalo: [{xMin}, {xMax}]</li>
          <li>• Pontos plotados: {plotData.data.length}</li>
          <li>• Valor mínimo: {Math.min(...plotData.data).toFixed(2)}</li>
          <li>• Valor máximo: {Math.max(...plotData.data).toFixed(2)}</li>
        </ul>
      </div>
    </div>
  );
};
