export type ViewMode = '3d' | 'photoreal' | 'split' | 'drawings';

export type DrawingSheetId =
  | 'floor-plan'
  | 'elevation-south'
  | 'elevation-east'
  | 'elevation-west'
  | 'elevation-north';

export interface DrawingSheetMeta {
  id: DrawingSheetId;
  code: string;
  title: string;
  subtitle: string;
  scale: string;
  description: string;
}

export const DRAWING_SHEETS: Record<DrawingSheetId, DrawingSheetMeta> = {
  'floor-plan': {
    id: 'floor-plan',
    code: 'ARQ-01',
    title: 'Planta Baixa Geral Cotada',
    subtitle: 'Nível +1.95 m · Layout, Cômodos e Cotas Estruturais',
    scale: '1:75',
    description: 'Distribuição dos 4 módulos de 40′ HC (área íntima e social acoplada) e deck suspenso com cotas completas.',
  },
  'elevation-south': {
    id: 'elevation-south',
    code: 'ARQ-02',
    title: 'Alçado Sul (Fachada Frontal)',
    subtitle: 'Vista do Deck, Escada e Ala Íntima na Encosta',
    scale: '1:100',
    description: 'Cotas verticais de nível (+0.00 a +6.20 m), pilotis na encosta, guarda-corpos e telhado ventilado.',
  },
  'elevation-east': {
    id: 'elevation-east',
    code: 'ARQ-03',
    title: 'Alçado Este (Fachada Lateral Direita)',
    subtitle: 'Ala Social Acoplada (Sala + Cozinha) e Declive da Encosta',
    scale: '1:100',
    description: 'Pilotis de 3,5m de altura livre no ponto mais íngreme, emendas dos contêineres acoplados e balanço do deck.',
  },
  'elevation-west': {
    id: 'elevation-west',
    code: 'ARQ-04',
    title: 'Alçado Oeste (Fachada Lateral Esquerda)',
    subtitle: 'Ala Íntima de 12,2 m sobre a Crista da Encosta',
    scale: '1:100',
    description: 'Perfil de 40 pés, sapatas rochosas, painéis solares inclinados a 8° e caixilharia de dormitórios.',
  },
  'elevation-north': {
    id: 'elevation-north',
    code: 'ARQ-05',
    title: 'Alçado Norte (Fachada Posterior)',
    subtitle: 'Fundo da Ala Social e Ala Íntima voltados à Mata',
    scale: '1:100',
    description: 'Janela panorâmica alta da cozinha, treliças metálicas de cobertura e sapatas de contenção.',
  },
};

export type ContainerFinishId = 'charcoal' | 'olive-gray' | 'weathered-slate';
export type RoofSoffitId = 'aluminum' | 'timber';
export type RailingStyleId = 'cable' | 'glass';
export type PilotiMaterialId = 'concrete' | 'galvanized';
export type LightingPresetId = 'golden-hour' | 'midday' | 'dusk';
export type CameraPresetId = 'hero' | 'deck' | 'pilotis' | 'aerial' | 'interior';
export type DockTabId = 'camera' | 'materials' | 'lighting' | 'layers';

export interface MaterialConfig {
  containerFinish: ContainerFinishId;
  roofSoffit: RoofSoffitId;
  railingStyle: RailingStyleId;
  pilotiMaterial: PilotiMaterialId;
}

export interface LightingConfig {
  preset: LightingPresetId;
  sunAzimuth: number;
  sunElevation: number;
  interiorGlow: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  focalNote: string;
}

export interface MaterialSpecItem {
  id: string;
  element: string;
  specification: string;
  finish: string;
  swatchHex: string;
  notes: string;
}

export const CONTAINER_FINISHES: Record<
  ContainerFinishId,
  { label: string; hex: string; roughness: number; metalness: number }
