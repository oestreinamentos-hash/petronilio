import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

interface Viewer3DProps {
  modelType: string;
  material: string;
  loadForce: number;
  loadType: string;
}

export const Viewer3D: React.FC<Viewer3DProps> = ({
  modelType,
  material,
  loadForce,
  loadType,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const [stress, setStress] = useState(0);
  const [deformation, setDeformation] = useState(0);
  const [safetyFactor, setSafetyFactor] = useState(1);

  useEffect(() => {
    if (!containerRef.current) return;

    // Inicializar Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // Adicionar iluminação
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);

    // Configurar câmera
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 300;

    // Configurar renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Criar geometria baseada no tipo de modelo
    let geometry: THREE.BufferGeometry;
    let mesh: THREE.Mesh;

    const materialColor = getMaterialColor(material);

    switch (modelType) {
      case 'beam_simple':
        geometry = new THREE.BoxGeometry(500, 50, 100);
        break;
      case 'cylinder_shaft':
        geometry = new THREE.CylinderGeometry(25, 25, 500, 32);
        break;
      case 'plate_flat':
        geometry = new THREE.BoxGeometry(500, 10, 500);
        break;
      case 'hollow_cylinder':
        geometry = new THREE.CylinderGeometry(50, 50, 800, 32);
        break;
      case 'sphere':
        geometry = new THREE.SphereGeometry(50, 32, 32);
        break;
      case 'cone':
        geometry = new THREE.ConeGeometry(50, 150, 32);
        break;
      default:
        geometry = new THREE.BoxGeometry(100, 100, 100);
    }

    const meshMaterial = new THREE.MeshPhongMaterial({
      color: materialColor,
      shininess: 100,
      wireframe: false,
    });

    mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    meshRef.current = mesh;

    // Adicionar plano de suporte
    const planeGeometry = new THREE.PlaneGeometry(800, 800);
    const planeMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -150;
    plane.receiveShadow = true;
    scene.add(plane);

    // Adicionar grid
    const gridHelper = new THREE.GridHelper(800, 20, 0x888888, 0xcccccc);
    gridHelper.position.y = -150;
    scene.add(gridHelper);

    // Animação
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (meshRef.current) {
        // Rotação suave
        meshRef.current.rotation.x += 0.003;
        meshRef.current.rotation.y += 0.005;

        // Deformação baseada na carga
        const deformationAmount = (loadForce / 1000) * 0.1;
        meshRef.current.scale.y = 1 + deformationAmount;

        // Mudança de cor baseada na tensão
        const stressLevel = Math.min(loadForce / 100, 1);
        const color = new THREE.Color();
        color.setHSL(0.6 - stressLevel * 0.6, 1, 0.5);
        (meshRef.current.material as THREE.MeshPhongMaterial).color = color;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Calcular resultados
    calculateResults(material, loadForce, loadType);

    // Tratamento de redimensionamento
    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      meshMaterial.dispose();
      renderer.dispose();
    };
  }, [modelType, material]);

  useEffect(() => {
    calculateResults(material, loadForce, loadType);
  }, [loadForce, loadType, material]);

  const getMaterialColor = (materialId: string): number => {
    const colors: Record<string, number> = {
      steel: 0x888888,
      stainless_steel: 0xc0c0c0,
      aluminum: 0xe8e8e8,
      copper: 0xb87333,
      titanium: 0xd4d4d4,
      plastic: 0x333333,
      concrete: 0x808080,
      glass: 0xe0f7ff,
    };
    return colors[materialId] || 0x888888;
  };

  const calculateResults = (materialId: string, force: number, loadTypeId: string) => {
    // Dados simplificados de materiais
    const materials: Record<string, { yieldStrength: number; density: number }> = {
      steel: { yieldStrength: 250, density: 7850 },
      stainless_steel: { yieldStrength: 170, density: 8000 },
      aluminum: { yieldStrength: 275, density: 2700 },
      copper: { yieldStrength: 70, density: 8960 },
      titanium: { yieldStrength: 880, density: 4506 },
      plastic: { yieldStrength: 40, density: 1050 },
      concrete: { yieldStrength: 30, density: 2400 },
      glass: { yieldStrength: 50, density: 2500 },
    };

    const matData = materials[materialId] || materials.steel;

    // Cálculos simplificados
    const area = 5000; // mm²
    const calculatedStress = force / area;
    const calculatedDeformation = (force * 100) / (area * 100);
    const calculatedSafetyFactor = matData.yieldStrength / (calculatedStress + 0.1);

    setStress(Math.max(0, calculatedStress));
    setDeformation(Math.max(0, calculatedDeformation));
    setSafetyFactor(Math.max(0.1, calculatedSafetyFactor));
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Visualizador 3D */}
      <div
        ref={containerRef}
        className="flex-1 bg-gradient-to-b from-gray-100 to-gray-200"
        style={{ minHeight: '400px' }}
      />

      {/* Resultados */}
      <div className="grid grid-cols-3 gap-4 p-6 bg-gray-50 border-t border-gray-200">
        <ResultCard
          title="Tensão (MPa)"
          value={stress.toFixed(2)}
          unit="MPa"
          color="blue"
        />
        <ResultCard
          title="Deformação (mm)"
          value={deformation.toFixed(3)}
          unit="mm"
          color="green"
        />
        <ResultCard
          title="Fator de Segurança"
          value={safetyFactor.toFixed(2)}
          unit="FS"
          color={safetyFactor > 2 ? 'green' : safetyFactor > 1 ? 'yellow' : 'red'}
        />
      </div>
    </div>
  );
};

interface ResultCardProps {
  title: string;
  value: string;
  unit: string;
  color: 'blue' | 'green' | 'yellow' | 'red';
}

const ResultCard: React.FC<ResultCardProps> = ({ title, value, unit, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    red: 'bg-red-50 border-red-200 text-red-700',
  };

  return (
    <div className={`rounded-lg border-2 p-4 ${colorClasses[color]}`}>
      <p className="text-sm font-medium opacity-75">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
      <p className="text-xs opacity-60 mt-1">{unit}</p>
    </div>
  );
};
