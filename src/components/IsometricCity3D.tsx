import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  applyCityBuildTool,
  CITY_GRID_SIZE,
  CITY_THEMES,
  computeCityMetrics,
  computeDaylightFactor,
  generateCityGrid,
  type CityCell,
  type IsometricCitySettings,
} from '../lab/modules/isometricCityLab';

interface IsometricCity3DProps {
  settings: IsometricCitySettings;
  paused: boolean;
  onTelemetry: (text: string) => void;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _tmpColorA = new THREE.Color();
const _tmpColorB = new THREE.Color();

interface TrafficCar {
  mesh: THREE.Group;
  axis: 'x' | 'z';
  laneCoord: number;
  pos: number;
  speed: number;
  dir: 1 | -1;
}

export const IsometricCity3D: React.FC<IsometricCity3DProps> = ({
  settings,
  paused,
  onTelemetry,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef(settings);
  const pausedRef = useRef(paused);
  const onTelemetryRef = useRef(onTelemetry);
  const gridRef = useRef<CityCell[]>(generateCityGrid(settings.seed));
  const rebuildCityRef = useRef<(() => void) | null>(null);
  const lastSeedRef = useRef<number>(settings.seed);

  settingsRef.current = settings;
  pausedRef.current = paused;
  onTelemetryRef.current = onTelemetry;

  useEffect(() => {
    if (lastSeedRef.current !== settings.seed) {
      lastSeedRef.current = settings.seed;
      gridRef.current = generateCityGrid(settings.seed);
    }
    rebuildCityRef.current?.();
  }, [settings.theme, settings.skylineScale, settings.seed, settings.trafficDensity]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmrem.dispose();

    // True Isometric Orthographic Camera
    const baseFrustum = 11.2;
    const aspect = width / height;
    const camera = new THREE.OrthographicCamera(
      (-baseFrustum * aspect) / 2,
      (baseFrustum * aspect) / 2,
      baseFrustum / 2,
      -baseFrustum / 2,
      0.1,
      90,
    );

    // 3-point atmospheric daylight / moonlight rig
    const hemi = new THREE.HemisphereLight(0x88bbee, 0x1b1512, 0.72);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xffe0b2, 1.65);
    sunLight.position.set(14, 22, 12);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -10;
    sunLight.shadow.camera.right = 10;
    sunLight.shadow.camera.top = 10;
    sunLight.shadow.camera.bottom = -10;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x19c4b0, 0.65);
    rimLight.position.set(-14, 9, -10);
    scene.add(rimLight);

    const cityGroup = new THREE.Group();
    scene.add(cityGroup);

    let plotTargets: THREE.Mesh[] = [];
    let windowMats: THREE.MeshStandardMaterial[] = [];
    let cars: TrafficCar[] = [];
    let disposables: { geos: THREE.BufferGeometry[]; mats: THREE.Material[] } = {
      geos: [],
      mats: [],
    };

    const clearCity = () => {
      while (cityGroup.children.length > 0) {
        cityGroup.remove(cityGroup.children[0]);
      }
      disposables.geos.forEach((g) => g.dispose());
      disposables.mats.forEach((m) => m.dispose());
      disposables = { geos: [], mats: [] };
      plotTargets = [];
      windowMats = [];
      cars = [];
    };

    const rebuildCity = () => {
      clearCity();
      const cfg = settingsRef.current;
      const palette = CITY_THEMES.find((t) => t.id === cfg.theme) ?? CITY_THEMES[0];
      const cellSpacing = 1.12;
      const halfSpan = ((CITY_GRID_SIZE - 1) * cellSpacing) / 2;

      // Grounded Architectural City Plinth (multi-tiered foundation slab)
      const plinthGeo = new THREE.BoxGeometry(CITY_GRID_SIZE * cellSpacing + 0.9, 0.55, CITY_GRID_SIZE * cellSpacing + 0.9);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: palette.slabColor,
        roughness: 0.85,
        metalness: 0.12,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = -0.28;
      plinth.receiveShadow = !isSoftwareGl;
      cityGroup.add(plinth);
      disposables.geos.push(plinthGeo);
      disposables.mats.push(plinthMat);

      // Shared geometries & materials for crisp batching
      const plotGeo = new THREE.BoxGeometry(cellSpacing * 0.96, 0.06, cellSpacing * 0.96);
      const roadMat = new THREE.MeshStandardMaterial({ color: palette.roadColor, roughness: 0.92, metalness: 0.05 });
      const plazaMat = new THREE.MeshStandardMaterial({ color: palette.slabColor, roughness: 0.82, metalness: 0.1 });
      const grassMat = new THREE.MeshStandardMaterial({ color: palette.foliage, roughness: 0.88, metalness: 0.02 });
      const waterMat = new THREE.MeshStandardMaterial({
        color: palette.water,
        roughness: 0.14,
        metalness: 0.65,
      });
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.92 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.35, metalness: 0.72 });

