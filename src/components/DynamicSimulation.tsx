import React, { useState, useMemo } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DynamicSimulationProps {
  modelType: string;
  materialName: string;
  forceValue: number;
}

interface SimulationData {
  time: number;
  displacement: number;
  velocity: number;
  acceleration: number;
  energy: number;
}

export const DynamicSimulation: React.FC<DynamicSimulationProps> = ({
  modelType,
  materialName,
  forceValue,
}) => {
  const [simulationType, setSimulationType] = useState<'kinematics' | 'modal' | 'impact'>('kinematics');
  const [isRunning, setIsRunning] = useState(false);
  const [timeStep, setTimeStep] = useState(0.01);
  const [dampingRatio, setDampingRatio] = useState(0.05);

  // Propriedades dos modelos
  const modelMasses: { [key: string]: number } = {
    viga: 3.14,
    cilindro: 15.7,
    esfera: 26.2,
    placa: 11.25,
    cone: 10.5,
    toro: 39.5,
    tubo: 5,
  };

  const modelMoments: { [key: string]: number } = {
    viga: 2.62,
    cilindro: 39.25,
    esfera: 52.36,
    placa: 28.125,
    cone: 26.25,
    toro: 197.5,
    tubo: 12.5,
  };

  const mass = modelMasses[modelType] || 10;
  const momentOfInertia = modelMoments[modelType] || 20;

  // Simulação de Cinemática
  const kinematicsData = useMemo(() => {
    const data: SimulationData[] = [];
    const acceleration = forceValue / mass;
    const omega = Math.sqrt(forceValue / mass); // Frequência natural
    const damping = 2 * dampingRatio * omega;

    for (let t = 0; t <= 5; t += timeStep) {
      const displacement = (forceValue / (mass * omega * omega)) * (1 - Math.exp(-damping * t) * Math.cos(omega * t));
      const velocity = acceleration * t * Math.exp(-damping * t);
      const kineticEnergy = 0.5 * mass * velocity * velocity;
      const potentialEnergy = 0.5 * (forceValue / 100) * displacement * displacement;

      data.push({
        time: parseFloat(t.toFixed(2)),
        displacement: parseFloat(displacement.toFixed(4)),
        velocity: parseFloat(velocity.toFixed(4)),
        acceleration: parseFloat(acceleration.toFixed(4)),
        energy: parseFloat((kineticEnergy + potentialEnergy).toFixed(4)),
      });
    }

    return data;
  }, [forceValue, mass, dampingRatio, timeStep]);

  // Análise Modal
  const modalData = useMemo(() => {
    const frequencies = [];
    for (let i = 1; i <= 5; i++) {
      const naturalFreq = (i * Math.sqrt(forceValue / mass)) / (2 * Math.PI);
      const dampedFreq = naturalFreq * Math.sqrt(1 - dampingRatio * dampingRatio);
      frequencies.push({
        mode: `Modo ${i}`,
        naturalFrequency: parseFloat(naturalFreq.toFixed(2)),
        dampedFrequency: parseFloat(dampedFreq.toFixed(2)),
        dampingRatio: (dampingRatio * 100).toFixed(1),
        qualityFactor: parseFloat((1 / (2 * dampingRatio)).toFixed(2)),
      });
    }
    return frequencies;
  }, [forceValue, mass, dampingRatio]);

  // Simulação de Impacto
  const impactData = useMemo(() => {
    const data: SimulationData[] = [];
    const impactVelocity = Math.sqrt(2 * forceValue * 10 / mass); // Velocidade de impacto
    const restitutionCoefficient = 0.6; // Coeficiente de restituição
    const contactTime = 0.05; // Tempo de contato em segundos

    for (let t = 0; t <= 2; t += timeStep) {
      if (t < contactTime) {
        // Fase de compressão
        const compressionFactor = t / contactTime;
        const displacement = (impactVelocity * t) * (1 - compressionFactor);
        const velocity = impactVelocity * (1 - 2 * compressionFactor);
        const acceleration = -impactVelocity * 2 / contactTime;
        const energy = 0.5 * mass * velocity * velocity;

        data.push({
          time: parseFloat(t.toFixed(2)),
          displacement: parseFloat(displacement.toFixed(4)),
          velocity: parseFloat(velocity.toFixed(4)),
          acceleration: parseFloat(acceleration.toFixed(4)),
          energy: parseFloat(energy.toFixed(4)),
        });
      } else {
        // Fase de rebote
        const reboundVelocity = impactVelocity * restitutionCoefficient;
        const timeSinceContact = t - contactTime;
        const displacement = -reboundVelocity * timeSinceContact;
        const velocity = -reboundVelocity;
        const energy = 0.5 * mass * velocity * velocity;

        data.push({
          time: parseFloat(t.toFixed(2)),
          displacement: parseFloat(displacement.toFixed(4)),
          velocity: parseFloat(velocity.toFixed(4)),
          acceleration: 0,
          energy: parseFloat(energy.toFixed(4)),
        });
      }
    }

    return data;
  }, [forceValue, mass, timeStep]);

  const currentData = simulationType === 'kinematics' ? kinematicsData : simulationType === 'impact' ? impactData : [];

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-4">⚡ Simulação Dinâmica</h3>

      {/* Seleção de Tipo de Simulação */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'kinematics', label: '🔬 Cinemática', icon: '📍' },
          { id: 'modal', label: '🔊 Análise Modal', icon: '〰️' },
          { id: 'impact', label: '💥 Impacto', icon: '⚡' },
        ].map((sim) => (
          <button
            key={sim.id}
            onClick={() => setSimulationType(sim.id as 'kinematics' | 'modal' | 'impact')}
            className={`px-4 py-2 rounded font-semibold transition ${
              simulationType === sim.id
                ? 'bg-amber-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {sim.icon} {sim.label}
          </button>
        ))}
      </div>

      {/* Controles de Simulação */}
      <div className="bg-gray-50 p-4 rounded space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Passo de Tempo (s):
            </label>
            <input
              type="range"
              min="0.001"
              max="0.1"
              step="0.001"
              value={timeStep}
              onChange={(e) => setTimeStep(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-sm text-gray-600 mt-1">{timeStep.toFixed(4)}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Razão de Amortecimento:
            </label>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.01"
              value={dampingRatio}
              onChange={(e) => setDampingRatio(parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-sm text-gray-600 mt-1">{(dampingRatio * 100).toFixed(1)}%</p>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`w-full px-4 py-2 rounded font-bold transition ${
                isRunning
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
            >
              {isRunning ? '⏸ Pausar' : '▶ Simular'}
            </button>
          </div>
        </div>
      </div>

      {/* Conteúdo por Tipo de Simulação */}
      {simulationType === 'kinematics' && (
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Deslocamento e Velocidade</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={kinematicsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: 'Tempo (s)', position: 'insideBottomRight', offset: -5 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="displacement" stroke="#0066cc" name="Deslocamento (m)" />
                <Line type="monotone" dataKey="velocity" stroke="#00cc00" name="Velocidade (m/s)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-4">Energia do Sistema</h4>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={kinematicsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: 'Tempo (s)', position: 'insideBottomRight', offset: -5 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="energy" fill="#ff6600" stroke="#ff6600" name="Energia Total (J)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Massa</p>
              <p className="text-2xl font-bold text-blue-600">{mass.toFixed(2)} kg</p>
            </div>
            <div className="bg-green-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Aceleração</p>
              <p className="text-2xl font-bold text-green-600">{(forceValue / mass).toFixed(2)} m/s²</p>
            </div>
            <div className="bg-purple-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Frequência Natural</p>
              <p className="text-2xl font-bold text-purple-600">
                {(Math.sqrt(forceValue / mass) / (2 * Math.PI)).toFixed(2)} Hz
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Período</p>
              <p className="text-2xl font-bold text-orange-600">
                {(2 * Math.PI / Math.sqrt(forceValue / mass)).toFixed(3)} s
              </p>
            </div>
          </div>
        </div>
      )}

      {simulationType === 'modal' && (
        <div>
          <h4 className="font-bold text-gray-900 mb-4">Frequências Naturais e Modos</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left">Modo</th>
                  <th className="px-4 py-2 text-left">Frequência Natural (Hz)</th>
                  <th className="px-4 py-2 text-left">Frequência Amortecida (Hz)</th>
                  <th className="px-4 py-2 text-left">Razão Amortecimento</th>
                  <th className="px-4 py-2 text-left">Fator Q</th>
                </tr>
              </thead>
              <tbody>
                {modalData.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-2 font-semibold">{row.mode}</td>
                    <td className="px-4 py-2">{row.naturalFrequency}</td>
                    <td className="px-4 py-2">{row.dampedFrequency}</td>
                    <td className="px-4 py-2">{row.dampingRatio}%</td>
                    <td className="px-4 py-2">{row.qualityFactor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-900 font-semibold mb-2">💡 Informações:</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>✓ Frequência Natural: frequência em que o sistema oscila sem amortecimento</li>
              <li>✓ Frequência Amortecida: frequência com efeito do amortecimento</li>
              <li>✓ Fator Q: mede a qualidade da ressonância (Q alto = ressonância aguda)</li>
            </ul>
          </div>
        </div>
      )}

      {simulationType === 'impact' && (
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Simulação de Impacto</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={impactData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" label={{ value: 'Tempo (s)', position: 'insideBottomRight', offset: -5 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="displacement" stroke="#0066cc" name="Deslocamento (m)" />
                <Line type="monotone" dataKey="velocity" stroke="#ff6600" name="Velocidade (m/s)" />
                <Line type="monotone" dataKey="acceleration" stroke="#cc0000" name="Aceleração (m/s²)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-red-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Velocidade de Impacto</p>
              <p className="text-2xl font-bold text-red-600">
                {Math.sqrt(2 * forceValue * 10 / mass).toFixed(2)} m/s
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Coef. Restituição</p>
              <p className="text-2xl font-bold text-orange-600">0.60</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded">
              <p className="text-sm text-gray-600 font-semibold">Tempo de Contato</p>
              <p className="text-2xl font-bold text-yellow-600">0.05 s</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
