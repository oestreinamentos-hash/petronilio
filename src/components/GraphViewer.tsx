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

export const GraphViewer: React.FC = () => {
  const [selectedGraph, setSelectedGraph] = useState<string>('sine');

  // Gerar dados para diferentes gráficos
  const generateSineData = () => {
    const labels = [];
    const data = [];
    for (let x = 0; x <= 360; x += 10) {
      labels.push(x + '°');
      data.push(Math.sin((x * Math.PI) / 180) * 100);
    }
    return { labels, data };
  };

  const generateCosineData = () => {
    const labels = [];
    const data = [];
    for (let x = 0; x <= 360; x += 10) {
      labels.push(x + '°');
      data.push(Math.cos((x * Math.PI) / 180) * 100);
    }
    return { labels, data };
  };

  const generateQuadraticData = () => {
    const labels = [];
    const data = [];
    for (let x = -10; x <= 10; x += 0.5) {
      labels.push(x.toFixed(1));
      data.push(x * x);
    }
    return { labels, data };
  };

  const generateLinearData = () => {
    const labels = [];
    const data = [];
    for (let x = -10; x <= 10; x += 1) {
      labels.push(x.toString());
      data.push(2 * x + 3);
    }
    return { labels, data };
  };

  let graphData = generateSineData();
  let title = 'Função Seno: y = sen(x)';
  let color = 'rgb(59, 130, 246)';

  if (selectedGraph === 'cosine') {
    graphData = generateCosineData();
    title = 'Função Cosseno: y = cos(x)';
    color = 'rgb(34, 197, 94)';
  } else if (selectedGraph === 'quadratic') {
    graphData = generateQuadraticData();
    title = 'Função Quadrática: y = x²';
    color = 'rgb(168, 85, 247)';
  } else if (selectedGraph === 'linear') {
    graphData = generateLinearData();
    title = 'Função Linear: y = 2x + 3';
    color = 'rgb(249, 115, 22)';
  }

  const chartData = {
    labels: graphData.labels,
    datasets: [
      {
        label: title,
        data: graphData.data,
        borderColor: color,
        backgroundColor: color + '20',
        tension: 0.4,
        fill: true,
        pointRadius: 2,
        pointBackgroundColor: color,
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
        text: title,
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
      <h2 className="text-2xl font-bold text-gray-900 mb-4">📊 Gráficos</h2>

      {/* Seletor de Gráficos */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          { id: 'sine', label: 'Seno' },
          { id: 'cosine', label: 'Cosseno' },
          { id: 'linear', label: 'Linear' },
          { id: 'quadratic', label: 'Quadrática' },
        ].map((graph) => (
          <button
            key={graph.id}
            onClick={() => setSelectedGraph(graph.id)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedGraph === graph.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {graph.label}
          </button>
        ))}
      </div>

      {/* Gráfico */}
      <div className="flex-1 relative">
        <Line data={chartData} options={chartOptions} />
      </div>

      {/* Informações */}
      <div className="mt-4 bg-blue-50 rounded-lg p-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">💡 Dica:</p>
        <p>
          {selectedGraph === 'sine' &&
            'O seno varia de -1 a 1 e completa um ciclo a cada 360°.'}
          {selectedGraph === 'cosine' &&
            'O cosseno é semelhante ao seno, mas deslocado 90° para a esquerda.'}
          {selectedGraph === 'linear' &&
            'Funções lineares formam uma linha reta. A inclinação é constante.'}
          {selectedGraph === 'quadratic' &&
            'Funções quadráticas formam uma parábola. São usadas em muitos cálculos de engenharia.'}
        </p>
      </div>
    </div>
  );
};
