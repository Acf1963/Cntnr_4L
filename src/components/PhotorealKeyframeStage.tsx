import { useState } from 'react';
import { Eye, Layers, MoveHorizontal, X } from 'lucide-react';
import { PHOTOREAL_IMAGE_PATH } from '../types/architecture';

interface Hotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  title: string;
  material: string;
  detail: string;
}

const ARCHITECTURAL_HOTSPOTS: Hotspot[] = [
  {
    id: 'roof',
    xPercent: 44,
    yPercent: 20,
    title: 'Cobertura Ventilada e Placas Solares',
    material: 'Treliça metálica aberta · Forro em alumínio ou madeira',
    detail: 'Câmara de ventilação de 950 mm sobre os quatro contêineres com painel fotovoltaico integrado na ala esquerda.',
  },
  {
    id: 'steel',
    xPercent: 32,
    yPercent: 56,
    title: 'Contêiner 40′ High Cube',
    material: 'Aço corrugado grafite fosco · Pátina sutil nas emendas',
    detail: 'Portas duplas originais de carga com barras verticais de travamento preservadas no topo frontal da ala íntima.',
  },
  {
    id: 'glazing',
    xPercent: 60,
    yPercent: 43,
    title: 'Vidraças Panorâmicas Extra-Clear',
    material: 'Montantes em grafite anodizado · Vidro duplo 6+12A+6 mm',
    detail: 'Portas de correr em três folhas com bandeiras superiores revelando piso amadeirado, drywall e iluminação quente.',
  },
  {
    id: 'deck',
    xPercent: 52,
    yPercent: 58,
    title: 'Deck Suspenso em Madeira',
    material: 'Tábuas de madeira natural · Montantes escuros e cabos de aço',
    detail: 'Estrutura em balanço no pátio em L com escada de dois lances descendo até o caminho de cascalho.',
  },
  {
    id: 'pilotis',
    xPercent: 80,
    yPercent: 83,
    title: 'Pilotis na Encosta Rochosa',
    material: 'Concreto aparente quente e aço galvanizado',
    detail: 'Pilares ancorados diretamente no talude de 18,5° sob o 4º contêiner inferior e o deck frontal.',
  },
];

interface PhotorealKeyframeStageProps {
  mode: 'photoreal' | 'split';
  isPlayingReel: boolean;
  showHotspots: boolean;
  onToggleHotspots: () => void;
}

export function PhotorealKeyframeStage({
  mode,
  isPlayingReel,
  showHotspots,
  onToggleHotspots,
}: PhotorealKeyframeStageProps) {
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const activeHotspot =
    ARCHITECTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSplit || mode !== 'split') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(92, Math.max(8, pct)));
  };

  const renderFallback = () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#181916] text-center p-8">
      <Layers className="w-10 h-10 text-[#d49b4b] mb-3" />
      <p className="text-base font-medium text-[#eae8e3]">
        Container 4L — Quadro-Chave Fotorrealista
      </p>
      <p className="text-xs text-[#a09d95] mt-1 max-w-md">
        Residência modular em L construída com quatro contêineres High Cube de 40 pés implantados em encosta natural.
      </p>
    </div>
  );

  if (mode === 'split') {
    return (
      <div
        className="absolute inset-0 z-10 select-none pointer-events-auto"
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDraggingSplit(false)}
        onPointerLeave={() => setIsDraggingSplit(false)}
      >
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          {imgFailed ? (
            renderFallback()
          ) : (
            <img
              src={PHOTOREAL_IMAGE_PATH}
              alt="Container 4L — Renderização Fotorrealista"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute top-18 left-6 px-3 py-1.5 rounded-md bg-[#141513]/90 border border-white/10 text-xs font-medium text-[#eae8e3]">
            Quadro Fotorrealista
          </div>
        </div>

        <div className="absolute top-18 right-6 px-3 py-1.5 rounded-md bg-[#141513]/90 border border-white/10 text-xs font-medium text-[#eae8e3] pointer-events-none">
          Modelo 3D em Tempo Real
        </div>

        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#d49b4b] cursor-ew-resize pointer-events-auto"
          style={{ left: `${splitPercent}%` }}
          onPointerDown={(e) => {
            e.stopPropagation();
            setIsDraggingSplit(true);
          }}
        >
          <button
            type="button"
            aria-label="Arrastar divisor de comparação"
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#161715] border border-[#d49b4b] text-[#eae8e3] flex items-center justify-center shadow-lg cursor-ew-resize focus-visible:outline-2 focus-visible:outline-[#d49b4b]"
          >
            <MoveHorizontal className="w-4 h-4 text-[#d49b4b]" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#121311] overflow-hidden select-none">
      {imgFailed ? (
        renderFallback()
      ) : (
        <div
          className="w-full h-full transition-transform duration-700 ease-out"
          style={{
            transform: isPlayingReel ? 'scale(1.07) translate(-1.5%, -0.8%)' : 'scale(1)',
          }}
        >
          <img
            src={PHOTOREAL_IMAGE_PATH}
            alt="Container 4L — Visualização Arquitetônica Fotorrealista em Encosta"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="absolute top-18 left-6 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleHotspots}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showHotspots
              ? 'bg-[#161715]/95 border-[#d49b4b]/70 text-[#eae8e3]'
              : 'bg-[#161715]/85 border-white/15 text-[#a09d95] hover:text-[#eae8e3]'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-[#d49b4b]" />
          <span>{showHotspots ? 'Ocultar Pontos de Material' : 'Mostrar Pontos de Material'}</span>
        </button>
      </div>

      {showHotspots &&
        ARCHITECTURAL_HOTSPOTS.map((spot, idx) => {
          const isSelected = activeHotspotId === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveHotspotId(isSelected ? null : spot.id)}
              aria-label={`Inspecionar ${spot.title}`}
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono-tabular font-medium transition-transform cursor-pointer border shadow-md ${
                isSelected
                  ? 'bg-[#d49b4b] text-[#121311] border-[#f8f6f2] scale-110'
                  : 'bg-[#161715]/90 text-[#eae8e3] border-white/30 hover:scale-105 hover:border-[#d49b4b]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}

      {showHotspots && activeHotspot && (
        <div className="absolute bottom-6 left-6 z-20 max-w-[345px] p-4 rounded-xl bg-black/20 backdrop-blur-lg border border-white/30 text-[#eae8e3] shadow-2xl transition-all">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#d49b4b] font-semibold">
                Material Arquitetônico
              </span>
              <p className="text-sm font-semibold text-[#eae8e3] mt-0.5">{activeHotspot.title}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspotId(null)}
              className="p-1 rounded-md text-[#a09d95] hover:text-[#eae8e3] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title="Fechar cartão"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#d49b4b] mt-1 font-medium">{activeHotspot.material}</p>
          <p className="text-xs text-[#d5d2ca] leading-relaxed mt-2">
            {activeHotspot.detail}
          </p>
        </div>
      )}
    </div>
  );
}
