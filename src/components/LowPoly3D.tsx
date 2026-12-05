import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  evaluateSeismicDisplacement,
  fbm3D,
  getBiomeFacetColor,
  LOW_POLY_BIOMES,
  stepSeismicWaves,
  type LowPolySettings,
  type SeismicShockwave,
} from '../lab/modules/lowPolyLab';

interface LowPoly3DProps {
  settings: LowPolySettings;
  paused: boolean;
  shatterTrigger: number;
  onTelemetry: (text: string) => void;
}

const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _ab = new THREE.Vector3();
const _ac = new THREE.Vector3();
const _nrm = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface FracturableMeshData {
  mesh: THREE.Mesh;
  basePos: Float32Array;
  faceCenters: Float32Array;
  faceNormals: Float32Array;
  faceSeeds: Float32Array;
  faceCount: number;
}

function buildFracturableGeometry(
  rawGeo: THREE.BufferGeometry,
  settings: LowPolySettings,
  mode: 'sphere' | 'island' | 'relic' | 'peaks',
): { geo: THREE.BufferGeometry; data: Omit<FracturableMeshData, 'mesh'> } {
  const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
  rawGeo.dispose();

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const vertCount = posAttr.count;
  const faceCount = Math.floor(vertCount / 3);

  // Displace vertices deterministically by world archetype
  for (let i = 0; i < vertCount; i += 1) {
    let x = arr[i * 3];
    let y = arr[i * 3 + 1];
    let z = arr[i * 3 + 2];

    if (mode === 'sphere') {
      const len = Math.max(0.0001, Math.hypot(x, y, z));
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;
      const elev = fbm3D(nx * 1.45, ny * 1.45, nz * 1.45) * 0.45 * settings.relief;
      const r = 1.42 + Math.max(settings.seaLevel * 0.45, elev);
      x = nx * r;
      y = ny * r;
      z = nz * r;
    } else if (mode === 'island') {
      const rXZ = Math.hypot(x, z);
      const normR = Math.min(1, rXZ / 1.9);
      if (y > 0) {
        // Terraced volcanic peak & rim on upper island cap
        const crater = Math.exp(-Math.pow(rXZ / 0.48, 2)) * 0.55;
        const ridge = Math.exp(-Math.pow((rXZ - 0.65) / 0.42, 2)) * 0.92 * settings.relief;
        const n = fbm3D(x * 1.3, 0.5, z * 1.3) * 0.34 * settings.relief;
        y = 0.14 + Math.max(0, (1 - normR * normR) * 0.38 + ridge - crater + n);
      } else {
        // Tapered rocky floating underside spike
        const spike = Math.pow(Math.max(0, 1 - normR), 1.45) * 1.55;
        const n = fbm3D(x * 1.6, y * 1.2, z * 1.6) * 0.25;
        y = -spike + n * (1 - normR * 0.5);
      }
    } else if (mode === 'relic') {
      const len = Math.max(0.0001, Math.hypot(x, y, z));
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;
      const crystal = (Math.abs(fbm3D(nx * 2.1, ny * 2.1, nz * 2.1)) * 0.62 + 0.12) * settings.relief;
      const r = 1.18 + crystal;
      x = nx * r;
      y = ny * r * 1.26;
      z = nz * r;
    } else {
      // Alpine peaks terrain
      const distEdge = Math.max(Math.abs(x) / 2.6, Math.abs(z) / 2.6);
      const ridge =
        Math.abs(fbm3D(x * 0.85, 0.2, z * 0.85)) * 1.65 * settings.relief +
        Math.exp(-Math.pow((x - 0.55) / 0.95, 2) - Math.pow((z + 0.35) / 0.95, 2)) * 0.72 * settings.relief;
      const valley = Math.exp(-Math.pow((x + z * 0.5) / 0.55, 2)) * 0.45;
      const h = Math.max(settings.seaLevel * 0.7, (ridge - valley) * Math.max(0.1, 1 - distEdge * 0.45) - 0.15);
      y = h - 0.25;
    }

    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }

  geo.computeVertexNormals();

  const colors = new Float32Array(vertCount * 3);
  const faceCenters = new Float32Array(faceCount * 3);
  const faceNormals = new Float32Array(faceCount * 3);
  const faceSeeds = new Float32Array(faceCount);

  for (let f = 0; f < faceCount; f += 1) {
    const i0 = f * 3;
    const i1 = i0 + 1;
    const i2 = i0 + 2;
    _vA.set(arr[i0 * 3], arr[i0 * 3 + 1], arr[i0 * 3 + 2]);
    _vB.set(arr[i1 * 3], arr[i1 * 3 + 1], arr[i1 * 3 + 2]);
    _vC.set(arr[i2 * 3], arr[i2 * 3 + 1], arr[i2 * 3 + 2]);

    const cx = (_vA.x + _vB.x + _vC.x) / 3;
    const cy = (_vA.y + _vB.y + _vC.y) / 3;
    const cz = (_vA.z + _vB.z + _vC.z) / 3;
    faceCenters[f * 3] = cx;
    faceCenters[f * 3 + 1] = cy;
    faceCenters[f * 3 + 2] = cz;

    _ab.subVectors(_vB, _vA);
    _ac.subVectors(_vC, _vA);
    _nrm.crossVectors(_ab, _ac).normalize();
    faceNormals[f * 3] = _nrm.x;
    faceNormals[f * 3 + 1] = _nrm.y;
    faceNormals[f * 3 + 2] = _nrm.z;

    const seed = Math.abs(Math.sin(f * 12.9898) * 43758.5453) % 1;
    faceSeeds[f] = seed;

    let hMetric = 0;
    if (mode === 'sphere') {
      hMetric = Math.hypot(cx, cy, cz) - (1.42 + settings.seaLevel * 0.45);
    } else if (mode === 'island') {
      hMetric = cy < 0 ? 0.22 : cy - 0.14 - settings.seaLevel * 0.2;
    } else if (mode === 'relic') {
      hMetric = Math.hypot(cx, cy * 0.8, cz) - 1.25;
    } else {
      hMetric = cy + 0.25 - settings.seaLevel * 0.7;
    }

    const [r, g, b] = getBiomeFacetColor(hMetric, settings.biome, seed);
    for (let k = 0; k < 3; k += 1) {
      const vi = (i0 + k) * 3;
      colors[vi] = r;
      colors[vi + 1] = g;
      colors[vi + 2] = b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const basePos = new Float32Array(arr);

  return {
    geo,
    data: { basePos, faceCenters, faceNormals, faceSeeds, faceCount },
  };
}

export const LowPoly3D: React.FC<LowPoly3DProps> = ({
  settings,
  paused,
  shatterTrigger,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<LowPolySettings>(settings);
  const pausedRef = useRef<boolean>(paused);
  const onTelemetryRef = useRef(onTelemetry);
  const wavesRef = useRef<SeismicShockwave[]>([]);
  const rebuildRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
    rebuildRef.current?.();
  }, [settings]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
  }, [onTelemetry]);

  useEffect(() => {
    if (shatterTrigger > 0) {
      wavesRef.current.push({
        ox: (Math.random() - 0.5) * 0.9,
        oy: 0.4,
        oz: 0.9,
        age: 0,
        strength: settingsRef.current.shatterForce * 1.25,
      });
    }
  }, [shatterTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.dataset.testid = 'lab-canvas';
    renderer.domElement.dataset.style = 'low-poly';
    renderer.domElement.className = 'block h-full w-full touch-none cursor-grab active:cursor-grabbing';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.32;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    let camYaw = 0.45;
    let camPitch = 0.36;
    let targetYaw = 0.45;
    let targetPitch = 0.36;
    const camDist = 6.9;

    // Warm Key + Cool Hemisphere Fill + Rim Light (balanced for vivid flat-shaded vertex colors)
    const hemi = new THREE.HemisphereLight(0x88ccff, 0x201510, 0.62);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe7c4, 1.52);
    keyLight.position.set(5, 7, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.78);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    let fracturable: FracturableMeshData | null = null;
    let orbitProps: THREE.Object3D[] = [];
    let activeDisposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
      geometries: [],
      materials: [],
    };

    const clearWorld = () => {
      while (worldGroup.children.length > 0) {
        worldGroup.remove(worldGroup.children[0]);
      }
      activeDisposables.geometries.forEach((g) => g.dispose());
      activeDisposables.materials.forEach((m) => m.dispose());
      activeDisposables = { geometries: [], materials: [] };
      orbitProps = [];
      fracturable = null;
    };

    const makePrimaryMaterial = (cfg: LowPolySettings) => {
      if (cfg.finish === 'hologram') {
        return new THREE.MeshStandardMaterial({
          vertexColors: true,
          flatShading: true,
          wireframe: true,
          emissive: new THREE.Color(0x19c4b0),
          emissiveIntensity: 0.45,
          roughness: 0.3,
          metalness: 0.4,
        });
      }
      if (cfg.finish === 'gem') {
        return new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          flatShading: true,
          roughness: 0.14,
          metalness: 0.18,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
        });
      }
      if (cfg.finish === 'obsidian') {
        return new THREE.MeshStandardMaterial({
          vertexColors: true,
          flatShading: true,
          roughness: 0.26,
          metalness: 0.84,
        });
      }
      return new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.78,
        metalness: 0.06,
      });
    };

    const rebuildWorld = () => {
      clearWorld();
      const cfg = settingsRef.current;
      const biomeMeta = LOW_POLY_BIOMES.find((b) => b.id === cfg.biome) ?? LOW_POLY_BIOMES[0];
      scene.background = new THREE.Color(biomeMeta.bgHex);
      scene.fog = new THREE.FogExp2(biomeMeta.bgHex, 0.065);

      const primaryMat = makePrimaryMaterial(cfg);
      activeDisposables.materials.push(primaryMat);

      let rawGeo: THREE.BufferGeometry;
      if (cfg.world === 'planet') {
        rawGeo = new THREE.IcosahedronGeometry(1.42, cfg.subdivision);
      } else if (cfg.world === 'island') {
        const segs = 12 + cfg.subdivision * 6;
        rawGeo = new THREE.CylinderGeometry(1.85, 0.12, 1.5, segs, 4);
      } else if (cfg.world === 'relic') {
        rawGeo = new THREE.OctahedronGeometry(1.2, Math.max(1, cfg.subdivision - 1));
      } else {
        const grid = 8 + cfg.subdivision * 5;
        rawGeo = new THREE.PlaneGeometry(5.2, 5.2, grid, grid);
        rawGeo.rotateX(-Math.PI / 2);
      }

      const mode = cfg.world === 'planet' ? 'sphere' : cfg.world;
      const { geo, data } = buildFracturableGeometry(rawGeo, cfg, mode);
      activeDisposables.geometries.push(geo);

      const heroMesh = new THREE.Mesh(geo, primaryMat);
      heroMesh.castShadow = !isSoftwareGl;
      heroMesh.receiveShadow = !isSoftwareGl;
      worldGroup.add(heroMesh);

      if (cfg.wireframeOverlay && cfg.finish !== 'hologram') {
        const wireMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          wireframe: true,
          transparent: true,
          opacity: 0.18,
        });
        const wireMesh = new THREE.Mesh(geo, wireMat);
        wireMesh.scale.setScalar(1.004);
        activeDisposables.materials.push(wireMat);
        heroMesh.add(wireMesh);
      }

      fracturable = { mesh: heroMesh, ...data };

      // Composite secondary props for multi-part 3D silhouette craft!
      if (cfg.world === 'planet') {
        // Faceted Ocean Shell
        const oceanGeo = new THREE.IcosahedronGeometry(1.42 + cfg.seaLevel * 0.45 + 0.018, Math.min(3, cfg.subdivision));
        const oceanColor =
          cfg.biome === 'volcanic' ? 0xf97316 : cfg.biome === 'crystal' ? 0x3b82f6 : 0x0ea5e9;
        const oceanMat = new THREE.MeshStandardMaterial({
          color: oceanColor,
          emissive: cfg.biome === 'volcanic' ? new THREE.Color(0xc2410c) : new THREE.Color(0x000000),
          emissiveIntensity: cfg.biome === 'volcanic' ? 0.65 : 0,
          flatShading: true,
          roughness: 0.22,
          metalness: 0.12,
          transparent: true,
          opacity: 0.78,
        });
        const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
        activeDisposables.geometries.push(oceanGeo);
        activeDisposables.materials.push(oceanMat);
        worldGroup.add(oceanMesh);

        // Orbiting faceted moon + cloud cluster
        const moonPivot = new THREE.Group();
        const moonGeo = new THREE.IcosahedronGeometry(0.32, 1);
        const moonMat = new THREE.MeshStandardMaterial({
          color: 0xd6d3d1,
          flatShading: true,
          roughness: 0.82,
        });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(2.55, 0.55, 0);
        moonPivot.add(moon);
        activeDisposables.geometries.push(moonGeo);
        activeDisposables.materials.push(moonMat);
        worldGroup.add(moonPivot);
        orbitProps.push(moonPivot);

        const cloudPivot = new THREE.Group();
        const cloudGeo = new THREE.DodecahedronGeometry(0.18, 0);
        const cloudMat = new THREE.MeshStandardMaterial({
          color: 0xf8fafc,
          flatShading: true,
          roughness: 0.9,
        });
        activeDisposables.geometries.push(cloudGeo);
        activeDisposables.materials.push(cloudMat);
        for (let c = 0; c < 6; c += 1) {
          const ang = (c / 6) * Math.PI * 2;
          const cl = new THREE.Mesh(cloudGeo, cloudMat);
          cl.position.set(Math.cos(ang) * 2.02, Math.sin(c * 2.1) * 0.65, Math.sin(ang) * 2.02);
          cl.scale.set(1.4, 0.65, 0.95);
          cloudPivot.add(cl);
        }
        worldGroup.add(cloudPivot);
        orbitProps.push(cloudPivot);
      } else if (cfg.world === 'island') {
        // Composite low-poly pine trees + glowing lava crater core + drifting clouds
        const trunkGeo = new THREE.CylinderGeometry(0.04, 0.06, 0.24, 5);
        const crownGeo = new THREE.ConeGeometry(0.22, 0.52, 6);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, flatShading: true, roughness: 0.9 });
        const crownMat = new THREE.MeshStandardMaterial({
          color: cfg.biome === 'glacial' ? 0xdbeafe : cfg.biome === 'volcanic' ? 0x451a03 : 0x15803d,
          flatShading: true,
          roughness: 0.72,
        });
        activeDisposables.geometries.push(trunkGeo, crownGeo);
        activeDisposables.materials.push(trunkMat, crownMat);

        const treeSpots: [number, number][] = [
          [-0.95, 0.55], [-0.72, -0.78], [0.88, -0.58], [0.95, 0.45], [-0.25, 1.05], [0.35, -1.02],
        ];
        for (const [tx, tz] of treeSpots) {
          const tree = new THREE.Group();
          const tr = new THREE.Mesh(trunkGeo, trunkMat);
          tr.position.y = 0.12;
          const cr1 = new THREE.Mesh(crownGeo, crownMat);
          cr1.position.y = 0.36;
          const cr2 = new THREE.Mesh(crownGeo, crownMat);
          cr2.position.y = 0.6;
          cr2.scale.setScalar(0.72);
          tree.add(tr, cr1, cr2);
          tree.position.set(tx, 0.42, tz);
          worldGroup.add(tree);
        }

        // Glowing Volcanic Crater Pool
        const lavaGeo = new THREE.CylinderGeometry(0.36, 0.28, 0.12, 7);
        const lavaMat = new THREE.MeshStandardMaterial({
          color: 0xff6a00,
          emissive: new THREE.Color(0xff4500),
          emissiveIntensity: 1.5,
          flatShading: true,
        });
        const lava = new THREE.Mesh(lavaGeo, lavaMat);
        lava.position.set(0, 0.42, 0);
        activeDisposables.geometries.push(lavaGeo);
        activeDisposables.materials.push(lavaMat);
        worldGroup.add(lava);

        // Orbiting Floating Monolith Stones
        const monoPivot = new THREE.Group();
        const monoGeo = new THREE.OctahedronGeometry(0.18, 0);
        const monoMat = new THREE.MeshStandardMaterial({ color: 0x64748b, flatShading: true, roughness: 0.4, metalness: 0.5 });
        activeDisposables.geometries.push(monoGeo);
        activeDisposables.materials.push(monoMat);
        for (let m = 0; m < 4; m += 1) {
          const ang = (m / 4) * Math.PI * 2;
          const shard = new THREE.Mesh(monoGeo, monoMat);
          shard.position.set(Math.cos(ang) * 2.35, 0.25 + (m % 2) * 0.4, Math.sin(ang) * 2.35);
          shard.scale.set(0.7, 1.9, 0.7);
          monoPivot.add(shard);
        }
        worldGroup.add(monoPivot);
        orbitProps.push(monoPivot);
      } else if (cfg.world === 'relic') {
        // Glowing Inner Core + Dual Gyroscopic Faceted Rings
        const coreGeo = new THREE.IcosahedronGeometry(0.58, 1);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: new THREE.Color(0xe69138),
          emissiveIntensity: 1.6,
          flatShading: true,
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        activeDisposables.geometries.push(coreGeo);
        activeDisposables.materials.push(coreMat);
        worldGroup.add(core);

        const ringGeo = new THREE.TorusGeometry(2.15, 0.06, 5, 18);
        const ringMat = new THREE.MeshStandardMaterial({
          color: 0xe69138,
          flatShading: true,
          roughness: 0.22,
          metalness: 0.88,
        });
        const r1 = new THREE.Mesh(ringGeo, ringMat);
        const r2 = new THREE.Mesh(ringGeo, ringMat);
        r2.rotation.x = Math.PI / 2;
        r2.scale.setScalar(0.86);
        activeDisposables.geometries.push(ringGeo);
        activeDisposables.materials.push(ringMat);
        worldGroup.add(r1, r2);
        orbitProps.push(r1, r2);
      } else {
        // Glacial Valley Water Plane under Alpine Peaks
        const lakeGeo = new THREE.PlaneGeometry(5.15, 5.15);
        lakeGeo.rotateX(-Math.PI / 2);
        const lakeMat = new THREE.MeshStandardMaterial({
          color: cfg.biome === 'volcanic' ? 0xea580c : 0x0ea5e9,
          roughness: 0.16,
          metalness: 0.35,
          transparent: true,
          opacity: 0.8,
        });
        const lake = new THREE.Mesh(lakeGeo, lakeMat);
        lake.position.y = cfg.seaLevel * 0.7 - 0.23;
        activeDisposables.geometries.push(lakeGeo);
        activeDisposables.materials.push(lakeMat);
        worldGroup.add(lake);
      }

      onTelemetryRef.current(`${data.faceCount} FACETS · ${cfg.world.toUpperCase()} · CLICK TO SHATTER`);
    };

    rebuildRef.current = rebuildWorld;
    rebuildWorld();

    // Pointer interaction: drag to orbit 3D, click to fire Seismic Fracture shockwave!
    let dragging = false;
    let movedDist = 0;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      targetYaw -= dx * 0.008;
      targetPitch = Math.max(-1.05, Math.min(1.2, targetPitch + dy * 0.006));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragging && movedDist < 8 && fracturable) {
        // Quick click -> Raycast exact hit point & launch Seismic Fracture wave!
        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObject(fracturable.mesh, false);
        const pt = hits.length > 0 ? hits[0].point : new THREE.Vector3(0, 0.3, 1.0);
        wavesRef.current.push({
          ox: pt.x,
          oy: pt.y,
          oz: pt.z,
          age: 0,
          strength: settingsRef.current.shatterForce,
        });
      }
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let lastW = width;
    let lastH = height;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const rw = Math.max(320, Math.floor(entry.contentRect.width));
      const rh = Math.max(260, Math.floor(entry.contentRect.height));
      if (rw === lastW && rh === lastH) return;
      lastW = rw;
      lastH = rh;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTs = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;

      const cfg = settingsRef.current;
      if (!pausedRef.current) {
        if (cfg.autoOrbit && !dragging) {
          targetYaw += dt * 0.24;
        }
        orbitProps.forEach((prop, idx) => {
          prop.rotation.y += dt * (idx === 0 ? 0.55 : -0.38);
          if (cfg.world === 'relic') {
            prop.rotation.x += dt * (idx === 0 ? 0.35 : 0.22);
          }
        });

        stepSeismicWaves(wavesRef.current, dt);

        // Apply live per-face Seismic Fracture explosion & magnetic reassembly!
        if (fracturable) {
          const { mesh, basePos, faceCenters, faceNormals, faceCount } = fracturable;
          const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          const waves = wavesRef.current;

          if (waves.length > 0) {
            for (let f = 0; f < faceCount; f += 1) {
              const cx = faceCenters[f * 3];
              const cy = faceCenters[f * 3 + 1];
              const cz = faceCenters[f * 3 + 2];
              const disp = evaluateSeismicDisplacement(cx, cy, cz, waves);
              const nx = faceNormals[f * 3];
              const ny = faceNormals[f * 3 + 1];
              const nz = faceNormals[f * 3 + 2];
              const shrink = 1 - disp * 0.14;
              for (let k = 0; k < 3; k += 1) {
                const vi = (f * 3 + k) * 3;
                const lx = basePos[vi] - cx;
                const ly = basePos[vi + 1] - cy;
                const lz = basePos[vi + 2] - cz;
                arr[vi] = cx + lx * shrink + nx * disp;
                arr[vi + 1] = cy + ly * shrink + ny * disp;
                arr[vi + 2] = cz + lz * shrink + nz * disp;
              }
            }
            posAttr.needsUpdate = true;
          } else {
            // Ensure snapped cleanly back to rest geometry
            arr.set(basePos);
            posAttr.needsUpdate = true;
          }
        }
      }

      const damp = 1 - Math.exp(-8 * dt);
      camYaw += (targetYaw - camYaw) * damp;
      camPitch += (targetPitch - camPitch) * damp;
      camera.position.set(
        Math.cos(camPitch) * Math.sin(camYaw) * camDist,
        Math.sin(camPitch) * camDist,
        Math.cos(camPitch) * Math.cos(camYaw) * camDist,
      );
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      clearWorld();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" />;
};