> = {
  charcoal: {
    label: 'Grafite Fosco',
    hex: '#36393b',
    roughness: 0.62,
    metalness: 0.48,
  },
  'olive-gray': {
    label: 'Cinza-Oliva Quente',
    hex: '#55584f',
    roughness: 0.64,
    metalness: 0.42,
  },
  'weathered-slate': {
    label: 'Ardósia Patinada',
    hex: '#43494e',
    roughness: 0.58,
    metalness: 0.52,
  },
};

export const ROOF_SOFFITS: Record<
  RoofSoffitId,
  { label: string; hex: string; roughness: number; metalness: number }
> = {
  aluminum: {
    label: 'Alumínio Arquitetônico',
    hex: '#9ba1a6',
    roughness: 0.36,
    metalness: 0.72,
  },
  timber: {
    label: 'Forro em Madeira Natural',
    hex: '#a67449',
    roughness: 0.74,
    metalness: 0.04,
  },
};

export const RAILING_STYLES: Record<RailingStyleId, { label: string }> = {
  cable: { label: 'Cabos de Aço e Montantes Grafite' },
  glass: { label: 'Guarda-Corpo em Vidro Incolor' },
};

export const PILOTI_MATERIALS: Record<
  PilotiMaterialId,
  { label: string; hex: string; roughness: number; metalness: number }
> = {
  concrete: {
    label: 'Pilares de Concreto Quente',
    hex: '#9e998e',
    roughness: 0.88,
    metalness: 0.04,
  },
  galvanized: {
    label: 'Colunas em Aço Galvanizado',
    hex: '#899096',
    roughness: 0.38,
    metalness: 0.78,
  },
};

export const LIGHTING_PRESETS: Record<
  LightingPresetId,
  {
    label: string;
    sunAzimuth: number;
    sunElevation: number;
    sunColor: string;
    sunIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    skyTop: string;
    skyHorizon: string;
    fogColor: string;
    interiorGlow: number;
  }
> = {
  'golden-hour': {
    label: 'Fim de Tarde Dourado',
    sunAzimuth: 238,
    sunElevation: 21,
    sunColor: '#ffd49b',
    sunIntensity: 3.1,
    hemiSky: '#9ec2e6',
    hemiGround: '#4a3d2e',
    hemiIntensity: 0.75,
    skyTop: '#5b84b1',
    skyHorizon: '#e9c89b',
    fogColor: '#c7b8a3',
    interiorGlow: 0.82,
  },
  midday: {
    label: 'Luz Natural Clara',
    sunAzimuth: 195,
    sunElevation: 56,
    sunColor: '#fff6e8',
    sunIntensity: 3.4,
    hemiSky: '#a8d1f5',
    hemiGround: '#59554a',
    hemiIntensity: 0.9,
    skyTop: '#4e83bd',
    skyHorizon: '#c9ddef',
    fogColor: '#bcccd9',
    interiorGlow: 0.3,
  },
  dusk: {
    label: 'Crepúsculo Arquitetônico',
    sunAzimuth: 262,
    sunElevation: 9,
    sunColor: '#ff9d66',
    sunIntensity: 1.5,
    hemiSky: '#4a5f82',
    hemiGround: '#242220',
    hemiIntensity: 0.55,
    skyTop: '#243047',
    skyHorizon: '#876359',
    fogColor: '#4a474c',
    interiorGlow: 1.0,
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: 'Plano Principal',
    position: [12.2, 4.8, 16.6],
    target: [-0.8, 2.5, -1.2],
    fov: 38,
    focalNote: 'Equivalente 35 mm · Enquadramento pela Encosta',
  },
  {
    id: 'deck',
    label: 'Deck e Vidros',
    position: [7.8, 4.4, 11.8],
    target: [2.2, 2.7, 2.2],
    fov: 42,
    focalNote: 'Equivalente 30 mm · Amplo Deck Alinhado às Extremidades',
  },
  {
    id: 'pilotis',
    label: 'Pilotis e Talude',
    position: [15.5, 1.5, 7.5],
    target: [3.8, 1.4, -3.8],
    fov: 38,
    focalNote: 'Equivalente 35 mm · Pilotis sob Sala e Cozinha',
  },
  {
    id: 'aerial',
    label: 'Planta em L',
    position: [14.6, 15.0, 14.6],
    target: [-1.0, 2.2, -1.6],
    fov: 36,
    focalNote: 'Equivalente 40 mm · Cobertura Ventilada e Painéis Solares',
  },
  {
    id: 'interior',
    label: 'Acesso e Pátio',
    position: [2.8, 3.3, 11.2],
    target: [-3.8, 2.9, 1.2],
    fov: 42,
    focalNote: 'Equivalente 28 mm · Escada Suspensa e Suíte',
  },
];

