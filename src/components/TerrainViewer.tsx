import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CSS2DRenderer,
  CSS2DObject,
} from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { PEAKS_DATA, type Peak, type CampPoint } from '../data/peaksData';
import type { TimeOfDay } from './WeatherOverlay';
import {
  loadHimalayaBeltDem,
  beltLngLatToWorldXZ,
  beltWorldXZToLngLat,
  sampleBeltElevationAtLngLat,
  getPeaksSortedWestToEast,
  loadPeakDemGrid,
  sampleDemAtLngLat,
  lngLatToWorldXYZ,
  type BeltDemResult,
} from '../utils/demLoader';
import { Play, Pause, SkipForward, Globe, Mountain, Compass } from 'lucide-react';

export interface TelemetryData {
  lng: number;
  lat: number;
  zoom: number;
  pitch: number;
  bearing: number;
  cameraAltitude: number;
}

export type ViewSceneMode = 'geo-belt' | 'single';
export type TourOrderMode = 'west-to-east' | 'rank';

interface TerrainViewerProps {
  selectedPeak: Peak;
  onSelectPeak: (peak: Peak) => void;
  showRoutes: boolean;
  showCamps: boolean;
  autoOrbit: boolean;
  flightMode: 'guided' | 'drone';
  terrainExaggeration: number;
  timeOfDay: TimeOfDay;
  onTelemetryChange: (telemetry: TelemetryData) => void;
  selectedCamp: CampPoint | null;
  onSelectCamp: (camp: CampPoint | null) => void;
  flyToTrigger: number;
  overviewMode: boolean;
  onExitOverview: () => void;
  onOpenGallery: () => void;
}

const BELT_BASE_ELEVATION = 1200; // Base reference for the continental Himalaya-Karakoram belt
const SINGLE_BASE_ELEVATION = 3600; // Base reference for single peak close-up diorama

const VERTEX_SHADER = `
  attribute float aElevation;
  varying float vElevation;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  void main() {
    vElevation = aElevation;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbientColor;
  uniform vec3 uFogColor;
  uniform float uShowContours;
  uniform float uShowDeathZone;

  varying float vElevation;
  varying vec3 vNormalWorld;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 n = normalize(vNormalWorld);
    float slope = 1.0 - clamp(n.y, 0.0, 1.0);
    float micro = noise(vWorldPos.xz * 0.45) * 0.5 + noise(vWorldPos.xz * 1.8) * 0.25;

    // 1. Hypsometric Elevation Color Bands from Indo-Gangetic Plains (500m) -> Tibetan Plateau (4,800m) -> 8,848m Summits
    vec3 colLowland = vec3(0.05, 0.11, 0.16);    // < 2,500m: Deep sub-Himalayan foothills & gorges
    vec3 colValley = vec3(0.10, 0.19, 0.26);     // 2,500m ~ 4,500m: Alpine valleys & lower glaciers
    vec3 colPlateau = vec3(0.21, 0.29, 0.37);    // 4,500m ~ 5,800m: Tibetan Plateau & Baltoro/Khumbu Base Camps
    vec3 colGranite = vec3(0.38, 0.47, 0.57);    // 5,800m ~ 7,000m: High rock & ice walls
    vec3 colSubSnow = vec3(0.68, 0.78, 0.88);    // 7,000m ~ 7,900m: High snowfields
    vec3 colDeathZone = vec3(0.97, 0.99, 1.00);  // > 8,000m: Pure brilliant 8000er summit snow
    vec3 colSteepCliff = vec3(0.12, 0.15, 0.21); // Sheer granite cliff faces

    vec3 baseColor = colLowland;
    baseColor = mix(baseColor, colValley, smoothstep(1800.0, 3800.0, vElevation));
    baseColor = mix(baseColor, colPlateau, smoothstep(3800.0, 5200.0, vElevation));
    baseColor = mix(baseColor, colGranite, smoothstep(5200.0, 6400.0, vElevation));
    baseColor = mix(baseColor, colSubSnow, smoothstep(6400.0, 7450.0, vElevation));
    baseColor = mix(baseColor, colDeathZone, smoothstep(7450.0, 8100.0, vElevation));

    float cliffMask = smoothstep(0.28, 0.58, slope + (micro - 0.35) * 0.15);
    cliffMask *= mix(1.0, 0.62, smoothstep(7800.0, 8600.0, vElevation));
    baseColor = mix(baseColor, colSteepCliff * (0.8 + micro * 0.4), cliffMask);

    // 2. Directional Sun Lighting + Back Rim
    float diff = max(dot(n, normalize(uSunDir)), 0.0);
    vec3 backDir = normalize(vec3(-uSunDir.x, 0.3, -uSunDir.z));
    float backDiff = max(dot(n, backDir), 0.0) * 0.28;

    vec3 litColor = baseColor * (uAmbientColor + uSunColor * diff * 1.15 + vec3(0.25, 0.38, 0.55) * backDiff);

    // 3. Topographic Contour Lines (100m minor, 500m major)
    if (uShowContours > 0.5) {
      float df = max(fwidth(vElevation), 2.0);
      float d100 = abs(fract(vElevation / 100.0 + 0.5) - 0.5) * 100.0;
      float line100 = 1.0 - smoothstep(df * 0.7, df * 1.6, d100);

      float d500 = abs(fract(vElevation / 500.0 + 0.5) - 0.5) * 500.0;
      float line500 = 1.0 - smoothstep(df * 0.9, df * 2.1, d500);

      vec3 minorCol = mix(vec3(0.05, 0.1, 0.18), vec3(0.2, 0.55, 0.85), smoothstep(5000.0, 7800.0, vElevation));
      vec3 majorCol = vec3(0.35, 0.78, 0.98);

      litColor = mix(litColor, minorCol, line100 * 0.26);
      litColor = mix(litColor, majorCol, line500 * 0.56);
    }

    // 4. 8,000m DEATH ZONE Laser Contour Ring
    if (uShowDeathZone > 0.5) {
      float df = max(fwidth(vElevation), 3.0);
      float dist8000 = abs(vElevation - 8000.0);
      float line8000 = 1.0 - smoothstep(df * 1.2, df * 3.0, dist8000);
      float glow8000 = exp(-dist8000 * 0.032) * 0.45;

      float above8000 = smoothstep(7990.0, 8040.0, vElevation);
      litColor = mix(litColor, litColor * vec3(1.06, 0.97, 0.92), above8000 * 0.35);

      vec3 laserCol = vec3(1.0, 0.28, 0.18);
      litColor = mix(litColor, laserCol, clamp(line8000 + glow8000, 0.0, 1.0));
    }

    // 5. Distance atmospheric perspective
    float camDist = length(cameraPosition - vWorldPos);
    float fogFactor = smoothstep(320.0, 1200.0, camDist);
    litColor = mix(litColor, uFogColor, fogFactor * 0.58);

    gl_FragColor = vec4(litColor, 1.0);
  }
`;

