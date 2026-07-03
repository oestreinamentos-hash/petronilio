import React, { useEffect, useRef, useState } from 'react';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import '@babylonjs/materials';

interface AdvancedViewer3DProps {
  modelType: string;
  materialName: string;
  loadType: string;
  forceValue: number;
}

export const AdvancedViewer3D: React.FC<AdvancedViewer3DProps> = ({
  modelType,
  materialName,
  loadType,
  forceValue,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const meshRef = useRef<BABYLON.Mesh | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Inicializar engine
    const engine = new BABYLON.Engine(canvasRef.current, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
    });
    engineRef.current = engine;

    // Criar cena
    const scene = new BABYLON.Scene(engine);
    scene.collisionsEnabled = true;
    scene.enablePhysics(new BABYLON.Vector3(0, -9.81, 0), new BABYLON.CannonJSPlugin());
    sceneRef.current = scene;

    // Câmera
    const camera = new BABYLON.ArcRotateCamera(
      'camera',
      Math.PI / 2,
      Math.PI / 2.5,
      100,
      new BABYLON.Vector3(0, 0, 0),
      scene
    );
    camera.attachControl(canvasRef.current, true);
    camera.wheelPrecision = 50;
    camera.minZ = 0.1;
    camera.maxZ = 10000;

    // Iluminação PBR - Luz principal
    const mainLight = new BABYLON.HemisphericLight('hemiLight', new BABYLON.Vector3(0.2, 1, 0.2), scene);
    mainLight.intensity = 0.8;
    mainLight.specular = new BABYLON.Color3(1, 1, 1);
    mainLight.groundColor = new BABYLON.Color3(0.2, 0.2, 0.2);

    // Luz direcional com sombras
    const dirLight = new BABYLON.PointLight('dirLight', new BABYLON.Vector3(50, 50, 50), scene);
    dirLight.intensity = 1.2;
    dirLight.range = 500;
    dirLight.specular = new BABYLON.Color3(1, 1, 1);

    // Mapa de sombras
    const shadowGenerator = new BABYLON.ShadowGenerator(2048, dirLight);
    shadowGenerator.useBlurExponentialShadowMap = true;
    shadowGenerator.blurKernel = 32;
    shadowGenerator.bias = 0.00005;

    // Ambiente
    const skybox = BABYLON.MeshBuilder.CreateBox('skyBox', { size: 1000 }, scene);
    const skyMaterial = new BABYLON.StandardMaterial('skyMaterial', scene);
    skyMaterial.emissiveColor = new BABYLON.Color3(0.9, 0.9, 1);
    skybox.material = skyMaterial;

    // Plano de solo com sombra
    const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 200, height: 200 }, scene);
    const groundMaterial = new BABYLON.StandardMaterial('groundMaterial', scene);
    groundMaterial.diffuse = new BABYLON.Color3(0.8, 0.8, 0.8);
    groundMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    ground.material = groundMaterial;
    ground.receiveShadows = true;

    // Criar modelo baseado no tipo
    const createModel = () => {
      if (meshRef.current) {
        meshRef.current.dispose();
      }

      let mesh: BABYLON.Mesh;

      switch (modelType) {
        case 'viga':
          mesh = BABYLON.MeshBuilder.CreateBox('viga', { width: 10, height: 2, depth: 2 }, scene);
          break;
        case 'cilindro':
          mesh = BABYLON.MeshBuilder.CreateCylinder('cilindro', { height: 20, diameter: 5 }, scene);
          break;
        case 'esfera':
          mesh = BABYLON.MeshBuilder.CreateSphere('esfera', { diameter: 10 }, scene);
          break;
        case 'placa':
          mesh = BABYLON.MeshBuilder.CreateBox('placa', { width: 15, height: 1, depth: 15 }, scene);
          break;
        case 'cone':
          mesh = BABYLON.MeshBuilder.CreateCylinder('cone', { height: 15, diameterTop: 0, diameterBottom: 10 }, scene);
          break;
        case 'toro':
          mesh = BABYLON.MeshBuilder.CreateTorus('toro', { diameter: 10, thickness: 3 }, scene);
          break;
        case 'tubo':
          mesh = BABYLON.MeshBuilder.CreateTube('tubo', {
            path: [
              new BABYLON.Vector3(0, 0, 0),
              new BABYLON.Vector3(0, 10, 0),
              new BABYLON.Vector3(0, 20, 0),
            ],
            radius: 2,
          }, scene);
          break;
        default:
          mesh = BABYLON.MeshBuilder.CreateBox('default', { size: 5 }, scene);
      }

      // Aplicar material com PBR
      const pbMaterial = new BABYLON.StandardMaterial(`material_${materialName}`, scene);

      // Cores baseadas no material
      const materialColors: { [key: string]: BABYLON.Color3 } = {
        aco: new BABYLON.Color3(0.5, 0.5, 0.5),
        aluminio: new BABYLON.Color3(0.9, 0.9, 0.95),
        titanio: new BABYLON.Color3(0.6, 0.7, 0.8),
        cobre: new BABYLON.Color3(0.8, 0.5, 0.2),
        plastico: new BABYLON.Color3(0.3, 0.3, 0.3),
        concreto: new BABYLON.Color3(0.7, 0.7, 0.7),
        vidro: new BABYLON.Color3(0.8, 0.9, 1),
      };

      pbMaterial.diffuse = materialColors[materialName] || new BABYLON.Color3(0.8, 0.8, 0.8);
      pbMaterial.specularColor = new BABYLON.Color3(1, 1, 1);
      pbMaterial.specularPower = 64;
      pbMaterial.emissiveColor = new BABYLON.Color3(0, 0, 0);

      mesh.material = pbMaterial;
      mesh.castShadow = true;
      mesh.receiveShadows = true;

      meshRef.current = mesh;
    };

    createModel();

    // Aplicar deformação baseada na força
    const applyDeformation = () => {
      if (!meshRef.current) return;

      const deformationFactor = forceValue / 1000;

      switch (loadType) {
        case 'tracao':
          meshRef.current.scaling.z = 1 + deformationFactor * 0.3;
          break;
        case 'compressao':
          meshRef.current.scaling.y = Math.max(0.5, 1 - deformationFactor * 0.3);
          break;
        case 'flexao':
          meshRef.current.rotation.x = deformationFactor * 0.2;
          break;
        case 'torcao':
          meshRef.current.rotation.z = deformationFactor * 0.3;
          break;
        case 'cisalhamento':
          meshRef.current.skew = new BABYLON.Vector3(deformationFactor * 0.2, 0, 0);
          break;
        case 'pressao':
          meshRef.current.scaling = new BABYLON.Vector3(
            1 - deformationFactor * 0.1,
            1 - deformationFactor * 0.1,
            1 - deformationFactor * 0.1
          );
          break;
      }
    };

    applyDeformation();

    // Renderização
    engine.runRenderLoop(() => {
      scene.render();
    });

    // Redimensionar
    window.addEventListener('resize', () => {
      engine.resize();
    });

    return () => {
      window.removeEventListener('resize', () => {
        engine.resize();
      });
      engine.dispose();
    };
  }, [modelType, materialName, loadType, forceValue]);

  return (
    <div className="w-full h-full bg-gray-900 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Carregando modelo 3D...</p>
          </div>
        </div>
      )}
    </div>
  );
};
