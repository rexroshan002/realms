import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  evaluateOrbVertexDisplacement,
  getChromeEnv,
  getOrbMaxDeformation,
  getOrbPhaseLabel,
  stepChromeOrbPhysics,
  touchChromeOrb3D,
  type ChromeOrbSettings,
  type ChromeOrbState,
} from '../lab/modules/chromeOrbPhysics';

interface ChromeOrb3DProps {
  orbStateRef: React.MutableRefObject<ChromeOrbState>;
  settings: ChromeOrbSettings;
  paused: boolean;
  onTelemetry: (text: string) => void;
}

const BASE_RADIUS = 1.32;

// Module-scope reusable vectors (zero GC allocations inside render loop)
const _ndc = new THREE.Vector2();
const _localHit = new THREE.Vector3();
const _hitNormal = new THREE.Vector3();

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

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChamberFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090a0d';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
    for (const r of [90, 165, 230]) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ChromeOrb3D: React.FC<ChromeOrb3DProps> = ({
  orbStateRef,
  settings,
  paused,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<ChromeOrbSettings>(settings);
  const pausedRef = useRef<boolean>(paused);
  const onTelemetryRef = useRef(onTelemetry);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
  }, [onTelemetry]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    // 1. Studio PBR WebGLRenderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.dataset.testid = 'lab-canvas';
    renderer.domElement.dataset.style = 'chrome';
    renderer.domElement.className = 'block h-full w-full touch-none cursor-pointer';
    container.appendChild(renderer.domElement);

    // 2. Scene, Fog & Mandatory Studio RoomEnvironment for Mirror Chrome Reflections
    const scene = new THREE.Scene();
    const initEnv = getChromeEnv(settingsRef.current.envId);
    scene.background = new THREE.Color(initEnv.chamberBgHex);
    scene.fog = new THREE.FogExp2(initEnv.chamberBgHex, 0.085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3. Camera with smooth user-driven 3D orbit (no unsolicited spin)
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    let camYaw = 0.25;
    let camPitch = 0.16;
    let targetYaw = 0.25;
    let targetPitch = 0.16;
    const camDist = 5.1;

    // 4. Sculptural 3-Point Chamber Lighting Rig (no shock flash light)
    const hemiLight = new THREE.HemisphereLight('#c8e6ff', '#16110e', 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initEnv.keyLightHex, 2.65);
    keyLight.position.set(3.8, 4.6, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initEnv.rimLightHex, 14, 14, 1.6);
    rimLight.position.set(-3.1, 1.4, -2.4);
    scene.add(rimLight);

    // 5. Minimalist 3D Containment Chamber & Hero Dark-Chrome Orb (NO halo ring, NO shock arcs)
    const chamberGroup = new THREE.Group();
    scene.add(chamberGroup);

    const floorTex = createChamberFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.CircleGeometry(6.5, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.65,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.05;
    floorMesh.receiveShadow = !isSoftwareGl;
    chamberGroup.add(floorMesh);

    const outerRingGeo = new THREE.TorusGeometry(2.05, 0.045, 16, 72);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: '#20242c',
      metalness: 0.88,
      roughness: 0.28,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = -2.0;
    chamberGroup.add(outerRing);

    const innerCoilGeo = new THREE.TorusGeometry(1.38, 0.02, 12, 64);
    const innerCoilMat = new THREE.MeshStandardMaterial({
      color: '#11161e',
      emissive: new THREE.Color(initEnv.rimLightHex),
      emissiveIntensity: 0.72,
      metalness: 0.7,
      roughness: 0.25,
    });
    const innerCoil = new THREE.Mesh(innerCoilGeo, innerCoilMat);
    innerCoil.rotation.x = Math.PI / 2;
    innerCoil.position.y = -1.97;
    chamberGroup.add(innerCoil);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.02;
    chamberGroup.add(shadowPlane);

    // Hero 3D Viscoelastic Dark-Chrome Orb (indexed shared-vertex geodesic sphere for silky liquid-chrome normals)
    const orbDetail = isSoftwareGl ? 16 : 24;
    const rawGeo = new THREE.IcosahedronGeometry(BASE_RADIUS, orbDetail);
    rawGeo.deleteAttribute('uv');
    rawGeo.deleteAttribute('normal');
    const orbGeo = mergeVertices(rawGeo, 1e-4);
    rawGeo.dispose();
    orbGeo.computeVertexNormals();

    const posAttr = orbGeo.attributes.position as THREE.BufferAttribute;
    const vertCount = posAttr.count;
    const baseNormals = new Float32Array(vertCount * 3);
    for (let i = 0; i < vertCount; i += 1) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const len = Math.hypot(vx, vy, vz) || 1;
      baseNormals[i * 3] = vx / len;
      baseNormals[i * 3 + 1] = vy / len;
      baseNormals[i * 3 + 2] = vz / len;
    }

    const orbMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initEnv.baseHex),
      emissive: new THREE.Color(initEnv.emissiveHex),
      emissiveIntensity: 0.22,
      metalness: 0.99,
      roughness: 0.025,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      iridescence: initEnv.iridescence,
      iridescenceIOR: 1.48,
      envMapIntensity: 2.55,
    });

    const orbGroup = new THREE.Group();
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    orbMesh.castShadow = !isSoftwareGl;
    orbMesh.layers.enable(1); // Dedicated raycast layer
    orbGroup.add(orbMesh);
    chamberGroup.add(orbGroup);

    // 6. Raycaster & Strictly Touch-Only Interaction (reacts ONLY on press/drag on orb; drag outside orbits)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let draggingOrbit = false;
    let touchingOrb = false;
    let lastClientX = 0;
    let lastClientY = 0;

    const hitTestOrb = (clientX: number, clientY: number): THREE.Vector3 | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObject(orbMesh, false);
      if (hits.length === 0) return null;
      _localHit.copy(hits[0].point);
      orbMesh.worldToLocal(_localHit);
      return _hitNormal.copy(_localHit).normalize();
    };

    const onPointerDown = (e: PointerEvent) => {
      const hitNorm = hitTestOrb(e.clientX, e.clientY);
      if (hitNorm) {
        touchingOrb = true;
        touchChromeOrb3D(orbStateRef.current, hitNorm.x, hitNorm.y, hitNorm.z, 1.3);
        orbStateRef.current.touchCooldown = 0.09;
      } else {
        draggingOrbit = true;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (draggingOrbit) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        targetYaw -= dx * 0.008;
        targetPitch = Math.max(-0.42, Math.min(0.75, targetPitch + dy * 0.007));
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        return;
      }
      // Strictly react ONLY while pointer is actively pressing/touching the orb (never on passive hover!)
      if (touchingOrb && orbStateRef.current.touchCooldown <= 0) {
        const hitNorm = hitTestOrb(e.clientX, e.clientY);
        if (hitNorm) {
          touchChromeOrb3D(orbStateRef.current, hitNorm.x, hitNorm.y, hitNorm.z, 0.85);
          orbStateRef.current.touchCooldown = 0.12;
        }
      }
    };

    const onPointerUp = () => {
      draggingOrbit = false;
      touchingOrb = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const ro = new ResizeObserver(() => {
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // 7. Render Loop with Software-WebGL fenceSync Pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let hudTimer = 0.2;
    let appliedEnvId = '';
    let meshNeedsReset = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 75);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.045, Math.max(0.008, (now - lastTime) / 1000));
      lastTime = now;

      const curSettings = settingsRef.current;
      const state = orbStateRef.current;

      if (appliedEnvId !== curSettings.envId) {
        appliedEnvId = curSettings.envId;
        const env = getChromeEnv(curSettings.envId);
        scene.background = new THREE.Color(env.chamberBgHex);
        (scene.fog as THREE.FogExp2).color.set(env.chamberBgHex);
        orbMat.color.set(env.baseHex);
        orbMat.emissive.set(env.emissiveHex);
        orbMat.iridescence = env.iridescence;
        keyLight.color.set(env.keyLightHex);
        rimLight.color.set(env.rimLightHex);
        innerCoilMat.emissive.set(env.rimLightHex);
      }

      if (!pausedRef.current) {
        stepChromeOrbPhysics(state, dt, curSettings);
      }

      camYaw = THREE.MathUtils.damp(camYaw, targetYaw, 6, dt);
      camPitch = THREE.MathUtils.damp(camPitch, targetPitch, 6, dt);
      camera.position.set(
        Math.sin(camYaw) * Math.cos(camPitch) * camDist,
        Math.sin(camPitch) * camDist + 0.22,
        Math.cos(camYaw) * Math.cos(camPitch) * camDist,
      );
      camera.lookAt(0, -0.06, 0);

      // Gentle levitation float (controlled by slider)
      const bobY = Math.sin(state.time * 1.35) * 0.14 * curSettings.hoverFloat;
      orbGroup.position.y = bobY;
      shadowPlane.scale.setScalar(1 - bobY * 0.35);

      // Material shifts smoothly from glossy mirror solid to thick oily semi-liquid ONLY when touched
      orbMat.roughness = 0.025 + state.fluidity * 0.085;

      const isActiveFluid = state.fluidity >= 0.002 || state.impulses.length > 0;
      if (isActiveFluid || meshNeedsReset) {
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < vertCount; i += 1) {
          const i3 = i * 3;
          const nx = baseNormals[i3];
          const ny = baseNormals[i3 + 1];
          const nz = baseNormals[i3 + 2];
          const disp = isActiveFluid
            ? evaluateOrbVertexDisplacement(nx, ny, nz, state, curSettings)
            : 0;
          const r = BASE_RADIUS + disp;
          arr[i3] = nx * r;
          arr[i3 + 1] = ny * r;
          arr[i3 + 2] = nz * r;
        }
        posAttr.needsUpdate = true;
        orbGeo.computeVertexNormals();
        meshNeedsReset = isActiveFluid;
      }

      renderer.render(scene, camera);

      hudTimer += dt;
      if (hudTimer >= 0.18) {
        hudTimer = 0;
        const phase = getOrbPhaseLabel(state);
        const defPct = Math.min(100, Math.round((getOrbMaxDeformation(state, curSettings) / 0.32) * 100));
        onTelemetryRef.current(`${phase} · DEFORM ${defPct}%`);
      }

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
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      orbGeo.dispose();
      orbMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerCoilGeo.dispose();
      innerCoilMat.dispose();
      shadowPlane.geometry.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [orbStateRef]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full"
      aria-label="Interactive 3D Three.js viscoelastic dark-chrome orb"
    />
  );
};