export const TerrainViewer: React.FC<TerrainViewerProps> = ({
  selectedPeak,
  onSelectPeak,
  showRoutes,
  showCamps,
  autoOrbit,
  flightMode,
  terrainExaggeration,
  timeOfDay,
  onTelemetryChange,
  onSelectCamp,
  flyToTrigger,
  overviewMode,
  onExitOverview,
  onOpenGallery,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Default to 'geo-belt' so all 14 peaks sit on their REAL geographic coordinates in one continuous Himalaya-Karakoram 3D terrain!
  const [sceneMode, setSceneMode] = useState<ViewSceneMode>('geo-belt');
  const [tourOrder, setTourOrder] = useState<TourOrderMode>('west-to-east');
  const [isAutoTourPlaying, setIsAutoTourPlaying] = useState<boolean>(false);
  const [isLoadingDem, setIsLoadingDem] = useState<boolean>(true);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showDeathZone, setShowDeathZone] = useState<boolean>(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const labelRendererRef = useRef<CSS2DRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const beltGroupRef = useRef<THREE.Group | null>(null);
  const singleGroupRef = useRef<THREE.Group | null>(null);
  const routeGroupRef = useRef<THREE.Group | null>(null);
  const labelGroupRef = useRef<THREE.Group | null>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial | null>(null);

  const beltDemRef = useRef<BeltDemResult | null>(null);
  const keysPressedRef = useRef<Set<string>>(new Set());

  const cameraFlightAnimRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    startTime: number;
    duration: number;
  } | null>(null);

  const clearLabelGroup = (group: THREE.Group | null) => {
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0] as CSS2DObject;
      if (child.element && child.element.parentNode) {
        child.element.parentNode.removeChild(child.element);
      }
      group.remove(child);
    }
  };

  const clearMeshGroup = (group: THREE.Group | null) => {
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      child.geometry?.dispose();
      group.remove(child);
    }
  };

  // Convert elevation in meters to Three.js Y height on the Geographic Belt
  const beltElevToY = (elevMeters: number, exag: number) =>
    Math.max(0, elevMeters - BELT_BASE_ELEVATION) * exag * 0.0085;

  // 1. Initialize Three.js Scene, Camera, Renderers, Controls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030816');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / container.clientHeight,
      0.5,
      2400
    );
    const [initX, initZ] = beltLngLatToWorldXZ(selectedPeak.coords[0], selectedPeak.coords[1]);
    camera.position.set(initX - 28, 95, initZ + 65);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(container.clientWidth, container.clientHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.left = '0px';
    labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(labelRenderer.domElement);
    labelRendererRef.current = labelRenderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 10;
    controls.maxDistance = 950;
    controls.target.set(initX, 45, initZ);
    controlsRef.current = controls;

    shaderMatRef.current = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(0.7, 0.55, 0.45).normalize() },
        uSunColor: { value: new THREE.Color('#ffffff') },
        uAmbientColor: { value: new THREE.Color('#334155') },
        uFogColor: { value: new THREE.Color('#030816') },
        uShowContours: { value: 1.0 },
        uShowDeathZone: { value: 1.0 },
      },
      extensions: {
        derivatives: true,
      } as never,
    });

    // Reference Latitude/Longitude Grid under the Himalaya-Karakoram Belt
    const gridHelper = new THREE.GridHelper(1100, 44, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -0.2;
    scene.add(gridHelper);

    const beltGroup = new THREE.Group();
    const singleGroup = new THREE.Group();
    const routeGroup = new THREE.Group();
    const labelGroup = new THREE.Group();

    scene.add(beltGroup);
    scene.add(singleGroup);
    scene.add(routeGroup);
    scene.add(labelGroup);

    beltGroupRef.current = beltGroup;
    singleGroupRef.current = singleGroup;
    routeGroupRef.current = routeGroup;
    labelGroupRef.current = labelGroup;

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current || !labelRendererRef.current)
        return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
      labelRendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearLabelGroup(labelGroupRef.current);
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      if (labelRenderer.domElement.parentNode) {
        labelRenderer.domElement.parentNode.removeChild(labelRenderer.domElement);
      }
    };
  }, []);

  // 2. Step through peaks in either West-to-East Geographic Traverse order or Rank order
  const getNextPeakInSequence = (current: Peak, order: TourOrderMode): Peak => {
    const list = order === 'west-to-east' ? getPeaksSortedWestToEast() : PEAKS_DATA;
    const idx = list.findIndex((p) => p.id === current.id);
    return list[(idx + 1) % list.length];
  };

  useEffect(() => {
    if (!isAutoTourPlaying) return;
    const timer = setInterval(() => {
      onSelectPeak(getNextPeakInSequence(selectedPeak, tourOrder));
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoTourPlaying, selectedPeak, tourOrder, onSelectPeak]);

  // 3. Build the Real Geographic Himalaya-Karakoram 3D Belt OR Single Peak Close-up
  useEffect(() => {
    const beltGroup = beltGroupRef.current;
    const singleGroup = singleGroupRef.current;
    const routeGroup = routeGroupRef.current;
    const labelGroup = labelGroupRef.current;
    const shaderMat = shaderMatRef.current;

    if (!beltGroup || !singleGroup || !routeGroup || !labelGroup || !shaderMat) return;

    clearMeshGroup(beltGroup);
    clearMeshGroup(singleGroup);
    clearMeshGroup(routeGroup);
    clearLabelGroup(labelGroup);

    let cancelled = false;

    if (sceneMode === 'geo-belt') {
      const renderBeltScene = (belt: BeltDemResult) => {
        if (cancelled) return;
        setIsLoadingDem(false);

        const geom = new THREE.PlaneGeometry(
          belt.worldWidth,
          belt.worldDepth,
          belt.cols - 1,
          belt.rows - 1
        );
        geom.rotateX(-Math.PI / 2);

        const posAttr = geom.attributes.position;
        const elevArray = new Float32Array(posAttr.count);

        for (let i = 0; i < posAttr.count; i++) {
          const elev = belt.elevations[i];
          elevArray[i] = elev;
          posAttr.setY(i, beltElevToY(elev, terrainExaggeration));
        }

        geom.setAttribute('aElevation', new THREE.BufferAttribute(elevArray, 1));
        geom.computeVertexNormals();

        const mesh = new THREE.Mesh(geom, shaderMat);
        beltGroup.add(mesh);

        // Add Regional Cluster Labels on the 3D Map (Karakoram Baltoro, Western Himalaya, Central Nepal, Khumbu/Everest, Sikkim)
        const regions = [
          { name: '카라코람 산맥 · 발토로 빙하군 (파키스탄)', lng: 76.55, lat: 36.25, color: '#c084fc' },
          { name: '서부 히말라야 · 낭가파르바트 (파키스탄)', lng: 74.58, lat: 34.65, color: '#38bdf8' },
          { name: '중부 네팔 히말라야 (다울라기리 · 안나푸르나 · 마나슬루)', lng: 84.0, lat: 28.0, color: '#38bdf8' },
          { name: '마할랑구르 히말 · 쿰부 (초오유 · 에베레스트 · 로체 · 마칼루)', lng: 86.85, lat: 27.35, color: '#fbbf24' },
          { name: '동부 히말라야 · 시킴 (칸첸중가)', lng: 88.15, lat: 27.15, color: '#38bdf8' },
        ];

        regions.forEach((reg) => {
          const [rx, rz] = beltLngLatToWorldXZ(reg.lng, reg.lat);
          const regEl = document.createElement('div');
          regEl.innerHTML = `
            <div class="px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-slate-700/80 text-[10px] font-mono tracking-wide shadow-md whitespace-nowrap" style="color: ${reg.color}">
              ◆ ${reg.name}
            </div>
          `;
          const regLabel = new CSS2DObject(regEl);
          regLabel.position.set(rx, 14, rz);
          labelGroup.add(regLabel);
        });

        // Build West-to-East Geographic Sky-Bridge connecting all 14 peaks along the Himalayan Arc!
        const sortedWestEast = getPeaksSortedWestToEast();
        const arcPoints: THREE.Vector3[] = [];

        sortedWestEast.forEach((peak) => {
          const [px, pz] = beltLngLatToWorldXZ(peak.coords[0], peak.coords[1]);
          const py = beltElevToY(peak.elevation, terrainExaggeration);
          arcPoints.push(new THREE.Vector3(px, py + 2.5, pz));

          const isSelected = peak.id === selectedPeak.id;
          const pillarHeight = isSelected ? 10 : 5;
          const pillarGeom = new THREE.CylinderGeometry(
            isSelected ? 0.42 : 0.2,
            isSelected ? 0.42 : 0.2,
            pillarHeight,
            10
          );
          const pillarMat = new THREE.MeshBasicMaterial({
            color: isSelected ? 0xf59e0b : peak.range === 'Himalaya' ? 0x38bdf8 : 0xa855f7,
          });
          const pillar = new THREE.Mesh(pillarGeom, pillarMat);
          pillar.position.set(px, py + pillarHeight / 2, pz);
          routeGroup.add(pillar);

          // Interactive Summit Badge at its exact geographic [lng, lat]
          const labelEl = document.createElement('div');
          labelEl.style.pointerEvents = 'auto';
          labelEl.className = 'cursor-pointer';
          labelEl.innerHTML = `
            <div class="flex flex-col items-center transition-transform duration-300 ${
              isSelected ? 'scale-115 z-30' : 'opacity-85 hover:opacity-100 hover:scale-105'
            }">
              <div class="px-2.5 py-0.5 rounded-full border shadow-xl flex items-center gap-1 whitespace-nowrap ${
                isSelected
                  ? 'bg-amber-500 border-white text-slate-950 font-extrabold shadow-amber-500/50'
                  : 'bg-slate-950/90 border-slate-600 text-slate-100 hover:border-amber-400'
              }">
                <span class="px-1 rounded-full text-[9px] font-mono font-bold ${
                  isSelected ? 'bg-slate-950 text-amber-400' : 'bg-slate-800 text-amber-400'
                }">#${peak.rank}</span>
                <span class="text-[11px] font-bold">${peak.nameKo}</span>
                <span class="text-[10px] font-mono ${
                  isSelected ? 'text-slate-950 font-extrabold' : 'text-amber-300'
                }">${peak.elevation}m</span>
              </div>
              ${
                isSelected
                  ? `<button class="open-gallery-btn mt-1 px-2 py-0.5 rounded-full bg-slate-950/90 hover:bg-amber-400 text-amber-300 hover:text-slate-950 border border-amber-400/60 text-[9px] font-bold shadow transition">📷 사진 10장 보기</button>`
                  : ''
              }
            </div>
          `;
          labelEl.addEventListener('click', (e) => {
            e.stopPropagation();
            if ((e.target as HTMLElement).classList.contains('open-gallery-btn')) {
              onOpenGallery();
              return;
            }
            onExitOverview();
            onSelectPeak(peak);
          });

          const cssLabel = new CSS2DObject(labelEl);
          cssLabel.position.set(px, py + pillarHeight + 2.2, pz);
          labelGroup.add(cssLabel);
        });

        // Draw the Golden Himalayan Arc Sky-Line connecting all 14 peaks in real geographic order
        if (showRoutes && arcPoints.length >= 2) {
          const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
          const arcGeom = new THREE.TubeGeometry(arcCurve, 240, 0.25, 8, false);
          const arcMat = new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.55,
          });
          routeGroup.add(new THREE.Mesh(arcGeom, arcMat));
        }

        // Also draw the selected peak's climbing route on the geographic belt
        if (showRoutes) {
          const [sx, sz] = beltLngLatToWorldXZ(selectedPeak.coords[0], selectedPeak.coords[1]);
          const sy = beltElevToY(selectedPeak.elevation, terrainExaggeration);

          selectedPeak.routes.forEach((route) => {
            const rPts: THREE.Vector3[] = [];
            route.coordinates.forEach(([lng, lat], idx) => {
              const [wx, wz] = beltLngLatToWorldXZ(lng, lat);
              const elev = sampleBeltElevationAtLngLat(belt, lng, lat);
              const t = idx / Math.max(1, route.coordinates.length - 1);
              const wy = beltElevToY(Math.max(elev, 5200 + t * 3200), terrainExaggeration);
              rPts.push(new THREE.Vector3(wx, wy + 0.8, wz));
            });
            rPts.push(new THREE.Vector3(sx, sy + 1.0, sz));

            if (rPts.length >= 2) {
              const rCurve = new THREE.CatmullRomCurve3(rPts);
              const rGeom = new THREE.TubeGeometry(rCurve, 48, 0.32, 8, false);
              const rMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(route.color) });
              routeGroup.add(new THREE.Mesh(rGeom, rMat));
            }
          });
        }
      };

      if (beltDemRef.current) {
        renderBeltScene(beltDemRef.current);
      } else {
        setIsLoadingDem(true);
        loadHimalayaBeltDem(360, 225).then((belt) => {
          beltDemRef.current = belt;
          renderBeltScene(belt);
        });
      }
    } else {
      // Single Peak High-Res 18km x 18km Deep-Dive Mode
      setIsLoadingDem(true);
      loadPeakDemGrid(
        selectedPeak.coords[0],
        selectedPeak.coords[1],
        selectedPeak.elevation,
        192,
        18000
      ).then((dem) => {
        if (cancelled) return;
        setIsLoadingDem(false);

        const sizeUnits = dem.spanMeters * 0.01;
        const segs = dem.gridSize - 1;
        const geom = new THREE.PlaneGeometry(sizeUnits, sizeUnits, segs, segs);
        geom.rotateX(-Math.PI / 2);

        const posAttr = geom.attributes.position;
        const elevArray = new Float32Array(posAttr.count);
        for (let i = 0; i < posAttr.count; i++) {
          const elev = dem.elevations[i];
          elevArray[i] = elev;
          posAttr.setY(i, Math.max(0, elev - SINGLE_BASE_ELEVATION) * terrainExaggeration * 0.01);
        }
        geom.setAttribute('aElevation', new THREE.BufferAttribute(elevArray, 1));
        geom.computeVertexNormals();

        const mesh = new THREE.Mesh(geom, shaderMat);
        singleGroup.add(mesh);

        const [sumX, sumY, sumZ] = lngLatToWorldXYZ(
          dem,
          selectedPeak.coords[0],
          selectedPeak.coords[1],
          selectedPeak.elevation,
          terrainExaggeration,
          SINGLE_BASE_ELEVATION
        );

        const summitEl = document.createElement('div');
        summitEl.innerHTML = `
          <div class="px-3 py-1 rounded-full bg-amber-500 text-slate-950 font-extrabold text-xs shadow-xl border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
            <span class="px-1.5 py-0.2 rounded-full bg-slate-950 text-amber-400 font-mono text-[10px]">#${selectedPeak.rank}</span>
            <span>${selectedPeak.nameKo} 정상</span>
            <span class="font-mono">${selectedPeak.elevation.toLocaleString()}m</span>
          </div>
        `;
        const summitLabel = new CSS2DObject(summitEl);
        summitLabel.position.set(sumX, sumY + 6, sumZ);
        labelGroup.add(summitLabel);

        if (showRoutes) {
          selectedPeak.routes.forEach((route) => {
            const curvePoints: THREE.Vector3[] = [];
            const coords = route.coordinates;
            for (let i = 0; i < coords.length - 1; i++) {
              const [lng0, lat0] = coords[i];
              const [lng1, lat1] = coords[i + 1];
              for (let s = 0; s < 10; s++) {
                const t = s / 10;
                const lng = lng0 + (lng1 - lng0) * t;
                const lat = lat0 + (lat1 - lat0) * t;
                const demElev = sampleDemAtLngLat(dem, lng, lat);
                const [wx, wy, wz] = lngLatToWorldXYZ(
                  dem,
                  lng,
                  lat,
                  demElev,
                  terrainExaggeration,
                  SINGLE_BASE_ELEVATION
                );
                curvePoints.push(new THREE.Vector3(wx, wy + 0.65, wz));
              }
            }
            curvePoints.push(new THREE.Vector3(sumX, sumY + 0.7, sumZ));
            if (curvePoints.length >= 2) {
              const curve = new THREE.CatmullRomCurve3(curvePoints);
              const tubeGeom = new THREE.TubeGeometry(curve, 96, 0.38, 8, false);
              const tubeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(route.color) });
              routeGroup.add(new THREE.Mesh(tubeGeom, tubeMat));
            }
          });
        }

        if (showCamps) {
          selectedPeak.routes.forEach((route) => {
            route.camps.forEach((camp) => {
              if (camp.type === 'SUMMIT') return;
              const demElev = sampleDemAtLngLat(dem, camp.coords[0], camp.coords[1]);
              const [cx, cy, cz] = lngLatToWorldXYZ(
                dem,
                camp.coords[0],
                camp.coords[1],
                Math.max(demElev, camp.elevation * 0.92),
                terrainExaggeration,
                SINGLE_BASE_ELEVATION
              );

              const campEl = document.createElement('div');
              campEl.style.pointerEvents = 'auto';
              campEl.className = 'cursor-pointer';
              campEl.innerHTML = `
                <div class="px-2 py-0.5 rounded border text-[10px] font-mono font-bold shadow-lg bg-sky-500/95 border-sky-200 text-slate-950 whitespace-nowrap">
                  ${camp.name} · ${camp.elevation.toLocaleString()}m
                </div>
              `;
              campEl.addEventListener('click', () => onSelectCamp(camp));
              const campLabel = new CSS2DObject(campEl);
              campLabel.position.set(cx, cy + 3.8, cz);
              labelGroup.add(campLabel);
            });
          });
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [
    sceneMode,
    selectedPeak,
    terrainExaggeration,
    showRoutes,
    showCamps,
    showDeathZone,
    onSelectPeak,
    onSelectCamp,
    onExitOverview,
  ]);

  // 4. Camera Flight along the Real Geographic Coordinates of the 14 Peaks
  useEffect(() => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    if (sceneMode === 'geo-belt') {
      if (overviewMode) {
        // High-altitude overview of the entire 2,400km Himalaya-Karakoram Arc (74°E ~ 89°E)
        cameraFlightAnimRef.current = {
          active: true,
          startPos: camera.position.clone(),
          endPos: new THREE.Vector3(0, 290, 440),
          startTarget: controls.target.clone(),
          endTarget: new THREE.Vector3(0, 30, -15),
          startTime: performance.now(),
          duration: 1800,
        };
      } else {
        const [px, pz] = beltLngLatToWorldXZ(selectedPeak.coords[0], selectedPeak.coords[1]);
        const py = beltElevToY(selectedPeak.elevation, terrainExaggeration);

        // Position camera looking from South-West toward North-East along the Himalayan range
        // so neighboring peaks (e.g., Lhotse/Makalu/Cho Oyu next to Everest, or Broad Peak/G1/G2 next to K2)
        // are clearly visible right beside the selected peak!
        cameraFlightAnimRef.current = {
          active: true,
          startPos: camera.position.clone(),
          endPos: new THREE.Vector3(px - 24, py + 24, pz + 52),
          startTarget: controls.target.clone(),
          endTarget: new THREE.Vector3(px + 6, py * 0.82, pz - 6),
          startTime: performance.now(),
          duration: 1600,
        };
      }
    } else {
      cameraFlightAnimRef.current = {
        active: true,
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(-35, 78, 75),
        startTarget: controls.target.clone(),
        endTarget: new THREE.Vector3(0, 42, 0),
        startTime: performance.now(),
        duration: 1500,
      };
    }
  }, [selectedPeak, sceneMode, overviewMode, flyToTrigger, terrainExaggeration]);

  // 5. Render Loop & Keyboard Free Flight across the Himalaya-Karakoram Belt
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
      keysPressedRef.current.add(e.key.toLowerCase());
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let frameId: number;
    let lastTelemetryTime = 0;

    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);

      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const renderer = rendererRef.current;
      const labelRenderer = labelRendererRef.current;
      const controls = controlsRef.current;

      if (!scene || !camera || !renderer || !controls) return;

      const anim = cameraFlightAnimRef.current;
      if (anim && anim.active) {
        const t = Math.min(1, (now - anim.startTime) / anim.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(anim.startPos, anim.endPos, ease);
        controls.target.lerpVectors(anim.startTarget, anim.endTarget, ease);
        if (t >= 1) anim.active = false;
      } else {
        controls.autoRotate = autoOrbit && flightMode === 'guided' && !overviewMode;
        controls.autoRotateSpeed = 0.5;

        const keys = keysPressedRef.current;
        if (keys.size > 0) {
          const forward = new THREE.Vector3();
          camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();

          const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
          const moveSpeed = 1.4;
          const delta = new THREE.Vector3();

          if (keys.has('w') || keys.has('arrowup')) delta.addScaledVector(forward, moveSpeed);
          if (keys.has('s') || keys.has('arrowdown')) delta.addScaledVector(forward, -moveSpeed);
          if (keys.has('a') || keys.has('arrowleft')) delta.addScaledVector(right, -moveSpeed);
          if (keys.has('d') || keys.has('arrowright')) delta.addScaledVector(right, moveSpeed);
          if (keys.has('q')) delta.y += moveSpeed * 0.75;
          if (keys.has('e')) delta.y -= moveSpeed * 0.75;

          camera.position.add(delta);
          controls.target.add(delta);
          camera.position.y = Math.max(6, camera.position.y);
        }
      }

      controls.update();
      renderer.render(scene, camera);
      if (labelRenderer) labelRenderer.render(scene, camera);

      if (now - lastTelemetryTime > 150) {
        lastTelemetryTime = now;
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        const headingRad = Math.atan2(dir.x, -dir.z);
        const bearing = Math.round(((headingRad * 180) / Math.PI + 360) % 360);
        const pitch = Math.round(Math.acos(Math.max(-1, Math.min(1, -dir.y))) * (180 / Math.PI));

        const [curLng, curLat] =
          sceneMode === 'geo-belt'
            ? beltWorldXZToLngLat(controls.target.x, controls.target.z)
            : [selectedPeak.coords[0], selectedPeak.coords[1]];

        const realAltMeters = Math.round(
          BELT_BASE_ELEVATION + (camera.position.y / (terrainExaggeration * 0.0085))
        );

        onTelemetryChange({
          lng: Number(curLng.toFixed(4)),
          lat: Number(curLat.toFixed(4)),
          zoom: 13,
          pitch,
          bearing,
          cameraAltitude: Math.max(3800, realAltMeters),
        });
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    autoOrbit,
    flightMode,
    overviewMode,
    sceneMode,
    selectedPeak,
    terrainExaggeration,
    onTelemetryChange,
  ]);

  // 6. Update Shader Lighting & Contour Uniforms
  useEffect(() => {
    const mat = shaderMatRef.current;
    const scene = sceneRef.current;
    if (!mat || !scene) return;

    mat.uniforms.uShowContours.value = showContours ? 1.0 : 0.0;
    mat.uniforms.uShowDeathZone.value = showDeathZone ? 1.0 : 0.0;

    if (timeOfDay === 'dawn') {
      mat.uniforms.uSunDir.value.set(0.85, 0.28, 0.35).normalize();
      mat.uniforms.uSunColor.value.set('#fda4af');
      mat.uniforms.uAmbientColor.value.set('#312e81');
      mat.uniforms.uFogColor.value.set('#0f0a1c');
      scene.background = new THREE.Color('#0f0a1c');
    } else if (timeOfDay === 'alpenglow') {
      mat.uniforms.uSunDir.value.set(-0.85, 0.25, 0.45).normalize();
      mat.uniforms.uSunColor.value.set('#fb923c');
      mat.uniforms.uAmbientColor.value.set('#3b1d5e');
      mat.uniforms.uFogColor.value.set('#14091c');
      scene.background = new THREE.Color('#14091c');
    } else if (timeOfDay === 'night') {
      mat.uniforms.uSunDir.value.set(0.2, 0.8, -0.5).normalize();
      mat.uniforms.uSunColor.value.set('#64748b');
      mat.uniforms.uAmbientColor.value.set('#0f172a');
      mat.uniforms.uFogColor.value.set('#02040a');
      scene.background = new THREE.Color('#02040a');
    } else {
      mat.uniforms.uSunDir.value.set(0.65, 0.6, 0.45).normalize();
      mat.uniforms.uSunColor.value.set('#ffffff');
      mat.uniforms.uAmbientColor.value.set('#334155');
      mat.uniforms.uFogColor.value.set('#030816');
      scene.background = new THREE.Color('#030816');
    }
  }, [timeOfDay, showContours, showDeathZone]);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950">
      <div ref={mountRef} className="w-full h-full" />

      {/* Top-Center Real Geographic Himalaya-Karakoram Belt Controller */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-amber-500/40 shadow-2xl">
        {/* Scene Mode: Real Geographic 14-Peak Belt vs Single Peak 18km Close-Up */}
        <div className="flex items-center bg-slate-900 rounded-xl p-0.5 border border-slate-800">
          <button
            onClick={() => setSceneMode('geo-belt')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              sceneMode === 'geo-belt'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            실제 지리 14좌 산맥 벨트
          </button>
          <button
            onClick={() => {
              onExitOverview();
              setSceneMode('single');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              sceneMode === 'single'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Mountain className="w-3.5 h-3.5" />
            단독 18km 정밀 지형
          </button>
        </div>

        {/* Tour Sequence Order: Geographic West-to-East vs Elevation Rank */}
        <button
          onClick={() =>
            setTourOrder((o) => (o === 'west-to-east' ? 'rank' : 'west-to-east'))
          }
          title="종주 비행 순서 전환 (서→동 지리순 / 1~14위 고도순)"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 text-sky-400" />
          <span>
            {tourOrder === 'west-to-east'
              ? '순서: 서→동 실제 지리순'
              : '순서: 1위→14위 고도순'}
          </span>
        </button>

        {/* Continuous Auto-Flight Play/Pause */}
        <button
          onClick={() => {
            onExitOverview();
            setIsAutoTourPlaying((p) => !p);
          }}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
            isAutoTourPlaying
              ? 'bg-rose-500 text-white border-rose-300 animate-pulse'
              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
          }`}
        >
          {isAutoTourPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              종주 비행 일시정지
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              14좌 연속 종주 비행
            </>
          )}
        </button>

        {/* Next Peak Quick Jump */}
        <button
          onClick={() => {
            onExitOverview();
            onSelectPeak(getNextPeakInSequence(selectedPeak, tourOrder));
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
        >
          <span>다음 봉우리</span>
          <SkipForward className="w-3.5 h-3.5 text-amber-400" />
        </button>
      </div>

      {/* Right-Bottom Elevation Shader & 8000m Death Zone Legend */}
      <div className="fixed right-4 bottom-40 z-30 flex flex-col gap-2 p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 shadow-xl w-52">
        <div className="text-[11px] font-bold text-slate-300 flex items-center justify-between">
          <span>3D 고도 셰이더 범례</span>
          <span className="text-[9px] font-mono text-amber-400">HYPSOMETRIC</span>
        </div>

        <div className="space-y-1">
          <div
            className="h-2.5 w-full rounded-full border border-slate-700"
            style={{
              background:
                'linear-gradient(90deg, #0d1c29 0%, #304557 30%, #617891 58%, #adC6e0 78%, #f8fafc 92%, #ef4444 100%)',
            }}
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-400">
            <span>2,000m</span>
            <span>5,000m</span>
            <span>7,000m</span>
            <span className="text-rose-400 font-bold">8,000m+</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-800/80">
          <button
            onClick={() => setShowContours((p) => !p)}
            className={`py-1 px-2 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${
              showContours
                ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            100m 등고선
          </button>
          <button
            onClick={() => setShowDeathZone((p) => !p)}
            className={`py-1 px-2 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${
              showDeathZone
                ? 'bg-rose-500/25 border-rose-400 text-rose-300'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
          >
            8000m 데스존
          </button>
        </div>
      </div>

      {isLoadingDem && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs">
          <div className="px-5 py-3 rounded-2xl bg-slate-900/95 border border-amber-400/50 text-amber-300 text-xs font-mono font-bold shadow-2xl flex items-center gap-2.5">
            <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
            히말라야 · 카라코람 실제 지리 벨트 (74°E ~ 89°E) 3D 지형 생성 중...
          </div>
        </div>
      )}
    </div>
  );
};
