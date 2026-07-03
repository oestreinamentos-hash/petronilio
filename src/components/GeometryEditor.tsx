import React, { useState } from 'react';
import * as BABYLON from '@babylonjs/core';

interface GeometryEditorProps {
  scene: BABYLON.Scene | null;
  mesh: BABYLON.Mesh | null;
  onMeshUpdated: (mesh: BABYLON.Mesh) => void;
}

type OperationType = 'extrude' | 'revolve' | 'union' | 'subtract' | 'intersect' | 'scale' | 'rotate' | 'translate';

interface Operation {
  type: OperationType;
  parameters: {
    amount?: number;
    axis?: 'x' | 'y' | 'z';
    angle?: number;
    value?: number;
  };
}

export const GeometryEditor: React.FC<GeometryEditorProps> = ({ scene, mesh, onMeshUpdated }) => {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [selectedOperation, setSelectedOperation] = useState<OperationType>('extrude');
  const [operationParams, setOperationParams] = useState({
    amount: 5,
    axis: 'z' as 'x' | 'y' | 'z',
    angle: 45,
    value: 1.5,
  });

  const applyOperation = () => {
    if (!mesh || !scene) return;

    const newOp: Operation = {
      type: selectedOperation,
      parameters: operationParams,
    };

    setOperations([...operations, newOp]);

    // Aplicar a operação ao mesh
    switch (selectedOperation) {
      case 'extrude':
        applyExtrude(mesh, operationParams.amount || 5);
        break;
      case 'revolve':
        applyRevolve(mesh, operationParams.angle || 360);
        break;
      case 'scale':
        applyScale(mesh, operationParams.value || 1.5);
        break;
      case 'rotate':
        applyRotate(mesh, operationParams.axis || 'z', operationParams.angle || 45);
        break;
      case 'translate':
        applyTranslate(mesh, operationParams.axis || 'z', operationParams.amount || 5);
        break;
    }

    onMeshUpdated(mesh);
  };

  const applyExtrude = (mesh: BABYLON.Mesh, amount: number) => {
    // Simular extrusão aumentando a escala em uma direção
    mesh.scaling.z += amount / 10;
  };

  const applyRevolve = (mesh: BABYLON.Mesh, angle: number) => {
    // Criar uma cópia rotacionada
    const clonedMesh = mesh.clone(`${mesh.name}_revolved`);
    if (clonedMesh) {
      clonedMesh.rotation.y = (angle * Math.PI) / 180;
      clonedMesh.position.x += 5;
    }
  };

  const applyScale = (mesh: BABYLON.Mesh, scale: number) => {
    mesh.scaling.x *= scale;
    mesh.scaling.y *= scale;
    mesh.scaling.z *= scale;
  };

  const applyRotate = (mesh: BABYLON.Mesh, axis: 'x' | 'y' | 'z', angle: number) => {
    const radians = (angle * Math.PI) / 180;
    switch (axis) {
      case 'x':
        mesh.rotation.x += radians;
        break;
      case 'y':
        mesh.rotation.y += radians;
        break;
      case 'z':
        mesh.rotation.z += radians;
        break;
    }
  };

  const applyTranslate = (mesh: BABYLON.Mesh, axis: 'x' | 'y' | 'z', amount: number) => {
    switch (axis) {
      case 'x':
        mesh.position.x += amount;
        break;
      case 'y':
        mesh.position.y += amount;
        break;
      case 'z':
        mesh.position.z += amount;
        break;
    }
  };

  const undoLastOperation = () => {
    if (operations.length > 0) {
      const newOps = operations.slice(0, -1);
      setOperations(newOps);
      // Aqui você reconstruiria o mesh do zero com as operações restantes
    }
  };

  const resetGeometry = () => {
    setOperations([]);
    if (mesh) {
      mesh.scaling = new BABYLON.Vector3(1, 1, 1);
      mesh.rotation = new BABYLON.Vector3(0, 0, 0);
      mesh.position = new BABYLON.Vector3(0, 0, 0);
      onMeshUpdated(mesh);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">✏️ Editor de Geometria</h3>

      {/* Seleção de Operação */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Operação:</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[
              { id: 'extrude', label: '📏 Extrusão', icon: '➕' },
              { id: 'revolve', label: '🔄 Revolução', icon: '⭕' },
              { id: 'scale', label: '📐 Escala', icon: '🔍' },
              { id: 'rotate', label: '🔁 Rotação', icon: '↻' },
              { id: 'translate', label: '➡️ Translação', icon: '→' },
            ].map((op) => (
              <button
                key={op.id}
                onClick={() => setSelectedOperation(op.id as OperationType)}
                className={`px-3 py-2 rounded font-semibold text-sm transition ${
                  selectedOperation === op.id
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {op.icon} {op.label}
              </button>
            ))}
          </div>
        </div>

        {/* Parâmetros da Operação */}
        <div className="bg-gray-50 p-4 rounded space-y-4">
          {['extrude', 'translate'].includes(selectedOperation) && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quantidade:
              </label>
              <input
                type="range"
                min="1"
                max="50"
                value={operationParams.amount}
                onChange={(e) =>
                  setOperationParams({ ...operationParams, amount: parseFloat(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-sm text-gray-600 mt-1">{operationParams.amount.toFixed(1)} unidades</p>
            </div>
          )}

          {['rotate', 'translate'].includes(selectedOperation) && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Eixo:</label>
              <div className="flex gap-2">
                {['x', 'y', 'z'].map((axis) => (
                  <button
                    key={axis}
                    onClick={() =>
                      setOperationParams({ ...operationParams, axis: axis as 'x' | 'y' | 'z' })
                    }
                    className={`px-4 py-2 rounded font-semibold ${
                      operationParams.axis === axis
                        ? 'bg-amber-500 text-white'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {axis.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {['rotate', 'revolve'].includes(selectedOperation) && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Ângulo (graus):
              </label>
              <input
                type="range"
                min="0"
                max="360"
                value={operationParams.angle}
                onChange={(e) =>
                  setOperationParams({ ...operationParams, angle: parseFloat(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-sm text-gray-600 mt-1">{operationParams.angle.toFixed(1)}°</p>
            </div>
          )}

          {selectedOperation === 'scale' && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fator de Escala:
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={operationParams.value}
                onChange={(e) =>
                  setOperationParams({ ...operationParams, value: parseFloat(e.target.value) })
                }
                className="w-full"
              />
              <p className="text-sm text-gray-600 mt-1">{operationParams.value.toFixed(2)}x</p>
            </div>
          )}
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-2">
          <button
            onClick={applyOperation}
            className="flex-1 px-4 py-2 bg-amber-500 text-white font-bold rounded hover:bg-amber-600"
          >
            ✓ Aplicar Operação
          </button>
          <button
            onClick={undoLastOperation}
            disabled={operations.length === 0}
            className="px-4 py-2 bg-gray-400 text-white font-bold rounded hover:bg-gray-500 disabled:opacity-50"
          >
            ↶ Desfazer
          </button>
          <button
            onClick={resetGeometry}
            className="px-4 py-2 bg-red-500 text-white font-bold rounded hover:bg-red-600"
          >
            🔄 Resetar
          </button>
        </div>
      </div>

      {/* Histórico de Operações */}
      {operations.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-bold text-gray-900 mb-3">Histórico de Operações ({operations.length})</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {operations.map((op, idx) => (
              <div key={idx} className="bg-gray-50 p-3 rounded text-sm">
                <span className="font-semibold text-gray-900">
                  {idx + 1}. {op.type.toUpperCase()}
                </span>
                <p className="text-gray-600 mt-1">
                  {Object.entries(op.parameters)
                    .map(([key, val]) => `${key}: ${val}`)
                    .join(', ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Informações */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded">
        <p className="text-sm text-blue-900 font-semibold mb-2">💡 Dica:</p>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✓ Combine múltiplas operações para criar geometrias complexas</li>
          <li>✓ Use Desfazer para corrigir operações indesejadas</li>
          <li>✓ Resetar retorna ao estado original</li>
          <li>✓ Operações booleanas (union, subtract, intersect) em breve!</li>
        </ul>
      </div>
    </div>
  );
};
