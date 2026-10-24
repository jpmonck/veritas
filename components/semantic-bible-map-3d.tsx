'use client'

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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
    // Capture the node once: the cleanup must remove listeners and the canvas
    // from the element this effect actually mounted into, even if the ref has
    // been reassigned or nulled by the time teardown runs.
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 50);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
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

    // Helper to convert hex string to number
    const hexToNumber = (hex: string): number => {
      if (typeof hex === 'number') return hex;
      return parseInt(hex.replace('#', ''), 16);
    };

    // Create verse spheres
    const verseObjects = new Map<string, THREE.Mesh>();
    
    verses.forEach(verse => {
      const geometry = new THREE.SphereGeometry(0.3, 16, 16);
      const color = hexToNumber(verse.color || '#d4af37');
      const material = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.2,
      });
      
      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.set(verse.position[0], verse.position[1], verse.position[2]);
      
      // Add verse data for click detection
      sphere.userData = { reference: verse.reference, text: verse.text };
      
      scene.add(sphere);
      verseObjects.set(verse.reference, sphere);
    });
    
    verseObjectsRef.current = verseObjects;

    // Add cluster centers
    clusters.forEach(cluster => {
      const geometry = new THREE.SphereGeometry(1, 16, 16);
      const clusterColor = hexToNumber(cluster.color || '#d4af37');
      const material = new THREE.MeshPhongMaterial({
        color: clusterColor,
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
    let hoveredObject: THREE.Mesh | null = null;
    const originalMaterials = new Map<THREE.Mesh, THREE.MeshPhongMaterial>();

    const getMousePosition = (event: MouseEvent) => {
      if (!containerRef.current) return null;
      const rect = containerRef.current.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      };
    };

    const onMouseMove = (event: MouseEvent) => {
      const pos = getMousePosition(event);
      if (!pos || !containerRef.current) return;

      mouse.x = pos.x;
      mouse.y = pos.y;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(Array.from(verseObjects.values()));

      // Reset previous hover
      if (hoveredObject && originalMaterials.has(hoveredObject)) {
        hoveredObject.material = originalMaterials.get(hoveredObject)!;
        hoveredObject.scale.set(1, 1, 1);
      }

      if (intersects.length > 0) {
        const hovered = intersects[0].object as THREE.Mesh;
        hoveredObject = hovered;
        
        // Store original material if not already stored
        if (!originalMaterials.has(hovered)) {
          originalMaterials.set(hovered, (hovered.material as THREE.MeshPhongMaterial).clone());
        }
        
        // Highlight hovered verse
        const highlightMaterial = new THREE.MeshPhongMaterial({
          color: 0xffffff,
          emissive: 0xffffff,
          emissiveIntensity: 0.5,
        });
        hovered.material = highlightMaterial;
        hovered.scale.set(1.5, 1.5, 1.5);
        
        if (containerRef.current) {
          containerRef.current.style.cursor = 'pointer';
        }
      } else {
        hoveredObject = null;
        if (containerRef.current) {
          containerRef.current.style.cursor = 'default';
        }
      }
    };

    const onClick = (event: MouseEvent) => {
      const pos = getMousePosition(event);
      if (!pos || !containerRef.current) return;

      mouse.x = pos.x;
      mouse.y = pos.y;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(Array.from(verseObjects.values()));

      if (intersects.length > 0) {
        const verse = intersects[0].object.userData;
        setSelectedVerse(verse.reference);
        onVerseClick(verse.reference);
      }
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('click', onClick);

    // Animation loop
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      
      // Dispose of geometries and materials
      verseObjects.forEach((obj) => {
        obj.geometry.dispose();
        if (obj.material instanceof THREE.Material) {
          obj.material.dispose();
        }
      });
      
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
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
