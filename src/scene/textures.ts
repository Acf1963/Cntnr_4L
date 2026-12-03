import * as THREE from 'three';

export interface ProceduralTextureSet {
  corrugatedBump: THREE.CanvasTexture;
  corrugatedRoughness: THREE.CanvasTexture;
  corrugatedAlbedo: THREE.CanvasTexture;
  hardwoodAlbedo: THREE.CanvasTexture;
  hardwoodBump: THREE.CanvasTexture;
  concreteAlbedo: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  terrainAlbedo: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  interiorOakAlbedo: THREE.CanvasTexture;
  solarPanelAlbedo: THREE.CanvasTexture;
  gravelAlbedo: THREE.CanvasTexture;
  timberSoffitAlbedo: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const rand = seededRand(4041);
  const created: THREE.CanvasTexture[] = [];

  // 1. Corrugated shipping container steel (trapezoidal ribs + subtle weathering)
  const corrWidth = 512;
  const corrHeight = 512;
  const corrBumpCanvas = document.createElement('canvas');
  corrBumpCanvas.width = corrWidth;
  corrBumpCanvas.height = corrHeight;
  const cbCtx = corrBumpCanvas.getContext('2d')!;

  const corrRoughCanvas = document.createElement('canvas');
  corrRoughCanvas.width = corrWidth;
  corrRoughCanvas.height = corrHeight;
  const crCtx = corrRoughCanvas.getContext('2d')!;

  const corrAlbCanvas = document.createElement('canvas');
  corrAlbCanvas.width = corrWidth;
  corrAlbCanvas.height = corrHeight;
  const caCtx = corrAlbCanvas.getContext('2d')!;

  const ribCount = 16;
  const ribW = corrWidth / ribCount;

  for (let i = 0; i < ribCount; i++) {
    const x0 = i * ribW;
    // Trapezoidal profile across each rib
    const grad = cbCtx.createLinearGradient(x0, 0, x0 + ribW, 0);
    grad.addColorStop(0.0, '#3a3a3a');
    grad.addColorStop(0.22, '#3a3a3a');
    grad.addColorStop(0.36, '#e2e2e2');
    grad.addColorStop(0.68, '#e2e2e2');
    grad.addColorStop(0.82, '#3a3a3a');
    grad.addColorStop(1.0, '#3a3a3a');
    cbCtx.fillStyle = grad;
    cbCtx.fillRect(x0, 0, ribW + 0.5, corrHeight);

    // Subtle albedo variation between ribs & valleys
    const aGrad = caCtx.createLinearGradient(x0, 0, x0 + ribW, 0);
    aGrad.addColorStop(0.0, '#cfcfcf');
    aGrad.addColorStop(0.25, '#dcdcdc');
    aGrad.addColorStop(0.4, '#fafafa');
    aGrad.addColorStop(0.68, '#f5f5f5');
    aGrad.addColorStop(0.84, '#d4d4d4');
    aGrad.addColorStop(1.0, '#cfcfcf');
    caCtx.fillStyle = aGrad;
    caCtx.fillRect(x0, 0, ribW + 0.5, corrHeight);

    const rGrad = crCtx.createLinearGradient(x0, 0, x0 + ribW, 0);
    rGrad.addColorStop(0.0, '#a8a8a8');
    rGrad.addColorStop(0.5, '#8e8e8e');
    rGrad.addColorStop(1.0, '#a8a8a8');
    crCtx.fillStyle = rGrad;
    crCtx.fillRect(x0, 0, ribW + 0.5, corrHeight);
  }

  // Subtle vertical rain-streak weathering & horizontal panel weld seams
  for (let s = 0; s < 140; s++) {
    const sx = rand() * corrWidth;
    const sy = rand() * corrHeight;
    const len = 40 + rand() * 140;
    caCtx.fillStyle = `rgba(0,0,0,${0.015 + rand() * 0.03})`;
    caCtx.fillRect(sx, sy, 1.5, len);
    crCtx.fillStyle = `rgba(255,255,255,${0.04 + rand() * 0.06})`;
    crCtx.fillRect(sx, sy, 1.5, len);
  }
  // Top/bottom rail weld seam lines
  caCtx.fillStyle = 'rgba(0,0,0,0.12)';
  caCtx.fillRect(0, 12, corrWidth, 2);
  caCtx.fillRect(0, corrHeight - 14, corrWidth, 2);

  const corrugatedBump = configureTexture(corrBumpCanvas, false, 3, 1, maxAnisotropy);
  const corrugatedRoughness = configureTexture(corrRoughCanvas, false, 3, 1, maxAnisotropy);
  const corrugatedAlbedo = configureTexture(corrAlbCanvas, true, 3, 1, maxAnisotropy);
  created.push(corrugatedBump, corrugatedRoughness, corrugatedAlbedo);

