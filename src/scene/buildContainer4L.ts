import * as THREE from 'three';
import {
  CONTAINER_FINISHES,
  MaterialConfig,
  PILOTI_MATERIALS,
  ROOF_SOFFITS,
} from '../types/architecture';
import { ProceduralTextureSet } from './textures';

/**
 * Deterministic hillside terrain height function (in meters).
 * High on the upper-left (-X) slope and descending down toward the right valley (+X).
 */
export function groundHeightAt(x: number, z: number): number {
  const baseSlope = -0.31 * x + 0.02 * z - 0.25;
  const undulation =
    0.24 * Math.sin(x * 0.24 + 0.5) * Math.cos(z * 0.28) +
    0.11 * Math.sin(x * 0.55 - z * 0.45);
  return baseSlope + undulation;
}

export interface Container4LSceneHandle {
  root: THREE.Group;
  layers: {
    terrainAndPilotis: THREE.Group;
    lowerContainer: THREE.Group; // Coupled Kitchen & Dining container (#4)
    deckAndStairs: THREE.Group;
    upperContainers: THREE.Group; // Containers #1, #2, #3
    ventilatedRoof: THREE.Group;
  };
  materials: {
    containerSteel: THREE.MeshStandardMaterial;
    anodizedFrame: THREE.MeshStandardMaterial;
    galvanizedSteel: THREE.MeshStandardMaterial;
    glass: THREE.MeshPhysicalMaterial;
    roofSoffit: THREE.MeshStandardMaterial;
    roofTop: THREE.MeshStandardMaterial;
    piloti: THREE.MeshStandardMaterial;
    interiorGlowMats: THREE.MeshStandardMaterial[];
  };
  interiorLights: THREE.PointLight[];
  updateMaterials: (config: MaterialConfig) => void;
  updateInteriorGlow: (glow: number) => void;
  setExplode: (amount: number) => void;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildContainer4L(
  textures: ProceduralTextureSet,
  initialMaterials: MaterialConfig,
  isSoftwareGl: boolean
): Container4LSceneHandle {
  const root = new THREE.Group();
  root.name = 'Container4L_Residence';

  const disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
    geometries: [],
    materials: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };

  // --- Shared Architectural PBR Materials ---
  const initFinish = CONTAINER_FINISHES[initialMaterials.containerFinish];
  const containerSteel = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initFinish.hex),
      map: textures.corrugatedAlbedo,
      bumpMap: textures.corrugatedBump,
      bumpScale: 0.045,
      roughnessMap: textures.corrugatedRoughness,
      roughness: initFinish.roughness,
      metalness: initFinish.metalness,
    })
  );

  const anodizedFrame = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d2022,
      roughness: 0.34,
      metalness: 0.78,
    })
  );

  const galvanizedSteel = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8d9499,
      roughness: 0.36,
      metalness: 0.82,
    })
  );

  const glass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe7ec,
      metalness: 0.05,
      roughness: 0.06,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.28,
      reflectivity: 0.9,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const initSoffit = ROOF_SOFFITS[initialMaterials.roofSoffit];
  const roofSoffit = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initSoffit.hex),
      map:
        initialMaterials.roofSoffit === 'timber'
          ? textures.timberSoffitAlbedo
          : textures.corrugatedAlbedo,
      roughness: initSoffit.roughness,
      metalness: initSoffit.metalness,
    })
  );

  const roofTop = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f4448,
      bumpMap: textures.corrugatedBump,
      bumpScale: 0.03,
      roughness: 0.45,
      metalness: 0.65,
    })
  );

  const initPiloti = PILOTI_MATERIALS[initialMaterials.pilotiMaterial];
  const piloti = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(initPiloti.hex),
      map: textures.concreteAlbedo,
      bumpMap: textures.concreteBump,
      bumpScale: 0.02,
      roughness: initPiloti.roughness,
      metalness: initPiloti.metalness,
    })
  );

  const concreteFootingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8e8a80,
      map: textures.concreteAlbedo,
      bumpMap: textures.concreteBump,
      bumpScale: 0.025,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const hardwoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.hardwoodAlbedo,
      bumpMap: textures.hardwoodBump,
      bumpScale: 0.02,
      roughness: 0.72,
      metalness: 0.04,
    })
  );

  const oakFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.interiorOakAlbedo,
      roughness: 0.62,
      metalness: 0.02,
    })
  );

  const drywallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xebe4d6,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const kitchenCabinetMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d3032,
      roughness: 0.55,
      metalness: 0.15,
    })
  );

  const counterStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6e2da,
      roughness: 0.28,
      metalness: 0.05,
    })
  );

  const warmLampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: new THREE.Color(0xffb866),
      emissiveIntensity: 1.6,
      roughness: 0.3,
    })
  );

  const solarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.solarPanelAlbedo,
      roughness: 0.18,
      metalness: 0.55,
    })
  );

  const fabricLinenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdfd8cb,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const cableWireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbac0c5,
      roughness: 0.3,
      metalness: 0.85,
    })
  );

  // Layer Groups
  const terrainAndPilotis = new THREE.Group();
  const lowerContainer = new THREE.Group(); // Coupled Kitchen Container (#4)
  const deckAndStairs = new THREE.Group();
  const upperContainers = new THREE.Group(); // Containers #1, #2, #3
  const ventilatedRoof = new THREE.Group();

  root.add(
    terrainAndPilotis,
    lowerContainer,
    deckAndStairs,
    upperContainers,
    ventilatedRoof
  );

  // =========================================================================
  // 1. TERRAIN, GRAVEL PATH, PILOTIS & HILLSIDE FOLIAGE
  // =========================================================================
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(58, 58, 96, 96));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(vx, vz));
  }
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8f8a74,
      map: textures.terrainAlbedo,
      bumpMap: textures.terrainBump,
      bumpScale: 0.14,
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainAndPilotis.add(terrainMesh);

  // Distant mountain valley ridge ring
  const ridgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c5856,
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  const ridgeCount = 14;
  for (let i = 0; i < ridgeCount; i++) {
    const angle = (i / ridgeCount) * Math.PI * 2;
    const dist = 44 + (i % 3) * 8;
    const rx = Math.cos(angle) * dist;
    const rz = Math.sin(angle) * dist;
    const h = 11 + ((i * 7) % 9);
    const w = 22 + ((i * 5) % 10);
    const ridgeGeo = trackGeo(new THREE.ConeGeometry(w, h, 5));
    const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
    ridge.position.set(rx, groundHeightAt(rx * 0.4, rz * 0.4) - 4.5 + h * 0.35, rz);
    ridge.rotation.y = angle * 0.7;
    ridge.scale.set(1.3, 0.7, 0.8);
    terrainAndPilotis.add(ridge);
  }

  // Gravel walkway winding up to bottom of stairs
  const pathPoints = [
    new THREE.Vector3(6.2, 0, 14.0),
    new THREE.Vector3(3.4, 0, 11.8),
    new THREE.Vector3(0.6, 0, 10.6),
    new THREE.Vector3(-1.6, 0, 10.2),
  ];
  pathPoints.forEach((p) => {
    p.y = groundHeightAt(p.x, p.z) + 0.04;
  });
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
  const pathSteps = 28;
  const gravelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.gravelAlbedo,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  for (let i = 0; i < pathSteps; i++) {
    const t = i / (pathSteps - 1);
    const pt = pathCurve.getPoint(t);
    const tan = pathCurve.getTangent(t);
    const segGeo = trackGeo(new THREE.BoxGeometry(1.45, 0.08, 0.52));
    const seg = new THREE.Mesh(segGeo, gravelMat);
    seg.position.set(pt.x, groundHeightAt(pt.x, pt.z) + 0.02, pt.z);
    seg.rotation.y = Math.atan2(tan.x, tan.z);
    seg.rotation.x = -0.18;
    seg.receiveShadow = true;
    terrainAndPilotis.add(seg);
  }

  // =========================================================================
  // ARCHITECTURAL PLAN DIMENSIONS (1 unit = 1 meter)
  // Pure 4 × 40ft High Cube L-shaped layout:
  //   Left Wing (2 parallel 40ft HC containers along Z):
  //     x = -8.88 to -4.00 (4.88m wide), z = -6.40 to +5.79 (12.19m long)
  //   Right Wing (2 coupled 40ft HC containers along X — Sala + Cozinha):
  //     Container #3 (Sala de Estar): x = -4.00 to +8.19, z = -3.96 to -1.52
  //     Container #4 (Cozinha/Jantar coupled side-by-side): x = -4.00 to +8.19, z = -6.40 to -3.96
  //     Combined Right Wing width = 4.88m (z = -6.40 to -1.52) × 12.19m long!
  // =========================================================================
  const Y_UPPER_FLOOR = 1.95;
  const CONTAINER_H = 2.9; // 9'6" High Cube
  const CONTAINER_W = 2.44; // 8'0"
  const CONTAINER_L = 12.19; // 40'0"

  const addPiloti = (
    x: number,
    z: number,
    topY: number,
    width: number,
    isSteelColumn = false
  ) => {
    const gY = groundHeightAt(x, z);
    const embedDepth = 0.7;
    const colBottom = gY - embedDepth;
    const height = Math.max(0.5, topY - colBottom);

    if (isSteelColumn) {
      const padH = 0.85;
      const padGeo = trackGeo(new THREE.BoxGeometry(0.42, padH, 0.42));
      const pad = new THREE.Mesh(padGeo, concreteFootingMat);
      pad.position.set(x, gY + padH * 0.5 - 0.35, z);
      pad.castShadow = true;
      pad.receiveShadow = true;
      terrainAndPilotis.add(pad);

      const steelTop = topY;
      const steelBottom = gY + 0.1;
      const steelH = Math.max(0.3, steelTop - steelBottom);
      const colGeo = trackGeo(
        new THREE.CylinderGeometry(width * 0.48, width * 0.48, steelH, 14)
      );
      const col = new THREE.Mesh(colGeo, galvanizedSteel);
      col.position.set(x, steelBottom + steelH * 0.5, z);
      col.castShadow = true;
      col.receiveShadow = true;
      terrainAndPilotis.add(col);
    } else {
      const pierGeo = trackGeo(new THREE.BoxGeometry(width, height, width));
      const pier = new THREE.Mesh(pierGeo, piloti);
      pier.position.set(x, colBottom + height * 0.5, z);
      pier.castShadow = true;
      pier.receiveShadow = true;
      terrainAndPilotis.add(pier);
    }
  };

  // Left Wing concrete piers
  addPiloti(-8.6, 5.55, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(-4.2, 5.55, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(-8.6, 0.5, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(-8.6, -6.15, Y_UPPER_FLOOR, 0.46, false);

  // Deck galvanized steel support columns (grid supporting 12.19m × 7.34m deck)
  // Front perimeter line (z = 5.72)
  addPiloti(-0.5, 5.72, Y_UPPER_FLOOR - 0.08, 0.22, true);
  addPiloti(2.5, 5.72, Y_UPPER_FLOOR - 0.08, 0.22, true);
  addPiloti(5.5, 5.72, Y_UPPER_FLOOR - 0.08, 0.22, true);
  addPiloti(8.12, 5.72, Y_UPPER_FLOOR - 0.08, 0.22, true);
  // Mid grid line (z = 2.12)
  addPiloti(-0.5, 2.12, Y_UPPER_FLOOR - 0.08, 0.22, true);
  addPiloti(3.8, 2.12, Y_UPPER_FLOOR - 0.08, 0.22, true);
  addPiloti(8.12, 2.12, Y_UPPER_FLOOR - 0.08, 0.22, true);

  // Right Wing (Sala + Cozinha coupled) concrete pilotis descending into the steep right slope
  // Front beam line (z = -1.75)
  addPiloti(0.0, -1.75, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(4.0, -1.75, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(7.95, -1.75, Y_UPPER_FLOOR, 0.46, false);
  // Center coupling seam line (z = -3.96)
  addPiloti(4.0, -3.96, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(7.95, -3.96, Y_UPPER_FLOOR, 0.46, false);
  // Rear beam line (z = -6.18) under coupled Kitchen container
  addPiloti(0.0, -6.18, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(4.0, -6.18, Y_UPPER_FLOOR, 0.46, false);
  addPiloti(7.95, -6.18, Y_UPPER_FLOOR, 0.46, false);

  // Instanced Hillside Boulders
  const rand = seededRandom(8842);
  const rockGeo = trackGeo(new THREE.DodecahedronGeometry(0.45, 1));
  const rockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x777368,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const rockCount = 46;
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const rockColor = new THREE.Color();

  for (let i = 0; i < rockCount; i++) {
    let rx = -15 + rand() * 32;
    let rz = -12 + rand() * 27;
    if (rx > -9.2 && rx < 8.6 && rz > -6.8 && rz < 6.0) {
      rz += 10.5;
    }
    if (Math.abs(rx - 1.5) < 2.0 && rz > 6.5 && rz < 14) {
      rx -= 3.5;
    }
    const sx = 0.6 + rand() * 1.3;
    const sy = 0.4 + rand() * 0.7;
    const sz = 0.6 + rand() * 1.2;
    dummy.position.set(rx, groundHeightAt(rx, rz) - 0.08, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
    rockColor.setHSL(0.09, 0.08, 0.36 + rand() * 0.18);
    rockInst.setColorAt(i, rockColor);
  }
  rockInst.computeBoundingSphere();
  terrainAndPilotis.add(rockInst);

  // Instanced Hillside Native Shrubs & Ornamental Grasses
  const shrubGeo = trackGeo(new THREE.IcosahedronGeometry(0.42, 1));
  const shrubMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  const shrubCount = 120;
  const shrubInst = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount);
  shrubInst.castShadow = true;
  shrubInst.receiveShadow = true;
  const shrubPalette = [0x4c5d37, 0x627045, 0x73764b, 0x3e4f2d, 0x857f55];

  for (let i = 0; i < shrubCount; i++) {
    let sx = -16 + rand() * 34;
    let sz = -12 + rand() * 28;
    if (sx > -9.5 && sx < 8.8 && sz > -7.2 && sz < 6.2) {
      sz += 11.5;
    }
    if (Math.abs(sx - (6.2 - sz * 0.55)) < 1.5 && sz > 7.0) {
      sx += 2.8;
    }
    const sy = groundHeightAt(sx, sz);
    const scale = 0.55 + rand() * 1.15;
    dummy.position.set(sx, sy + scale * 0.22, sz);
    dummy.scale.set(scale * 1.15, scale * 0.78, scale * 1.1);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(i, dummy.matrix);
    rockColor.setHex(shrubPalette[Math.floor(rand() * shrubPalette.length)]);
    shrubInst.setColorAt(i, rockColor);
  }
  shrubInst.computeBoundingSphere();
  terrainAndPilotis.add(shrubInst);

  // Multi-part Procedural Hillside Pine/Conifer Trees (kept clear of roof footprint)
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b3b2d, roughness: 0.95 })
  );
  const foliageMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x364a2d, roughness: 0.88 })
  );
  const foliageMatLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475c38, roughness: 0.88 })
  );

  const addPineTree = (tx: number, tz: number, height: number) => {
    const tree = new THREE.Group();
    const gy = groundHeightAt(tx, tz);
    tree.position.set(tx, gy - 0.15, tz);

    const trunkH = height * 0.45;
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.22, trunkH, 7));
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = trunkH * 0.5;
    trunk.castShadow = true;
    tree.add(trunk);

    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const frac = t / tiers;
      const radius = (1 - frac * 0.62) * (height * 0.26);
      const coneH = height * 0.34;
      const coneGeo = trackGeo(new THREE.ConeGeometry(radius, coneH, 7));
      const cone = new THREE.Mesh(coneGeo, t % 2 === 0 ? foliageMat : foliageMatLight);
      cone.position.y = trunkH * 0.72 + t * (coneH * 0.55) + coneH * 0.35;
      cone.rotation.y = t * 0.7;
      cone.castShadow = true;
      cone.receiveShadow = true;
      tree.add(cone);
    }
    terrainAndPilotis.add(tree);
  };

  addPineTree(-13.5, 4.5, 7.0);
  addPineTree(-14.2, -2.5, 8.2);
  addPineTree(-11.8, -8.8, 8.4);
  addPineTree(-6.5, -10.5, 7.6);
  addPineTree(-0.8, -10.8, 7.2);
  addPineTree(5.2, -10.4, 6.4);
  addPineTree(12.2, -6.5, 6.0);
  addPineTree(13.2, 2.5, 5.2);

  // =========================================================================
  // HELPER: Authentic Shipping Container Cargo Double Doors (2.44m × 2.90m)
  // =========================================================================
  const buildCargoDoors = (parent: THREE.Group, width: number, height: number) => {
    const doorGroup = new THREE.Group();
    const postGeo = trackGeo(new THREE.BoxGeometry(0.16, height, 0.16));
    [-width * 0.5 + 0.08, width * 0.5 - 0.08].forEach((px) => {
      const post = new THREE.Mesh(postGeo, containerSteel);
      post.position.set(px, height * 0.5, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      doorGroup.add(post);
    });

    const railGeo = trackGeo(new THREE.BoxGeometry(width, 0.14, 0.16));
    [0.07, height - 0.07].forEach((py) => {
      const rail = new THREE.Mesh(railGeo, containerSteel);
      rail.position.set(0, py, 0);
      rail.castShadow = true;
      doorGroup.add(rail);
    });

    const leafGeo = trackGeo(new THREE.BoxGeometry(width - 0.34, height - 0.3, 0.08));
    const leaf = new THREE.Mesh(leafGeo, containerSteel);
    leaf.position.set(0, height * 0.5, -0.03);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    doorGroup.add(leaf);

    const seamGeo = trackGeo(new THREE.BoxGeometry(0.03, height - 0.28, 0.1));
    const seam = new THREE.Mesh(seamGeo, anodizedFrame);
    seam.position.set(0, height * 0.5, -0.01);
    doorGroup.add(seam);

    const barGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, height - 0.26, 8));
    const barXs = [-0.74, -0.34, 0.34, 0.74];
    barXs.forEach((bx) => {
      const bar = new THREE.Mesh(barGeo, galvanizedSteel);
      bar.position.set(bx, height * 0.5, 0.045);
      bar.castShadow = true;
      doorGroup.add(bar);

      const latchGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.04, 0.04));
      const latch = new THREE.Mesh(latchGeo, galvanizedSteel);
      latch.position.set(bx + 0.04, height * 0.42, 0.06);
      doorGroup.add(latch);
    });

    parent.add(doorGroup);
    return doorGroup;
  };

  // --- Shared Window Bay Helper ---
  const addWindowBayToGroup = (
    targetGroup: THREE.Group,
    x: number,
    z: number,
    width: number,
    height: number,
    rotY: number,
    panels: number,
    hasTransom = false
  ) => {
    const bay = new THREE.Group();
    bay.position.set(x, Y_UPPER_FLOOR + 0.16, z);
    bay.rotation.y = rotY;

    const frameDepth = 0.14;
    const barThick = 0.08;
    const hFrameGeo = trackGeo(new THREE.BoxGeometry(width, barThick, frameDepth));
    const botF = new THREE.Mesh(hFrameGeo, anodizedFrame);
    botF.position.y = barThick * 0.5;
    const topF = new THREE.Mesh(hFrameGeo, anodizedFrame);
    topF.position.y = height - barThick * 0.5;
    bay.add(botF, topF);

    if (hasTransom) {
      const transomF = new THREE.Mesh(hFrameGeo, anodizedFrame);
      transomF.position.y = height - 0.52;
      bay.add(transomF);
    }

    const vFrameGeo = trackGeo(new THREE.BoxGeometry(barThick, height, frameDepth));
    for (let i = 0; i <= panels; i++) {
      const mx = -width * 0.5 + (i / panels) * width;
      const mullion = new THREE.Mesh(vFrameGeo, anodizedFrame);
      mullion.position.set(mx, height * 0.5, 0);
      mullion.castShadow = true;
      bay.add(mullion);
    }

    const glassPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(width - 0.08, height - 0.08)),
      glass
    );
    glassPane.position.set(0, height * 0.5, 0);
    bay.add(glassPane);

    targetGroup.add(bay);
  };

  const bayH = CONTAINER_H - 0.34;

  // =========================================================================
  // 2. COUPLED KITCHEN & DINING CONTAINER (#4) — side-by-side behind #3!
  // =========================================================================
  // Positioned at x = -4.00 to +8.19 (12.19m), z = -6.40 to -3.96 (2.44m wide)
  // Open along z = -3.96 to merge seamlessly with Container #3 (Sala de Estar)
  // creating a generous 4.88m-wide open-plan Sala + Cozinha!
  const c4CenterX = 2.095;
  const c4CenterZ = -5.18;

  // Floor & Roof plates of Container #4
  const c4PlateGeo = trackGeo(new THREE.BoxGeometry(CONTAINER_L, 0.16, CONTAINER_W));
  const c4Floor = new THREE.Mesh(c4PlateGeo, containerSteel);
  c4Floor.position.set(c4CenterX, Y_UPPER_FLOOR + 0.08, c4CenterZ);
  c4Floor.castShadow = true;
  c4Floor.receiveShadow = true;

  const c4OakFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L - 0.25, 0.03, CONTAINER_W - 0.12)),
    oakFloorMat
  );
  c4OakFloor.position.set(c4CenterX, Y_UPPER_FLOOR + 0.175, c4CenterZ);
  c4OakFloor.receiveShadow = true;

  const c4TopPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L, 0.18, CONTAINER_W)),
    containerSteel
  );
  c4TopPlate.position.set(c4CenterX, Y_UPPER_FLOOR + CONTAINER_H - 0.09, c4CenterZ);
  c4TopPlate.castShadow = true;

  // Rear solid corrugated wall segments + wide rear kitchen window (z = -6.40)
  const c4RearLeftSolid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, CONTAINER_H, 0.12)),
    containerSteel
  );
  c4RearLeftSolid.position.set(-1.9, Y_UPPER_FLOOR + CONTAINER_H * 0.5, -6.34);
  c4RearLeftSolid.castShadow = true;

  const c4RearRightSolid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, CONTAINER_H, 0.12)),
    containerSteel
  );
  c4RearRightSolid.position.set(6.49, Y_UPPER_FLOOR + CONTAINER_H * 0.5, -6.34);
  c4RearRightSolid.castShadow = true;

  // Rear panoramic kitchen window bay (x = +0.2 to +4.79)
  addWindowBayToGroup(lowerContainer, 2.5, -6.34, 4.59, bayH, 0, 3, true);

  // Right (+X) end wall of Container #4 with corner post & corrugated panel (x = +8.19)
  const c4RightEnd = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, CONTAINER_H, CONTAINER_W)),
    containerSteel
  );
  c4RightEnd.position.set(8.13, Y_UPPER_FLOOR + CONTAINER_H * 0.5, c4CenterZ);
  c4RightEnd.castShadow = true;
  c4RightEnd.receiveShadow = true;

  // Structural coupling I-beam header along the open seam (z = -3.96) between Sala & Cozinha
  const couplingBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L - 0.3, 0.24, 0.2)),
    anodizedFrame
  );
  couplingBeam.position.set(c4CenterX, Y_UPPER_FLOOR + CONTAINER_H - 0.22, -3.96);
  couplingBeam.castShadow = true;

  // Kitchen L-Counter flush to West & North walls (stopping before J01 rear window at x = +0.2)
  const kitchenCounter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.52, 0.9, 0.65)),
    kitchenCabinetMat
  );
  kitchenCounter.position.set(-2.68, Y_UPPER_FLOOR + 0.62, -5.98);
  kitchenCounter.castShadow = true;
  kitchenCounter.receiveShadow = true;

  const kitchenCounterTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.56, 0.06, 0.69)),
    counterStoneMat
  );
  kitchenCounterTop.position.set(-2.68, Y_UPPER_FLOOR + 1.09, -5.98);

  const kitchenCounterSide = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.65, 0.9, 3.35)),
    kitchenCabinetMat
  );
  kitchenCounterSide.position.set(-3.62, Y_UPPER_FLOOR + 0.62, -4.62);
  kitchenCounterSide.castShadow = true;
  kitchenCounterSide.receiveShadow = true;

  const kitchenCounterSideTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.69, 0.06, 3.39)),
    counterStoneMat
  );
  kitchenCounterSideTop.position.set(-3.62, Y_UPPER_FLOOR + 1.09, -4.62);

  // Gourmet Island spaced cleanly away from the L-counter
  const kitchenIsland = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.9, 1.05)),
    kitchenCabinetMat
  );
  kitchenIsland.position.set(-0.2, Y_UPPER_FLOOR + 0.62, -4.35);
  kitchenIsland.castShadow = true;

  const kitchenIslandTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.5, 0.06, 1.12)),
    counterStoneMat
  );
  kitchenIslandTop.position.set(-0.2, Y_UPPER_FLOOR + 1.09, -4.35);

  const kitchenLamp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.06, 0.18)),
    warmLampMat
  );
  kitchenLamp.position.set(-0.2, Y_UPPER_FLOOR + CONTAINER_H - 0.28, -4.35);

  const ptKitchen = new THREE.PointLight(0xffb969, 3.6, 9.5, 1.5);
  ptKitchen.position.set(-0.2, Y_UPPER_FLOOR + 2.25, -4.35);

  lowerContainer.add(
    c4Floor,
    c4OakFloor,
    c4TopPlate,
    c4RearLeftSolid,
    c4RearRightSolid,
    couplingBeam,
    kitchenCounter,
    kitchenCounterTop,
    kitchenCounterSide,
    kitchenCounterSideTop,
    kitchenIsland,
    kitchenIslandTop,
    kitchenLamp,
    ptKitchen
  );

  // =========================================================================
  // 3. SUSPENDED WOODEN DECK, STEEL SUBFRAME, RAILINGS & STAIRS
  // Aligned perfectly with the extremities of the containers:
  // - Right edge aligns with Container #3 & #4 right wall at x = +8.19
  // - Front edge aligns with Container #1 & #2 front wall at z = +5.79
  // - Inner left boundary meets Left Wing at x = -4.00
  // - Inner rear boundary meets Right Wing facade at z = -1.55
  // Total Deck: 12.19 m (40 ft) width × 7.34 m depth = ~89.5 m²
  // =========================================================================
  const deckW = 12.19;
  const deckD = 7.34;
  const deckX = 2.095;
  const deckZ = 2.12;
  const deckY = Y_UPPER_FLOOR - 0.04;

  const frontBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(deckW, 0.22, 0.14)),
    galvanizedSteel
  );
  frontBeam.position.set(deckX, deckY - 0.12, 5.72);
  frontBeam.castShadow = true;

  const rightBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.22, deckD)),
    galvanizedSteel
  );
  rightBeam.position.set(8.12, deckY - 0.12, deckZ);
  rightBeam.castShadow = true;

  // Structural subframe grid joists
  const midBeamX = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(deckW, 0.2, 0.12)),
    galvanizedSteel
  );
  midBeamX.position.set(deckX, deckY - 0.12, 2.12);
  midBeamX.castShadow = true;

  const midBeamZ1 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.2, deckD)),
    galvanizedSteel
  );
  midBeamZ1.position.set(0.05, deckY - 0.12, deckZ);
  midBeamZ1.castShadow = true;

  const midBeamZ2 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.2, deckD)),
    galvanizedSteel
  );
  midBeamZ2.position.set(4.15, deckY - 0.12, deckZ);
  midBeamZ2.castShadow = true;

  const deckSurface = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(deckW, 0.07, deckD)),
    hardwoodMat
  );
  deckSurface.position.set(deckX, deckY, deckZ);
  deckSurface.castShadow = true;
  deckSurface.receiveShadow = true;

  deckAndStairs.add(frontBeam, rightBeam, midBeamX, midBeamZ1, midBeamZ2, deckSurface);

  // Railings (Cable-wire vs Glass Balustrades toggleable)
  const cableRailingGroup = new THREE.Group();
  const glassRailingGroup = new THREE.Group();
  deckAndStairs.add(cableRailingGroup, glassRailingGroup);

  const buildDeckRailingSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    yBase: number,
    postCount: number
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const railH = 1.02;

    const topGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.04, len));
    const topBarC = new THREE.Mesh(topGeo, anodizedFrame);
    topBarC.position.set((x1 + x2) * 0.5, yBase + railH, (z1 + z2) * 0.5);
    topBarC.rotation.y = angle;
    topBarC.castShadow = true;
    cableRailingGroup.add(topBarC);

    const topBarG = topBarC.clone();
    glassRailingGroup.add(topBarG);

    const postGeo = trackGeo(new THREE.BoxGeometry(0.045, railH, 0.045));
    for (let i = 0; i < postCount; i++) {
      const t = postCount === 1 ? 0 : i / (postCount - 1);
      const px = x1 + dx * t;
      const pz = z1 + dz * t;
      const postC = new THREE.Mesh(postGeo, anodizedFrame);
      postC.position.set(px, yBase + railH * 0.5, pz);
      postC.castShadow = true;
      cableRailingGroup.add(postC);

      const postG = postC.clone();
      glassRailingGroup.add(postG);
    }

    const wireGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, len, 6));
    wireGeo.rotateX(Math.PI / 2);
    for (let w = 1; w <= 5; w++) {
      const wire = new THREE.Mesh(wireGeo, cableWireMat);
      wire.position.set((x1 + x2) * 0.5, yBase + w * 0.17, (z1 + z2) * 0.5);
      wire.rotation.y = angle;
      cableRailingGroup.add(wire);
    }

    const panelGeo = trackGeo(new THREE.PlaneGeometry(len - 0.04, railH - 0.1));
    const panel = new THREE.Mesh(panelGeo, glass);
    panel.position.set((x1 + x2) * 0.5, yBase + railH * 0.5, (z1 + z2) * 0.5);
    panel.rotation.y = angle + Math.PI / 2;
    glassRailingGroup.add(panel);
  };

  // Railings along the two open outer edges of the enlarged deck:
  // Front edge: from stair entry (x = -2.6) to front-right corner (x = 8.16) at z = 5.75
  buildDeckRailingSegment(-2.6, 5.75, 8.16, 5.75, deckY + 0.03, 9);
  // Right edge: from front-right corner (z = 5.75) to living room wall (z = -1.55) at x = 8.16
  buildDeckRailingSegment(8.16, 5.75, 8.16, -1.55, deckY + 0.03, 7);

  const addStairFlight = (
    startX: number,
    startY: number,
    startZ: number,
    endX: number,
    endY: number,
    endZ: number,
    steps: number,
    width: number
  ) => {
    const dx = endX - startX;
    const dy = endY - startY;
    const dz = endZ - startZ;
    const horizLen = Math.hypot(dx, dz);
    const totalLen = Math.hypot(horizLen, dy);
    const yaw = Math.atan2(dx, dz);
    const pitch = Math.atan2(dy, horizLen);

    const stringerGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.2, totalLen));
    [-width * 0.48, width * 0.48].forEach((offset) => {
      const stringer = new THREE.Mesh(stringerGeo, anodizedFrame);
      const midX = (startX + endX) * 0.5 + Math.cos(yaw) * offset;
      const midY = (startY + endY) * 0.5 - 0.08;
      const midZ = (startZ + endZ) * 0.5 - Math.sin(yaw) * offset;
      stringer.position.set(midX, midY, midZ);
      stringer.rotation.order = 'YXZ';
      stringer.rotation.y = yaw;
      stringer.rotation.x = -pitch;
      stringer.castShadow = true;
      deckAndStairs.add(stringer);
    });

    const treadGeo = trackGeo(new THREE.BoxGeometry(width - 0.06, 0.05, 0.28));
    for (let s = 0; s < steps; s++) {
      const t = (s + 0.5) / steps;
      const tread = new THREE.Mesh(treadGeo, hardwoodMat);
      tread.position.set(startX + dx * t, startY + dy * t, startZ + dz * t);
      tread.rotation.y = yaw;
      tread.castShadow = true;
      tread.receiveShadow = true;
      deckAndStairs.add(tread);
    }

    const railGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.04, totalLen));
    [-width * 0.48, width * 0.48].forEach((offset) => {
      const rail = new THREE.Mesh(railGeo, anodizedFrame);
      const midX = (startX + endX) * 0.5 + Math.cos(yaw) * offset;
      const midY = (startY + endY) * 0.5 + 0.95;
      const midZ = (startZ + endZ) * 0.5 - Math.sin(yaw) * offset;
      rail.position.set(midX, midY, midZ);
      rail.rotation.order = 'YXZ';
      rail.rotation.y = yaw;
      rail.rotation.x = -pitch;
      deckAndStairs.add(rail);

      [0, 1].forEach((endT) => {
        const post = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.04, 1.0, 0.04)),
          anodizedFrame
        );
        post.position.set(
          startX + dx * endT + Math.cos(yaw) * offset,
          startY + dy * endT + 0.48,
          startZ + dz * endT - Math.sin(yaw) * offset
        );
        deckAndStairs.add(post);
      });
    });
  };

  const landingX = -3.1;
  const landingZ = 7.4;
  const landingY = 0.95;
  addStairFlight(-3.3, deckY, 5.75, landingX, landingY, landingZ, 6, 1.3);

  const landingMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.6, 0.1, 1.4)),
    hardwoodMat
  );
  landingMesh.position.set(landingX, landingY, landingZ + 0.55);
  landingMesh.castShadow = true;
  landingMesh.receiveShadow = true;
  deckAndStairs.add(landingMesh);
  addPiloti(landingX, landingZ + 0.4, landingY, 0.16, true);

  const pathEndY = groundHeightAt(-1.6, 10.2) + 0.05;
  addStairFlight(landingX + 0.2, landingY, landingZ + 0.85, -1.6, pathEndY, 10.2, 6, 1.3);

  const addLoungeChair = (cx: number, cz: number, rotY: number) => {
    const chair = new THREE.Group();
    chair.position.set(cx, deckY + 0.04, cz);
    chair.rotation.y = rotY;
    const seat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.72, 0.1, 0.72)),
      hardwoodMat
    );
    seat.position.y = 0.34;
    seat.castShadow = true;
    const cushion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.66, 0.1, 0.66)),
      fabricLinenMat
    );
    cushion.position.y = 0.43;
    cushion.castShadow = true;
    const back = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.42, 0.1)),
      fabricLinenMat
    );
    back.position.set(0, 0.64, -0.28);
    back.rotation.x = -0.15;
    back.castShadow = true;

    const legGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.34, 0.06));
    [
      [-0.31, -0.31],
      [0.31, -0.31],
      [-0.31, 0.31],
      [0.31, 0.31],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, hardwoodMat);
      leg.position.set(lx, 0.17, lz);
      chair.add(leg);
    });
    chair.add(seat, cushion, back);
    deckAndStairs.add(chair);
  };

  // Center lounge seating
  addLoungeChair(1.0, 1.8, 0.45);
  addLoungeChair(2.5, 1.3, 0.05);
  addLoungeChair(4.0, 1.8, -0.45);

  const coffeeTable = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.25, 0.08, 0.7)),
    hardwoodMat
  );
  coffeeTable.position.set(2.5, deckY + 0.42, 2.5);
  coffeeTable.castShadow = true;
  deckAndStairs.add(coffeeTable);

  // Relaxing Sun Loungers on the sunny right deck extension
  const addSunLounger = (lx: number, lz: number, rotY: number) => {
    const lounger = new THREE.Group();
    lounger.position.set(lx, deckY + 0.04, lz);
    lounger.rotation.y = rotY;
    const frame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.75, 0.12, 1.95)),
      hardwoodMat
    );
    frame.position.y = 0.14;
    frame.castShadow = true;
    const cushion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.08, 1.88)),
      fabricLinenMat
    );
    cushion.position.y = 0.22;
    cushion.castShadow = true;
    const backRest = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.08, 0.65)),
      fabricLinenMat
    );
    backRest.position.set(0, 0.36, -0.62);
    backRest.rotation.x = -0.45;
    backRest.castShadow = true;
    lounger.add(frame, cushion, backRest);
    deckAndStairs.add(lounger);
  };

  addSunLounger(6.4, 1.5, 0.0);
  addSunLounger(6.4, 3.8, 0.0);

  const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7a766d, roughness: 0.85 }));
  const addPlanter = (px: number, pz: number, scale: number) => {
    const pot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.42 * scale, 12)),
      potMat
    );
    pot.position.set(px, deckY + 0.04 + 0.21 * scale, pz);
    pot.castShadow = true;
    const plant = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(0.32 * scale, 1)),
      foliageMatLight
    );
    plant.position.set(px, deckY + 0.04 + 0.56 * scale, pz);
    plant.castShadow = true;
    deckAndStairs.add(pot, plant);
  };
  addPlanter(7.5, 5.1, 1.15);
  addPlanter(7.5, 2.6, 1.0);
  addPlanter(0.5, 5.1, 0.95);
  addPlanter(-2.0, 5.1, 0.9);

  cableRailingGroup.visible = initialMaterials.railingStyle === 'cable';
  glassRailingGroup.visible = initialMaterials.railingStyle === 'glass';

  // =========================================================================
  // 4. CONTAINERS #1, #2 (Left Wing) & #3 (Right Wing Front Living Room)
  // =========================================================================
  const interiorGlowMats: THREE.MeshStandardMaterial[] = [warmLampMat];
  const interiorLights: THREE.PointLight[] = [ptKitchen];

  // --- Left Wing (Containers #1 & #2): x = -8.88 to -4.00 (4.88m), z = -6.40 to +5.79 (12.19m) ---
  // Aligned flush at z = -6.40 with the coupled Right Wing (no stray walls poking out!)
  const leftW = 4.88;
  const leftCenterX = -6.44;
  const leftCenterZ = -0.305; // (-6.40 + 5.79) / 2

  const c1OuterLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, CONTAINER_H, CONTAINER_L)),
    containerSteel
  );
  c1OuterLeft.position.set(-8.82, Y_UPPER_FLOOR + CONTAINER_H * 0.5, leftCenterZ);
  c1OuterLeft.castShadow = true;
  c1OuterLeft.receiveShadow = true;

  const c1RearWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftW, CONTAINER_H, 0.12)),
    containerSteel
  );
  c1RearWall.position.set(leftCenterX, Y_UPPER_FLOOR + CONTAINER_H * 0.5, -6.34);
  c1RearWall.castShadow = true;

  // Front (+Z) end (topo) of Left Wing (z = +5.73): two pairs of preserved original cargo double doors
  const c1FrontDoors = buildCargoDoors(upperContainers, CONTAINER_W, CONTAINER_H);
  c1FrontDoors.position.set(-7.66, Y_UPPER_FLOOR, 5.73);

  const c2FrontDoors = buildCargoDoors(upperContainers, CONTAINER_W, CONTAINER_H);
  c2FrontDoors.position.set(-5.22, Y_UPPER_FLOOR, 5.73);

  upperContainers.add(c1OuterLeft, c1RearWall);

  // --- Container #3 (Sala de Estar Front Half): x = -4.00 to +8.19, z = -3.96 to -1.52 ---
  const c3CenterZ = -2.74;

  // Right end (topo) of Right Wing (x = +8.13): two pairs of container cargo double doors for Container #3 and #4
  const c3RightDoors = buildCargoDoors(upperContainers, CONTAINER_W, CONTAINER_H);
  c3RightDoors.rotation.y = Math.PI / 2;
  c3RightDoors.position.set(8.13, Y_UPPER_FLOOR, -2.74);

  const c4RightDoors = buildCargoDoors(upperContainers, CONTAINER_W, CONTAINER_H);
  c4RightDoors.rotation.y = Math.PI / 2;
  c4RightDoors.position.set(8.13, Y_UPPER_FLOOR, -5.18);

  const c3RightSolidFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.89, CONTAINER_H, 0.12)),
    containerSteel
  );
  c3RightSolidFront.position.set(5.745, Y_UPPER_FLOOR + CONTAINER_H * 0.5, -1.58);
  c3RightSolidFront.castShadow = true;
  c3RightSolidFront.receiveShadow = true;

  upperContainers.add(c3RightSolidFront);

  // Floor & Top Steel Chassis Plates (Containers #1, #2, #3)
  const leftFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftW, 0.16, CONTAINER_L)),
    containerSteel
  );
  leftFloor.position.set(leftCenterX, Y_UPPER_FLOOR + 0.08, leftCenterZ);
  leftFloor.receiveShadow = true;
  leftFloor.castShadow = true;

  const leftOakFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftW - 0.28, 0.03, CONTAINER_L - 0.28)),
    oakFloorMat
  );
  leftOakFloor.position.set(leftCenterX, Y_UPPER_FLOOR + 0.175, leftCenterZ);
  leftOakFloor.receiveShadow = true;

  const rightFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L, 0.16, CONTAINER_W)),
    containerSteel
  );
  rightFloor.position.set(2.095, Y_UPPER_FLOOR + 0.08, c3CenterZ);
  rightFloor.receiveShadow = true;
  rightFloor.castShadow = true;

  const rightOakFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L - 0.25, 0.03, CONTAINER_W - 0.12)),
    oakFloorMat
  );
  rightOakFloor.position.set(2.095, Y_UPPER_FLOOR + 0.175, c3CenterZ);
  rightOakFloor.receiveShadow = true;

  const leftTopPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftW, 0.18, CONTAINER_L)),
    containerSteel
  );
  leftTopPlate.position.set(leftCenterX, Y_UPPER_FLOOR + CONTAINER_H - 0.09, leftCenterZ);
  leftTopPlate.castShadow = true;

  const rightTopPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(CONTAINER_L, 0.18, CONTAINER_W)),
    containerSteel
  );
  rightTopPlate.position.set(2.095, Y_UPPER_FLOOR + CONTAINER_H - 0.09, c3CenterZ);
  rightTopPlate.castShadow = true;

  upperContainers.add(
    leftFloor,
    leftOakFloor,
    rightFloor,
    rightOakFloor,
    leftTopPlate,
    rightTopPlate
  );

  // Left Wing +X Courtyard Facade (x = -4.0, full glazing from z = +5.65 back to z = -1.52):
  addWindowBayToGroup(upperContainers, -4.0, 4.5, 2.3, bayH, Math.PI / 2, 2, false);
  addWindowBayToGroup(upperContainers, -4.0, 2.25, 2.2, bayH, Math.PI / 2, 2, false);
  addWindowBayToGroup(upperContainers, -4.0, 0.6, 1.1, bayH, Math.PI / 2, 1, true);
  addWindowBayToGroup(upperContainers, -4.0, -0.73, 1.56, bayH, Math.PI / 2, 2, false);

  // Right Wing Front Panoramic 3-Bay Sliding Glass + Transom (z = -1.52, x = -4.0 to +3.3)
  addWindowBayToGroup(upperContainers, -0.35, -1.52, 7.3, bayH, 0, 3, true);

  // --- Interior Drywall Partitions & Furnishings ---
  const bedPartition = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.6, bayH, 0.14)),
    drywallMat
  );
  bedPartition.position.set(-6.4, Y_UPPER_FLOOR + 0.16 + bayH * 0.5, 1.1);
  bedPartition.castShadow = true;
  bedPartition.receiveShadow = true;

  const bathPartition = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.6, bayH, 0.14)),
    drywallMat
  );
  bathPartition.position.set(-6.4, Y_UPPER_FLOOR + 0.16 + bayH * 0.5, -2.1);
  bathPartition.receiveShadow = true;

  const bedFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.1, 0.35, 1.75)),
    hardwoodMat
  );
  bedFrame.position.set(-6.2, Y_UPPER_FLOOR + 0.36, 3.0);
  const mattress = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.98, 0.24, 1.65)),
    fabricLinenMat
  );
  mattress.position.set(-6.2, Y_UPPER_FLOOR + 0.65, 3.0);

  // Living Room L-Shaped Sofa flush against South & East walls + Coffee Table centered inside L
  const sofaBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 0.42, 0.92)),
    fabricLinenMat
  );
  sofaBase.position.set(6.2, Y_UPPER_FLOOR + 0.4, -2.08);
  const sofaChaise = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.92, 0.42, 2.15)),
    fabricLinenMat
  );
  sofaChaise.position.set(7.58, Y_UPPER_FLOOR + 0.4, -2.7);
  const sofaBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 0.45, 0.2)),
    fabricLinenMat
  );
  sofaBack.position.set(6.2, Y_UPPER_FLOOR + 0.72, -1.72);
  const sofaBackEast = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.2, 0.45, 2.15)),
    fabricLinenMat
  );
  sofaBackEast.position.set(7.94, Y_UPPER_FLOOR + 0.72, -2.7);

  const livingTable = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.5, 0.07, 0.75)),
    hardwoodMat
  );
  livingTable.position.set(5.75, Y_UPPER_FLOOR + 0.52, -3.12);

  const artFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 0.85, 0.04)),
    anodizedFrame
  );
  artFrame.position.set(-5.8, Y_UPPER_FLOOR + 1.55, 1.01);
  const artCanvas = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.05, 0.75, 0.05)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xc99c66, roughness: 0.7 }))
  );
  artCanvas.position.set(-5.8, Y_UPPER_FLOOR + 1.55, 1.005);

  const bedLamp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.06, 1.2)),
    warmLampMat
  );
  bedLamp.position.set(-5.8, Y_UPPER_FLOOR + CONTAINER_H - 0.28, 3.0);

  const hallLamp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.8, 0.06, 0.18)),
    warmLampMat
  );
  hallLamp.position.set(-5.6, Y_UPPER_FLOOR + CONTAINER_H - 0.28, -0.3);

  const livingLamp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.06, 0.22)),
    warmLampMat
  );
  livingLamp.position.set(5.6, Y_UPPER_FLOOR + CONTAINER_H - 0.28, -2.7);

  const ptBed = new THREE.PointLight(0xffb969, 3.2, 7.5, 1.6);
  ptBed.position.set(-5.8, Y_UPPER_FLOOR + 2.2, 3.0);
  const ptHall = new THREE.PointLight(0xffb969, 3.0, 8.0, 1.6);
  ptHall.position.set(-5.6, Y_UPPER_FLOOR + 2.2, -0.3);
  const ptLiving = new THREE.PointLight(0xffb969, 4.0, 10.0, 1.5);
  ptLiving.position.set(5.6, Y_UPPER_FLOOR + 2.2, -2.7);
  interiorLights.push(ptBed, ptHall, ptLiving);

  upperContainers.add(
    bedPartition,
    bathPartition,
    bedFrame,
    mattress,
    sofaBase,
    sofaChaise,
    sofaBack,
    sofaBackEast,
    livingTable,
    artFrame,
    artCanvas,
    bedLamp,
    hallLamp,
    livingLamp,
    ptBed,
    ptHall,
    ptLiving
  );

  // =========================================================================
  // 5. VENTILATED ROOF SYSTEM (Expanded over Coupled 4.88m Right Wing!)
  // =========================================================================
  const ROOF_BASE_Y = Y_UPPER_FLOOR + CONTAINER_H; // 4.85m

  const addTrussSpan = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    yBase: number,
    height1: number,
    height2: number,
    bays: number
  ) => {
    const postGeo = trackGeo(new THREE.BoxGeometry(0.08, 1, 0.08));
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;
      const h = height1 + (height2 - height1) * t;
      const post = new THREE.Mesh(postGeo, galvanizedSteel);
      post.scale.y = h;
      post.position.set(px, yBase + h * 0.5, pz);
      post.castShadow = true;
      ventilatedRoof.add(post);

      if (i < bays) {
        const nextT = (i + 1) / bays;
        const nx = x1 + (x2 - x1) * nextT;
        const nz = z1 + (z2 - z1) * nextT;
        const nh = height1 + (height2 - height1) * nextT;

        const pA = new THREE.Vector3(px, yBase, pz);
        const pB = new THREE.Vector3(nx, yBase + nh, nz);
        const dist = pA.distanceTo(pB);
        const diagGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, dist, 6));
        const diag = new THREE.Mesh(diagGeo, galvanizedSteel);
        diag.position.copy(pA).add(pB).multiplyScalar(0.5);
        diag.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          pB.clone().sub(pA).normalize()
        );
        diag.castShadow = true;
        ventilatedRoof.add(diag);
      }
    }
  };

  // Left wing open-web trusses
  addTrussSpan(-8.8, 5.72, -4.0, 5.72, ROOF_BASE_Y, 0.85, 1.35, 3);
  addTrussSpan(-4.0, 5.72, -4.0, -1.52, ROOF_BASE_Y, 1.35, 1.35, 4);
  addTrussSpan(-8.8, -6.32, -4.0, -6.32, ROOF_BASE_Y, 0.85, 1.35, 3);

  // Expanded Right Wing open-web trusses (covering Sala + coupled Cozinha: z = -1.52 & z = -6.32)
  addTrussSpan(-4.0, -1.52, 8.15, -1.52, ROOF_BASE_Y, 1.35, 0.92, 6);
  addTrussSpan(-4.0, -3.96, 8.15, -3.96, ROOF_BASE_Y, 1.35, 0.92, 6);
  addTrussSpan(-4.0, -6.32, 8.15, -6.32, ROOF_BASE_Y, 1.35, 0.92, 6);

  // Left Wing Overhanging Roof Plane (x = -9.85 to -3.05, z = -7.35 to +6.75)
  const leftRoofGroup = new THREE.Group();
  leftRoofGroup.position.set(-6.45, ROOF_BASE_Y + 1.12, -0.3);
  leftRoofGroup.rotation.z = 0.085;

  const leftRoofW = 6.8;
  const leftRoofL = 14.1;
  const leftRoofTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftRoofW, 0.09, leftRoofL)),
    roofTop
  );
  leftRoofTop.position.y = 0.05;
  leftRoofTop.castShadow = true;
  leftRoofTop.receiveShadow = true;

  const leftRoofSoffit = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftRoofW - 0.06, 0.06, leftRoofL - 0.06)),
    roofSoffit
  );
  leftRoofSoffit.position.y = -0.02;
  leftRoofSoffit.receiveShadow = true;

  const lfFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(leftRoofW + 0.04, 0.18, 0.08)),
    anodizedFrame
  );
  lfFront.position.set(0, 0.02, leftRoofL * 0.5);
  const lfBack = lfFront.clone();
  lfBack.position.z = -leftRoofL * 0.5;
  const lfRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.08, 0.18, leftRoofL + 0.04)),
    anodizedFrame
  );
  lfRight.position.set(leftRoofW * 0.5, 0.02, 0);

  // Rooftop Solar PV Array on the left wing roof pitch
  const solarGroup = new THREE.Group();
  solarGroup.position.set(0.3, 0.16, 1.2);
  const panelGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.05, 1.05));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const pv = new THREE.Mesh(panelGeo, solarMat);
      pv.position.set(col * 1.75 - 0.88, 0.06, row * 1.15 - 1.15);
      pv.rotation.z = 0.14;
      pv.castShadow = true;
      solarGroup.add(pv);
    }
  }

  leftRoofGroup.add(leftRoofTop, leftRoofSoffit, lfFront, lfBack, lfRight, solarGroup);
  ventilatedRoof.add(leftRoofGroup);

  // Expanded Right Wing Overhanging Roof Plane (covering 4.88m Sala + Cozinha + overhangs!)
  // Width along Z = 6.75m (z = -7.33 to -0.58), Length along X = 12.8m (x = -3.6 to +9.2)
  const rightRoofGroup = new THREE.Group();
  rightRoofGroup.position.set(2.8, ROOF_BASE_Y + 1.12, -3.96);
  rightRoofGroup.rotation.z = -0.042;

  const rightRoofL = 12.8;
  const rightRoofW = 6.75;
  const rightRoofTop = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rightRoofL, 0.09, rightRoofW)),
    roofTop
  );
  rightRoofTop.position.y = 0.05;
  rightRoofTop.castShadow = true;
  rightRoofTop.receiveShadow = true;

  const rightRoofSoffit = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rightRoofL - 0.06, 0.06, rightRoofW - 0.06)),
    roofSoffit
  );
  rightRoofSoffit.position.y = -0.02;
  rightRoofSoffit.receiveShadow = true;

  const rfFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rightRoofL + 0.04, 0.18, 0.08)),
    anodizedFrame
  );
  rfFront.position.set(0, 0.02, rightRoofW * 0.5);
  const rfBack = rfFront.clone();
  rfBack.position.z = -rightRoofW * 0.5;
  const rfRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.08, 0.18, rightRoofW + 0.04)),
    anodizedFrame
  );
  rfRight.position.set(rightRoofL * 0.5, 0.02, 0);

  rightRoofGroup.add(rightRoofTop, rightRoofSoffit, rfFront, rfBack, rfRight);
  ventilatedRoof.add(rightRoofGroup);

  // --- Live Update Methods ---
  const updateMaterials = (config: MaterialConfig) => {
    const finish = CONTAINER_FINISHES[config.containerFinish];
    containerSteel.color.set(finish.hex);
    containerSteel.roughness = finish.roughness;
    containerSteel.metalness = finish.metalness;

    const soffit = ROOF_SOFFITS[config.roofSoffit];
    roofSoffit.color.set(soffit.hex);
    roofSoffit.map =
      config.roofSoffit === 'timber'
        ? textures.timberSoffitAlbedo
        : textures.corrugatedAlbedo;
    roofSoffit.roughness = soffit.roughness;
    roofSoffit.metalness = soffit.metalness;
    roofSoffit.needsUpdate = true;

    cableRailingGroup.visible = config.railingStyle === 'cable';
    glassRailingGroup.visible = config.railingStyle === 'glass';

    const pilMat = PILOTI_MATERIALS[config.pilotiMaterial];
    piloti.color.set(pilMat.hex);
    piloti.roughness = pilMat.roughness;
    piloti.metalness = pilMat.metalness;
  };

  const updateInteriorGlow = (glow: number) => {
    warmLampMat.emissiveIntensity = 0.25 + glow * 1.95;
    ptBed.intensity = glow * 3.8;
    ptHall.intensity = glow * 3.5;
    ptLiving.intensity = glow * 4.4;
    ptKitchen.intensity = glow * 4.0;
  };

  const setExplode = (amount: number) => {
    const e = THREE.MathUtils.clamp(amount, 0, 1);
    // Coupled Kitchen/Dining container (#4) slides back & up to show side-by-side coupling!
    lowerContainer.position.set(0, 1.65 * e, -2.8 * e);
    deckAndStairs.position.set(0, 0.55 * e, 2.1 * e);
    upperContainers.position.y = 1.65 * e;
    ventilatedRoof.position.y = 3.85 * e;
  };

  return {
    root,
    layers: {
      terrainAndPilotis,
      lowerContainer,
      deckAndStairs,
      upperContainers,
      ventilatedRoof,
    },
    materials: {
      containerSteel,
      anodizedFrame,
      galvanizedSteel,
      glass,
      roofSoffit,
      roofTop,
      piloti,
      interiorGlowMats,
    },
    interiorLights,
    updateMaterials,
    updateInteriorGlow,
    setExplode,
    dispose: () => {
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
    },
  };
}