      const winWarmMat = new THREE.MeshStandardMaterial({
        color: palette.windowWarm,
        emissive: new THREE.Color(palette.windowWarm),
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.4,
      });
      const winCoolMat = new THREE.MeshStandardMaterial({
        color: palette.windowCool,
        emissive: new THREE.Color(palette.windowCool),
        emissiveIntensity: 1.35,
        roughness: 0.2,
        metalness: 0.4,
      });
      windowMats.push(winWarmMat, winCoolMat);

      const buildingMats = palette.buildingColors.map(
        (hex, idx) =>
          new THREE.MeshStandardMaterial({
            color: hex,
            roughness: idx % 2 === 0 ? 0.68 : 0.44,
            metalness: idx % 2 === 0 ? 0.18 : 0.42,
          }),
      );

      disposables.geos.push(plotGeo);
      disposables.mats.push(roadMat, plazaMat, grassMat, waterMat, trunkMat, trimMat, winWarmMat, winCoolMat, ...buildingMats);

      const boxUnit = new THREE.BoxGeometry(1, 1, 1);
      const cylUnit = new THREE.CylinderGeometry(0.18, 0.26, 1, 6);
      const coneUnit = new THREE.ConeGeometry(0.28, 0.72, 6);
      disposables.geos.push(boxUnit, cylUnit, coneUnit);

      const grid = gridRef.current;

      for (let i = 0; i < grid.length; i += 1) {
        const cell = grid[i];
        const wx = cell.gx * cellSpacing - halfSpan;
        const wz = cell.gz * cellSpacing - halfSpan;

        // Interactive plot tile (clickable target!)
        const tileMat =
          cell.kind === 'road'
            ? roadMat
            : cell.kind === 'park'
              ? grassMat
              : cell.kind === 'canal'
                ? waterMat
                : plazaMat;
        const tile = new THREE.Mesh(plotGeo, tileMat);
        tile.position.set(wx, cell.kind === 'canal' ? -0.01 : 0.02, wz);
        tile.receiveShadow = !isSoftwareGl;
        tile.userData = { gx: cell.gx, gz: cell.gz };
        cityGroup.add(tile);
        plotTargets.push(tile);

        if (cell.kind === 'road') {
          // Subtle dashed lane divider
          const dash = new THREE.Mesh(boxUnit, winWarmMat);
          const isHoriz = cell.gz === 2 || cell.gz === CITY_GRID_SIZE - 3;
          dash.scale.set(isHoriz ? 0.42 : 0.05, 0.012, isHoriz ? 0.05 : 0.42);
          dash.position.set(wx, 0.055, wz);
          cityGroup.add(dash);
          continue;
        }

        if (cell.kind === 'park') {
          // Multi-part low-poly tree cluster + park bench
          for (let t = 0; t < 3; t += 1) {
            const ang = (t / 3) * Math.PI * 2 + cell.accentSeed * 6;
            const ox = Math.cos(ang) * 0.24;
            const oz = Math.sin(ang) * 0.24;
            const trunk = new THREE.Mesh(cylUnit, trunkMat);
            trunk.scale.set(0.18, 0.28, 0.18);
            trunk.position.set(wx + ox, 0.18, wz + oz);
            const canopy = new THREE.Mesh(coneUnit, grassMat);
            const s = 0.72 + ((t + cell.variant) % 3) * 0.16;
            canopy.scale.set(s, s * 1.15, s);
            canopy.position.set(wx + ox, 0.56, wz + oz);
            canopy.castShadow = !isSoftwareGl;
            cityGroup.add(trunk, canopy);
          }
          continue;
        }

        if (cell.kind === 'tower' || cell.kind === 'spire') {
          const bMat = buildingMats[(cell.gx * 3 + cell.gz + cell.variant) % buildingMats.length];
          const winMat = cell.accentSeed > 0.48 ? winWarmMat : winCoolMat;
          const totalH = (0.65 + cell.level * 0.58) * cfg.skylineScale;

          const building = new THREE.Group();
          building.position.set(wx, 0.05, wz);

          // Part 1: Podium base (grounded silhouette)
          const podiumH = Math.min(0.45, totalH * 0.28);
          const podium = new THREE.Mesh(boxUnit, bMat);
          podium.scale.set(0.86, podiumH, 0.86);
          podium.position.y = podiumH * 0.5;
          podium.castShadow = !isSoftwareGl;
          podium.receiveShadow = !isSoftwareGl;
          building.add(podium);

          // Part 2: Primary stepped tower shaft
          const shaftW = cell.kind === 'spire' ? 0.62 : 0.72;
          const shaftH = totalH - podiumH;
          const shaft = new THREE.Mesh(boxUnit, bMat);
          shaft.scale.set(shaftW, shaftH, shaftW);
          shaft.position.y = podiumH + shaftH * 0.5;
          shaft.castShadow = !isSoftwareGl;
          shaft.receiveShadow = !isSoftwareGl;
          building.add(shaft);

          // Part 3: Recessed glowing horizontal window bands (real 3D wrap bands!)
          const bands = Math.max(2, Math.min(7, cell.level + 1));
          for (let b = 0; b < bands; b += 1) {
            const wy = podiumH + ((b + 0.55) / (bands + 0.35)) * shaftH;
            const band = new THREE.Mesh(boxUnit, winMat);
            band.scale.set(shaftW + 0.025, 0.075, shaftW + 0.025);
            band.position.y = wy;
            building.add(band);
          }

          // Part 4: Architectural crown setback + spire / mechanical penthouse
          const crownH = 0.22 + (cell.kind === 'spire' ? 0.42 : 0.14);
          const crownW = shaftW * 0.64;
          const crown = new THREE.Mesh(boxUnit, trimMat);
          crown.scale.set(crownW, crownH, crownW);
          crown.position.y = totalH + crownH * 0.5;
          building.add(crown);

          if (cell.kind === 'spire' || cell.variant === 0) {
            // Luminous sky-antenna spire
            const mast = new THREE.Mesh(cylUnit, trimMat);
            const mastH = cell.kind === 'spire' ? 0.95 : 0.42;
            mast.scale.set(0.12, mastH, 0.12);
            mast.position.y = totalH + crownH + mastH * 0.5;
            building.add(mast);

            const beacon = new THREE.Mesh(boxUnit, winMat);
            beacon.scale.set(0.08, 0.08, 0.08);
            beacon.position.y = totalH + crownH + mastH + 0.04;
            building.add(beacon);
          } else if (cell.variant === 1) {
            // Glowing rooftop crown halo strip
            const halo = new THREE.Mesh(boxUnit, winMat);
            halo.scale.set(crownW + 0.04, 0.05, crownW + 0.04);
            halo.position.y = totalH + crownH * 0.8;
            building.add(halo);
          }

          cityGroup.add(building);
        }
      }