  // 2. Hardwood Deck Planks
  const deckCanvas = document.createElement('canvas');
  deckCanvas.width = 512;
  deckCanvas.height = 512;
  const dCtx = deckCanvas.getContext('2d')!;

  const deckBumpCanvas = document.createElement('canvas');
  deckBumpCanvas.width = 512;
  deckBumpCanvas.height = 512;
  const dbCtx = deckBumpCanvas.getContext('2d')!;

  const plankCount = 12;
  const plankH = 512 / plankCount;
  const woodTones = ['#b48452', '#a87848', '#bf8e5b', '#9e7042', '#b98856'];

  for (let p = 0; p < plankCount; p++) {
    const y = p * plankH;
    const tone = woodTones[Math.floor(rand() * woodTones.length)];
    dCtx.fillStyle = tone;
    dCtx.fillRect(0, y, 512, plankH - 3);

    dbCtx.fillStyle = '#c8c8c8';
    dbCtx.fillRect(0, y, 512, plankH - 3);

    // Grain lines
    for (let g = 0; g < 18; g++) {
      const gy = y + rand() * (plankH - 4);
      dCtx.fillStyle = `rgba(60, 35, 15, ${0.05 + rand() * 0.08})`;
      dCtx.fillRect(0, gy, 512, 1);
      dbCtx.fillStyle = `rgba(140,140,140,0.35)`;
      dbCtx.fillRect(0, gy, 512, 1);
    }

    // Gap between planks
    dCtx.fillStyle = '#2d2117';
    dCtx.fillRect(0, y + plankH - 3, 512, 3);
    dbCtx.fillStyle = '#202020';
    dbCtx.fillRect(0, y + plankH - 3, 512, 3);

    // Butt joint
    const jointX = ((p * 173 + 90) % 440) + 30;
    dCtx.fillStyle = '#2d2117';
    dCtx.fillRect(jointX, y, 2, plankH - 3);
    dbCtx.fillStyle = '#252525';
    dbCtx.fillRect(jointX, y, 2, plankH - 3);
  }

  const hardwoodAlbedo = configureTexture(deckCanvas, true, 3, 3, maxAnisotropy);
  const hardwoodBump = configureTexture(deckBumpCanvas, false, 3, 3, maxAnisotropy);
  created.push(hardwoodAlbedo, hardwoodBump);

  // 3. Architectural Board-Formed Concrete
  const concCanvas = document.createElement('canvas');
  concCanvas.width = 512;
  concCanvas.height = 512;
  const cCtx = concCanvas.getContext('2d')!;
  cCtx.fillStyle = '#d4d0c7';
  cCtx.fillRect(0, 0, 512, 512);

