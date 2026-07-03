import React, { useRef, useState } from 'react';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders';

interface CADImporterProps {
  onModelLoaded: (mesh: BABYLON.Mesh) => void;
  scene: BABYLON.Scene | null;
}

export const CADImporter: React.FC<CADImporterProps> = ({ onModelLoaded, scene }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !scene) return;

    setIsLoading(true);
    setError('');
    setFileName(file.name);

    try {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const fileURL = URL.createObjectURL(file);

      let mesh: BABYLON.AbstractMesh[] | null = null;

      switch (fileExtension) {
        case 'stl':
          mesh = await importSTL(fileURL, scene);
          break;
        case 'obj':
          mesh = await importOBJ(fileURL, scene);
          break;
        case 'gltf':
        case 'glb':
          mesh = await importGLTF(fileURL, scene);
          break;
        case 'step':
        case 'stp':
          setError('Formato STEP requer processamento especial. Use STL ou OBJ.');
          break;
        case 'iges':
        case 'igs':
          setError('Formato IGES requer processamento especial. Use STL ou OBJ.');
          break;
        default:
          setError(`Formato ${fileExtension} não suportado. Use STL, OBJ, GLTF ou GLB.`);
      }

      if (mesh && mesh.length > 0) {
        const mainMesh = mesh[0] as BABYLON.Mesh;
        onModelLoaded(mainMesh);
      }

      URL.revokeObjectURL(fileURL);
    } catch (err) {
      setError(`Erro ao carregar arquivo: ${err instanceof Error ? err.message : 'Desconhecido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const importSTL = async (url: string, scene: BABYLON.Scene): Promise<BABYLON.AbstractMesh[]> => {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';

      xhr.onload = () => {
        try {
          const geometry = parseSTL(xhr.response);
          const mesh = new BABYLON.Mesh('imported_stl', scene);
          const vertexData = new BABYLON.VertexData();

          vertexData.positions = geometry.positions;
          vertexData.indices = geometry.indices;
          vertexData.normals = [];
          BABYLON.VertexData.ComputeNormals(geometry.positions, geometry.indices, vertexData.normals);

          vertexData.applyToMesh(mesh);
          mesh.createNormals(true);

          // Centralizar e escalar
          const boundingInfo = mesh.getBoundingInfo();
          const center = boundingInfo.boundingBox.center;
          mesh.position.subtractInPlace(center);

          const size = boundingInfo.boundingBox.extendSize;
          const maxSize = Math.max(size.x, size.y, size.z);
          mesh.scaling = new BABYLON.Vector3(20 / maxSize, 20 / maxSize, 20 / maxSize);

          resolve([mesh]);
        } catch (error) {
          reject(error);
        }
      };

      xhr.onerror = () => reject(new Error('Erro ao carregar arquivo STL'));
      xhr.send();
    });
  };

  const importOBJ = async (url: string, scene: BABYLON.Scene): Promise<BABYLON.AbstractMesh[]> => {
    return new Promise((resolve, reject) => {
      BABYLON.SceneLoader.ImportMesh(
        '',
        '',
        url,
        scene,
        (meshes) => {
          if (meshes.length > 0) {
            // Centralizar e escalar
            const parent = new BABYLON.Mesh('obj_parent', scene);
            meshes.forEach((mesh) => {
              mesh.parent = parent;
            });

            const boundingInfo = parent.getHierarchyBoundingVectors();
            const center = boundingInfo.min.add(boundingInfo.max).scale(0.5);
            parent.position.subtractInPlace(center);

            const size = boundingInfo.max.subtract(boundingInfo.min);
            const maxSize = Math.max(size.x, size.y, size.z);
            parent.scaling = new BABYLON.Vector3(20 / maxSize, 20 / maxSize, 20 / maxSize);

            resolve([parent]);
          } else {
            reject(new Error('Nenhuma malha encontrada no arquivo OBJ'));
          }
        },
        undefined,
        (scene, message, exception) => {
          reject(new Error(`Erro ao carregar OBJ: ${message}`));
        }
      );
    });
  };

  const importGLTF = async (url: string, scene: BABYLON.Scene): Promise<BABYLON.AbstractMesh[]> => {
    return new Promise((resolve, reject) => {
      BABYLON.SceneLoader.ImportMesh(
        '',
        '',
        url,
        scene,
        (meshes) => {
          if (meshes.length > 0) {
            const parent = new BABYLON.Mesh('gltf_parent', scene);
            meshes.forEach((mesh) => {
              mesh.parent = parent;
            });

            const boundingInfo = parent.getHierarchyBoundingVectors();
            const center = boundingInfo.min.add(boundingInfo.max).scale(0.5);
            parent.position.subtractInPlace(center);

            const size = boundingInfo.max.subtract(boundingInfo.min);
            const maxSize = Math.max(size.x, size.y, size.z);
            parent.scaling = new BABYLON.Vector3(20 / maxSize, 20 / maxSize, 20 / maxSize);

            resolve([parent]);
          } else {
            reject(new Error('Nenhuma malha encontrada no arquivo GLTF'));
          }
        },
        undefined,
        (scene, message, exception) => {
          reject(new Error(`Erro ao carregar GLTF: ${message}`));
        }
      );
    });
  };

  const parseSTL = (arrayBuffer: ArrayBuffer): { positions: number[]; indices: number[] } => {
    const view = new DataView(arrayBuffer);
    const isASCII = isASCIISTL(arrayBuffer);

    if (isASCII) {
      return parseASCIISTL(new TextDecoder().decode(arrayBuffer));
    } else {
      return parseBinarySTL(view);
    }
  };

  const isASCIISTL = (arrayBuffer: ArrayBuffer): boolean => {
    const view = new Uint8Array(arrayBuffer);
    const header = new TextDecoder().decode(view.slice(0, 5));
    return header === 'solid';
  };

  const parseBinarySTL = (view: DataView): { positions: number[]; indices: number[] } => {
    const triangles = view.getUint32(80, true);
    const positions: number[] = [];
    const indices: number[] = [];

    let offset = 84;
    for (let i = 0; i < triangles; i++) {
      // Pular normal (12 bytes)
      offset += 12;

      // Ler vértices
      for (let j = 0; j < 3; j++) {
        positions.push(view.getFloat32(offset, true));
        offset += 4;
        positions.push(view.getFloat32(offset, true));
        offset += 4;
        positions.push(view.getFloat32(offset, true));
        offset += 4;

        indices.push(i * 3 + j);
      }

      // Pular atributo (2 bytes)
      offset += 2;
    }

    return { positions, indices };
  };

  const parseASCIISTL = (content: string): { positions: number[]; indices: number[] } => {
    const positions: number[] = [];
    const indices: number[] = [];
    const vertexRegex = /vertex\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)\s+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)/g;

    let match;
    let vertexIndex = 0;

    while ((match = vertexRegex.exec(content)) !== null) {
      positions.push(parseFloat(match[1]));
      positions.push(parseFloat(match[3]));
      positions.push(parseFloat(match[5]));

      indices.push(vertexIndex++);
    }

    return { positions, indices };
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-4">📁 Importar Arquivo CAD</h3>

      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="px-6 py-2 bg-amber-500 text-white font-bold rounded hover:bg-amber-600 disabled:opacity-50"
          >
            {isLoading ? 'Carregando...' : 'Selecionar Arquivo'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".stl,.obj,.gltf,.glb,.step,.stp,.iges,.igs"
            onChange={handleFileSelect}
            className="hidden"
          />

          {fileName && (
            <span className="text-sm text-gray-600">
              Arquivo: <strong>{fileName}</strong>
            </span>
          )}
        </div>

        {error && (
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="p-4 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm text-blue-900 font-semibold mb-2">Formatos Suportados:</p>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ <strong>STL</strong> - Stereolithography (ASCII e Binary)</li>
            <li>✓ <strong>OBJ</strong> - Wavefront OBJ</li>
            <li>✓ <strong>GLTF/GLB</strong> - GL Transmission Format</li>
            <li>⚠ <strong>STEP/IGES</strong> - Requer conversão para STL/OBJ</li>
          </ul>
        </div>

        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm text-yellow-900 font-semibold mb-2">💡 Dica:</p>
          <p className="text-sm text-yellow-800">
            Para converter arquivos STEP ou IGES para STL, use ferramentas online ou software CAD como FreeCAD.
          </p>
        </div>
      </div>
    </div>
  );
};