export const MATERIAL_SCHEDULE: MaterialSpecItem[] = [
  {
    id: 'steel-shell',
    element: 'Contêineres 40′ High Cube',
    specification: '4 módulos em aço Corten-A corrugado (12,19 × 2,44 × 2,90 m)',
    finish: 'Poliuretano grafite fosco ou cinza-oliva quente com pátina sutil nas emendas',
    swatchHex: '#3b3e40',
    notes: 'Preserva as portas originais de carga, travas verticais e cantoneiras ISO.',
  },
  {
    id: 'mullions',
    element: 'Reforços e Esquadrias',
    specification: 'Perfis metálicos estruturais e montantes elevados com corte térmico',
    finish: 'Alumínio anodizado grafite escuro / pintura eletrostática preto fosco',
    swatchHex: '#1f2224',
    notes: 'Emoldura grandes vãos envidraçados, portas de correr e bandeiras superiores.',
  },
  {
    id: 'glazing',
    element: 'Vidraças Panorâmicas',
    specification: 'Vidro duplo temperado extra-clear de baixo teor de ferro (6+12A+6 mm)',
    finish: 'Alta transparência com reflexos sutis do céu e da vegetação da encosta',
    swatchHex: '#8ba3ae',
    notes: 'Revela iluminação interna quente 2700K, piso de madeira natural e divisórias em drywall.',
  },
  {
    id: 'roof',
    element: 'Cobertura Ventilada',
    specification: 'Telhado metálico elevado em duas águas sobre treliças espaciais de aço',
    finish: 'Forro em alumínio arquitetônico claro ou ripado de madeira quente com placas solares',
    swatchHex: '#9ba1a6',
    notes: 'Cria uma câmara de ventilação contínua de 950 mm sobre os contêineres.',
  },
  {
    id: 'deck',
    element: 'Deck Suspenso e Escada',
    specification: 'Subestrutura em aço galvanizado em balanço de 12,2 × 7,3 m alinhada às extremidades das alas',
    finish: 'Madeira nobre natural oleada com montantes escuros e cabos de aço inox',
    swatchHex: '#b88954',
    notes: 'Preenche integralmente o pátio em L alinhado aos limites dos contêineres.',
  },
  {
    id: 'pilotis',
    element: 'Pilotis na Encosta',
    specification: 'Pilares em concreto armado e colunas em aço galvanizado chumbados na rocha',
    finish: 'Concreto aparente quente e aço galvanizado a fogo',
    swatchHex: '#9e998e',
    notes: 'Vencem o declive natural de 18,5° sob o deck e a ala social acoplada.',
  },
];

export const TECHNICAL_METRICS = [
  { label: 'Módulos Estruturais', value: '4 × 40′ HC' },
  { label: 'Área Interna', value: '119 m²' },
  { label: 'Largura Sala/Cozinha', value: '4,88 m' },
  { label: 'Deck Suspenso', value: '89 m²' },
  { label: 'Câmara Térmica', value: '950 mm' },
  { label: 'Fundações', value: '18 Pilotis' },
];

export const PHOTOREAL_IMAGE_PATH = '/src/assets/images/container_4l_cargo_front_corrected_1796308284252.jpg';