  const concBumpCanvas = document.createElement('canvas');
  concBumpCanvas.width = 512;
  concBumpCanvas.height = 512;
  const cBumpCtx = concBumpCanvas.getContext('2d')!;
  cBumpCtx.fillStyle = '#999999';
  cBumpCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const sz = 1 + rand() * 2.5;
    const shade = Math.floor(165 + rand() * 65);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 10}, 0.25)`;
    cCtx.fillRect(x, y, sz, sz);
    const bShade = Math.floor(110 + rand() * 80);
    cBumpCtx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.35)`;
    cBumpCtx.fillRect(x, y, sz, sz);
  }
  for (let row = 0; row < 8; row++) {
    const ry = row * 64;
    cCtx.fillStyle = 'rgba(70,65,58,0.12)';
    cCtx.fillRect(0, ry, 512, 2);
    cBumpCtx.fillStyle = 'rgba(40,40,40,0.4)';
    cBumpCtx.fillRect(0, ry, 512, 2);
  }

  const concreteAlbedo = configureTexture(concCanvas, true, 1, 2, maxAnisotropy);
  const concreteBump = configureTexture(concBumpCanvas, false, 1, 2, maxAnisotropy);
  created.push(concreteAlbedo, concreteBump);

  // 4. Hillside Terrain Texture (Earthy soil, dry golden grass, moss, granite speckles)
  const terCanvas = document.createElement('canvas');
  terCanvas.width = 512;
  terCanvas.height = 512;
  const tCtx = terCanvas.getContext('2d')!;
  tCtx.fillStyle = '#5a563f';
  tCtx.fillRect(0, 0, 512, 512);

  const terBumpCanvas = document.createElement('canvas');
  terBumpCanvas.width = 512;
  terBumpCanvas.height = 512;
  const tbCtx = terBumpCanvas.getContext('2d')!;
  tbCtx.fillStyle = '#808080';
  tbCtx.fillRect(0, 0, 512, 512);

  const terrainPalette = ['#4b5435', '#6b5c43', '#7a6f51', '#545b3e', '#857c66', '#464d33'];
  for (let i = 0; i < 4800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.5 + rand() * 7;
    tCtx.fillStyle = terrainPalette[Math.floor(rand() * terrainPalette.length)];
    tCtx.globalAlpha = 0.25 + rand() * 0.35;
    tCtx.beginPath();
    tCtx.arc(x, y, r, 0, Math.PI * 2);
    tCtx.fill();

    const gVal = Math.floor(90 + rand() * 110);
    tbCtx.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
    tbCtx.globalAlpha = 0.3;
    tbCtx.beginPath();
    tbCtx.arc(x, y, r * 0.8, 0, Math.PI * 2);
    tbCtx.fill();
  }
  tCtx.globalAlpha = 1;
  tbCtx.globalAlpha = 1;

  const terrainAlbedo = configureTexture(terCanvas, true, 8, 8, maxAnisotropy);
  const terrainBump = configureTexture(terBumpCanvas, false, 8, 8, maxAnisotropy);
  created.push(terrainAlbedo, terrainBump);

  // 5. Interior Light Oak Floor
  const oakCanvas = document.createElement('canvas');
  oakCanvas.width = 512;
  oakCanvas.height = 512;
  const oCtx = oakCanvas.getContext('2d')!;
  const oakTones = ['#d2b38c', '#c9a87e', '#dbc09c', '#c3a176'];
  for (let p = 0; p < 14; p++) {
    const y = p * (512 / 14);
    oCtx.fillStyle = oakTones[p % oakTones.length];
    oCtx.fillRect(0, y, 512, 512 / 14 - 1.5);
    oCtx.fillStyle = 'rgba(95,70,40,0.22)';
    oCtx.fillRect(0, y + 512 / 14 - 1.5, 512, 1.5);
  }
  const interiorOakAlbedo = configureTexture(oakCanvas, true, 2, 2, maxAnisotropy);
  created.push(interiorOakAlbedo);

  // 6. Solar PV Cell Grid
  const pvCanvas = document.createElement('canvas');
  pvCanvas.width = 512;
  pvCanvas.height = 512;
  const pCtx = pvCanvas.getContext('2d')!;
  pCtx.fillStyle = '#152030';
  pCtx.fillRect(0, 0, 512, 512);
  pCtx.strokeStyle = '#6c7c8e';
  pCtx.lineWidth = 2;
  const cols = 6;
  const rows = 10;
  for (let c = 0; c <= cols; c++) {
    const x = (c * 512) / cols;
    pCtx.beginPath();
    pCtx.moveTo(x, 0);
    pCtx.lineTo(x, 512);
    pCtx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const y = (r * 512) / rows;
    pCtx.beginPath();
    pCtx.moveTo(0, y);
    pCtx.lineTo(512, y);
    pCtx.stroke();
  }
  const solarPanelAlbedo = configureTexture(pvCanvas, true, 2, 1, maxAnisotropy);
  created.push(solarPanelAlbedo);

  // 7. Gravel Walkway
  const gravCanvas = document.createElement('canvas');
  gravCanvas.width = 256;
  gravCanvas.height = 256;
  const gCtx = gravCanvas.getContext('2d')!;
  gCtx.fillStyle = '#8b8a84';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = Math.floor(105 + rand() * 75);
    gCtx.fillStyle = `rgb(${v},${v - 2},${v - 5})`;
    gCtx.fillRect(x, y, 2.2, 2.2);
  }
  const gravelAlbedo = configureTexture(gravCanvas, true, 3, 10, maxAnisotropy);
  created.push(gravelAlbedo);

  // 8. Timber Soffit Slats
  const timCanvas = document.createElement('canvas');
  timCanvas.width = 256;
  timCanvas.height = 256;
  const tmCtx = timCanvas.getContext('2d')!;
  for (let s = 0; s < 16; s++) {
    const y = s * 16;
    tmCtx.fillStyle = s % 2 === 0 ? '#b27f50' : '#a37144';
    tmCtx.fillRect(0, y, 256, 14);
    tmCtx.fillStyle = '#472f1c';
    tmCtx.fillRect(0, y + 14, 256, 2);
  }
  const timberSoffitAlbedo = configureTexture(timCanvas, true, 4, 4, maxAnisotropy);
  created.push(timberSoffitAlbedo);

  return {
    corrugatedBump,
    corrugatedRoughness,
    corrugatedAlbedo,
    hardwoodAlbedo,
    hardwoodBump,
    concreteAlbedo,
    concreteBump,
    terrainAlbedo,
    terrainBump,
    interiorOakAlbedo,
    solarPanelAlbedo,
    gravelAlbedo,
    timberSoffitAlbedo,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
