'use client'

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

interface VerseNode {
  reference: string;
  text: string;
  position: [number, number, number];
  cluster: string;
  color: string;
}

interface Props {
  verses: VerseNode[];
  clusters: any[];
  onVerseClick: (reference: string) => void;
  onNavigateTo: (reference: string) => void;
}

export function SemanticBibleMap3D({ verses, clusters, onVerseClick, onNavigateTo }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const verseObjectsRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const [selectedVerse, setSelectedVerse] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 50);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Create verse spheres
    const verseObjects = new Map<string, THREE.Mesh>();
    
    verses.forEach(verse => {
      const geometry = new THREE.SphereGeometry(0.3, 16, 16);
      const material = new THREE.MeshPhongMaterial({
        color: verse.color || 0xd4af37,
        emissive: verse.color || 0xd4af37,
        emissiveIntensity: 0.2,
      });
      
      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.set(verse.position[0], verse.position[1], verse.position[2]);
      
      // Add hover effect
      sphere.userData = { reference: verse.reference, text: verse.text };
      
      // Click handler
      sphere.on('click', () => {
        setSelectedVerse(verse.reference);
        onVerseClick(verse.reference);
      });
      
      scene.add(sphere);
      verseObjects.set(verse.reference, sphere);
    });
    
    verseObjectsRef.current = verseObjects;

    // Add cluster centers
    clusters.forEach(cluster => {
      const geometry = new THREE.SphereGeometry(1, 16, 16);
      const material = new THREE.MeshPhongMaterial({
        color: cluster.color,
        transparent: true,
        opacity: 0.3,
        wireframe: true,
      });
      
      const clusterMesh = new THREE.Mesh(geometry, material);
      clusterMesh.position.set(
        cluster.center[0],
        cluster.center[1],
        cluster.center[2]
      );
      scene.add(clusterMesh);
    });

    // Add raycaster for mouse interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseMove = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(Array.from(verseObjects.values()));

      if (intersects.length > 0) {
        document.body.style.cursor = 'pointer';
        // Highlight hovered verse
        const hovered = intersects[0].object as THREE.Mesh;
        hovered.material = new THREE.MeshPhongMaterial({
          color: 0xffffff,
          emissive: 0xffffff,
          emissiveIntensity: 0.5,
        });
      } else {
        document.body.style.cursor = 'default';
      }
    };

    const onClick = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(Array.from(verseObjects.values()));

      if (intersects.length > 0) {
        const verse = intersects[0].object.userData;
        setSelectedVerse(verse.reference);
        onVerseClick(verse.reference);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      renderer.dispose();
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [verses, clusters, onVerseClick]);

  return (
    <div className="w-full h-[600px] relative">
      <div ref={containerRef} className="w-full h-full" />
      
      {/* Controls */}
      <div className="absolute top-4 left-4 bg-card/90 backdrop-blur p-4 rounded-lg border">
        <h3 className="font-serif text-lg mb-2">Semantic Bible Map</h3>
        <p className="text-sm text-muted-foreground mb-2">
          Navigate through the Bible in semantic space
        </p>
        <div className="space-y-1 text-xs">
          <p>• Drag to rotate</p>
          <p>• Scroll to zoom</p>
          <p>• Click verse to explore</p>
        </div>
      </div>

      {/* Selected verse info */}
      {selectedVerse && (
        <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur p-4 rounded-lg border max-w-md">
          <h4 className="font-serif font-semibold mb-2">{selectedVerse}</h4>
          <button
            onClick={() => onNavigateTo(selectedVerse)}
            className="text-sm text-accent hover:underline"
          >
            Navigate to this passage →
          </button>
        </div>
      )}
    </div>
  );
}