      // Autonomous Illuminated Boulevard Traffic Cars!
      const roadLanes = [2 * cellSpacing - halfSpan, (CITY_GRID_SIZE - 3) * cellSpacing - halfSpan];
      const carCount = Math.round(12 * cfg.trafficDensity);
      const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.32, metalness: 0.55 });
      const headMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xfff1c9),
        emissiveIntensity: 1.8,
      });
      const tailMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: new THREE.Color(0xf43f5e),
        emissiveIntensity: 1.8,
      });
      disposables.mats.push(carBodyMat, headMat, tailMat);

      const extent = halfSpan + cellSpacing * 0.45;
      for (let c = 0; c < carCount; c += 1) {
        const axis: 'x' | 'z' = c % 2 === 0 ? 'x' : 'z';
        const dir: 1 | -1 = c % 4 < 2 ? 1 : -1;
        const laneBase = roadLanes[Math.floor(c / 4) % roadLanes.length];
        const laneCoord = laneBase + dir * 0.18;

        const carGrp = new THREE.Group();
        const chassis = new THREE.Mesh(boxUnit, carBodyMat);
        chassis.scale.set(axis === 'x' ? 0.28 : 0.14, 0.09, axis === 'x' ? 0.14 : 0.28);
        chassis.position.y = 0.11;
        const hl = new THREE.Mesh(boxUnit, headMat);
        hl.scale.set(axis === 'x' ? 0.03 : 0.11, 0.04, axis === 'x' ? 0.11 : 0.03);
        hl.position.set(axis === 'x' ? dir * 0.14 : 0, 0.11, axis === 'z' ? dir * 0.14 : 0);
        const tl = new THREE.Mesh(boxUnit, tailMat);
        tl.scale.set(axis === 'x' ? 0.03 : 0.11, 0.04, axis === 'x' ? 0.11 : 0.03);
        tl.position.set(axis === 'x' ? -dir * 0.14 : 0, 0.11, axis === 'z' ? -dir * 0.14 : 0);
        carGrp.add(chassis, hl, tl);
        cityGroup.add(carGrp);

        cars.push({
          mesh: carGrp,
          axis,
          laneCoord,
          pos: -extent + ((c * 1.73) % (extent * 2)),
          speed: 1.2 + (c % 5) * 0.32,
          dir,
        });
      }

      const metrics = computeCityMetrics(grid);
      onTelemetryRef.current(
        `TOWERS ${metrics.towers} · PARKS ${metrics.parks} · POP ${metrics.population.toLocaleString()}`,
      );
    };

    rebuildCityRef.current = rebuildCity;
    rebuildCity();

    // Pointer interaction: Click plot to build/upgrade, drag to smoothly orbit azimuth!
    let dragging = false;
    let moved = false;
    let downX = 0;
    let downY = 0;
    let prevX = 0;
    let azimuth = Math.PI * 0.25;
    let targetAzimuth = Math.PI * 0.25;
    let lastQuarter = settingsRef.current.cameraQuarter;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      moved = false;
      downX = e.clientX;
      downY = e.clientY;
      prevX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) moved = true;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      targetAzimuth -= dx * 0.008;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragging && !moved) {
        const rect = renderer.domElement.getBoundingClientRect();
        _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        _raycaster.setFromCamera(_ndc, camera);
        const hits = _raycaster.intersectObjects(plotTargets, false);
        if (hits.length > 0) {
          const { gx, gz } = hits[0].object.userData as { gx: number; gz: number };
          gridRef.current = applyCityBuildTool(gridRef.current, gx, gz, settingsRef.current.buildTool);
          rebuildCity();
        }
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
    const updateOrthoProjection = (rw: number, rh: number, zoom: number) => {
      const a = rw / Math.max(1, rh);
      const fr = baseFrustum / Math.max(0.5, zoom);
      camera.left = (-fr * a) / 2;
      camera.right = (fr * a) / 2;
      camera.top = fr / 2;
      camera.bottom = -fr / 2;
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const rw = Math.max(320, Math.floor(entry.contentRect.width));
      const rh = Math.max(260, Math.floor(entry.contentRect.height));
      if (rw === lastW && rh === lastH) return;
      lastW = rw;
      lastH = rh;
      updateOrthoProjection(rw, rh, settingsRef.current.zoom);
      renderer.setSize(rw, rh);
      renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTs = performance.now();
    let lastZoom = settingsRef.current.zoom;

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
      const palette = CITY_THEMES.find((t) => t.id === cfg.theme) ?? CITY_THEMES[0];

      // Respond to 90° quarter-turn button clicks
      if (cfg.cameraQuarter !== lastQuarter) {
        lastQuarter = cfg.cameraQuarter;
        targetAzimuth = Math.PI * 0.25 + cfg.cameraQuarter * (Math.PI * 0.5);
      }

      if (Math.abs(cfg.zoom - lastZoom) > 0.005) {
        lastZoom = cfg.zoom;
        updateOrthoProjection(lastW, lastH, cfg.zoom);
      }

      // Dynamic Time-of-Day atmosphere & window emissive glow
      const dayFactor = computeDaylightFactor(cfg.timeOfDay);
      const nightGlow = Math.max(0.18, 1.85 - dayFactor * 1.55);
      _tmpColorA.setHex(palette.bgNight);
      _tmpColorB.setHex(palette.bgDay);
      _tmpColorA.lerp(_tmpColorB, dayFactor);
      scene.background = _tmpColorA.clone();
      scene.fog = new THREE.FogExp2(_tmpColorA.getHex(), 0.016);

      const sunAngle = ((cfg.timeOfDay - 6) / 12) * Math.PI;
      sunLight.position.set(Math.cos(sunAngle) * 18, Math.max(6, Math.sin(sunAngle) * 22 + 8), 11);
      sunLight.intensity = 0.65 + dayFactor * 1.45;
      hemi.intensity = 0.42 + dayFactor * 0.55;
      for (let w = 0; w < windowMats.length; w += 1) {
        windowMats[w].emissiveIntensity = nightGlow;
      }

      if (!pausedRef.current) {
        if (cfg.autoOrbit && !dragging) {
          targetAzimuth += dt * 0.16;
        }
        // Advance boulevard traffic vehicles smoothly
        const halfExtent = ((CITY_GRID_SIZE - 1) * 1.12) * 0.5 + 0.5;
        for (let i = 0; i < cars.length; i += 1) {
          const car = cars[i];
          car.pos += car.dir * car.speed * dt;
          if (car.pos > halfExtent) car.pos = -halfExtent;
          else if (car.pos < -halfExtent) car.pos = halfExtent;
          if (car.axis === 'x') car.mesh.position.set(car.pos, 0, car.laneCoord);
          else car.mesh.position.set(car.laneCoord, 0, car.pos);
        }
      }

      const damp = 1 - Math.exp(-8 * dt);
      azimuth += (targetAzimuth - azimuth) * damp;
      const dist = 22;
      const elev = 0.62; // Classic 35.26° isometric elevation
      camera.position.set(
        Math.cos(elev) * Math.sin(azimuth) * dist,
        Math.sin(elev) * dist,
        Math.cos(elev) * Math.cos(azimuth) * dist,
      );
      camera.lookAt(0, 0.85, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      clearCity();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} data-testid="isometric-city-3d" className="h-full w-full cursor-pointer" />;
};
