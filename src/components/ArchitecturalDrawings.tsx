import { useState, useRef, useEffect } from 'react';
import {
  Download,
  Eye,
  Grid,
  Maximize2,
  Minimize2,
  Printer,
  RotateCcw,
  Ruler,
  Sun,
  ZoomIn,
  ZoomOut,
  Layers,
  Compass,
} from 'lucide-react';
import { DRAWING_SHEETS, DrawingSheetId } from '../types/architecture';

interface ArchitecturalDrawingsProps {
  onClose?: () => void;
}

export function ArchitecturalDrawings({ onClose }: ArchitecturalDrawingsProps) {
  const [activeSheet, setActiveSheet] = useState<DrawingSheetId>('floor-plan');
  const [isPaperLight, setIsPaperLight] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showFurniture, setShowFurniture] = useState(true);
  const [showLevels, setShowLevels] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [hoveredDimension, setHoveredDimension] = useState<string | null>(null);

  const svgContainerRef = useRef<HTMLDivElement>(null);

  const calculateFitZoom = () => {
    if (!svgContainerRef.current) return;
    const rect = svgContainerRef.current.getBoundingClientRect();
    const padW = window.innerWidth < 640 ? 24 : 64;
    const padH = 48;
    const availW = Math.max(300, rect.width - padW);
    const availH = Math.max(260, rect.height - padH);
    const scaleW = availW / 1380;
    const scaleH = availH / 940;
    const fit = Math.min(scaleW, scaleH, 1.0);
    setZoomLevel(Math.max(0.35, Number(fit.toFixed(2))));
  };

  useEffect(() => {
    // Initial auto-fit so the drawing never overlaps the menu
    const timer = setTimeout(calculateFitZoom, 50);
    window.addEventListener('resize', calculateFitZoom);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateFitZoom);
    };
  }, [activeSheet]);

  const currentSheet = DRAWING_SHEETS[activeSheet];

  const handleExportSvg = () => {
    const svgEl = svgContainerRef.current?.querySelector('svg');
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `container-4l-${activeSheet}-${currentSheet.code}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Color tokens depending on Dark Blueprint vs Light CAD paper
  const bg = isPaperLight ? '#f9f8f5' : '#141614';
  const paperBorder = isPaperLight ? '#d8d4c9' : '#2a2d29';
  const gridLine = isPaperLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
  const wallFill = isPaperLight ? '#2a2b28' : '#333734';
  const wallStroke = isPaperLight ? '#141513' : '#d2d0c8';
  const wallThick = isPaperLight ? '#111210' : '#ffffff';
  const containerLine = isPaperLight ? '#555850' : '#888d86';
  const deckFill = isPaperLight ? '#f0e6d6' : '#231e17';
  const deckPlanks = isPaperLight ? '#ddceba' : '#3b3225';
  const glassColor = isPaperLight ? '#6b98b8' : '#7cb0d4';
  const dimColor = isPaperLight ? '#a35f12' : '#e5a44e';
  const levelColor = isPaperLight ? '#256799' : '#5db3e8';
  const gridColor = isPaperLight ? '#667065' : '#8fa18d';
  const textColor = isPaperLight ? '#1f201e' : '#eae7e1';
  const subTextColor = isPaperLight ? '#5a5c57' : '#9ea29b';
  const terrainColor = isPaperLight ? '#6b583f' : '#8c7757';
  const concreteColor = isPaperLight ? '#777b78' : '#9ba09d';

  return (
    <div className="flex flex-col h-full w-full bg-[#121311] text-[#eae8e3] select-none overflow-hidden relative">
      {/* Top Toolbar: Sheet Switcher & CAD Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-2.5 bg-[#161816] border-b border-white/10 shrink-0 z-30">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {(Object.keys(DRAWING_SHEETS) as DrawingSheetId[]).map((sheetId) => {
            const sheet = DRAWING_SHEETS[sheetId];
            const isActive = activeSheet === sheetId;
            return (
              <button
                key={sheetId}
                type="button"
                onClick={() => {
                  setActiveSheet(sheetId);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#d49b4b] text-[#121311] font-semibold shadow-md'
                    : 'bg-[#1e201c] text-[#a09d95] hover:text-[#eae8e3] hover:bg-[#252823] border border-white/6'
                }`}
              >
                <span className="font-mono text-[11px] opacity-80">{sheet.code}</span>
                <span>{sheet.title.split('(')[0].trim()}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Layer visibility buttons */}
          <div className="hidden sm:flex items-center gap-1 bg-[#1a1c19] p-1 rounded-lg border border-white/8">
            <button
              type="button"
              onClick={() => setShowDimensions((v) => !v)}
              title="Alternar Cotas e Medidas"
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                showDimensions
                  ? 'bg-[#d49b4b]/20 text-[#d49b4b] font-medium'
                  : 'text-[#7e827a] hover:text-[#a09d95]'
              }`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Cotas</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLevels((v) => !v)}
              title="Alternar Níveis de Altura"
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                showLevels
                  ? 'bg-[#5db3e8]/20 text-[#5db3e8] font-medium'
                  : 'text-[#7e827a] hover:text-[#a09d95]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Níveis</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              title="Alternar Grelha e Eixos"
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                showGrid
                  ? 'bg-white/12 text-[#eae8e3] font-medium'
                  : 'text-[#7e827a] hover:text-[#a09d95]'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Eixos</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFurniture((v) => !v)}
              title="Alternar Mobiliário"
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                showFurniture
                  ? 'bg-white/12 text-[#eae8e3] font-medium'
                  : 'text-[#7e827a] hover:text-[#a09d95]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Mobiliário</span>
            </button>
          </div>

          {/* Theme toggle: Dark blueprint vs Light CAD paper */}
          <button
            type="button"
            onClick={() => setIsPaperLight((v) => !v)}
            title={isPaperLight ? 'Mudar para Fundo Escuro CAD' : 'Mudar para Papel Branco (Impressão)'}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              isPaperLight
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-[#1e201c] text-[#a09d95] hover:text-[#eae8e3] border-white/8'
            }`}
          >
            <Sun className="w-4 h-4" />
          </button>

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5 bg-[#1a1c19] p-0.5 rounded-lg border border-white/8">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.35, z - 0.1))}
              title="Diminuir Zoom"
              className="p-1.5 text-[#a09d95] hover:text-[#eae8e3] cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={calculateFitZoom}
              title="Ajustar Desenho à Tela"
              className="text-[11px] font-mono text-[#d49b4b] hover:text-[#eae8e3] px-1.5 py-0.5 rounded hover:bg-white/5 cursor-pointer text-center"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.1))}
              title="Aumentar Zoom"
              className="p-1.5 text-[#a09d95] hover:text-[#eae8e3] cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={calculateFitZoom}
              title="Ajustar perfeitamente à tela"
              className="p-1.5 text-[#a09d95] hover:text-[#d49b4b] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Export SVG & Print */}
          <button
            type="button"
            onClick={handleExportSvg}
            title="Descarregar Prancha Vetorial (.SVG) com Cotas"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#242722] hover:bg-[#2e332c] border border-white/10 text-xs font-medium text-[#eae8e3] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#d49b4b]" />
            <span className="hidden sm:inline">Exportar SVG</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            title="Imprimir Prancha Técnica"
            className="p-2 rounded-lg bg-[#242722] hover:bg-[#2e332c] border border-white/10 text-[#eae8e3] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Fechar Pranchas"
              className="p-2 rounded-lg bg-[#242722] hover:bg-[#2e332c] border border-white/10 text-[#a09d95] hover:text-[#eae8e3] cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Drawing Canvas Viewport - Now properly scrolls and aligns to top */}
      <div
        ref={svgContainerRef}
        className="flex-1 w-full overflow-auto flex flex-col items-center justify-start p-4 sm:p-8 pt-6 pb-28"
        style={{ backgroundColor: isPaperLight ? '#eceae3' : '#0d0e0c' }}
      >
        <div
          className="transition-transform duration-150 shadow-2xl relative shrink-0 my-2"
          style={{
            transform: `scale(${zoomLevel})`,
            transformOrigin: 'top center',
            marginBottom: `${Math.max(0, (zoomLevel - 1) * 940)}px`,
            backgroundColor: bg,
            border: `1px solid ${paperBorder}`,
            boxShadow: isPaperLight
              ? '0 20px 40px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)'
              : '0 25px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.06)',
          }}
        >
          {activeSheet === 'floor-plan' && (
            <FloorPlanSvg
              bg={bg}
              wallFill={wallFill}
              wallStroke={wallStroke}
              wallThick={wallThick}
              containerLine={containerLine}
              deckFill={deckFill}
              deckPlanks={deckPlanks}
              glassColor={glassColor}
              dimColor={dimColor}
              levelColor={levelColor}
              gridColor={gridColor}
              textColor={textColor}
              subTextColor={subTextColor}
              concreteColor={concreteColor}
              showDimensions={showDimensions}
              showGrid={showGrid}
              showFurniture={showFurniture}
              showLevels={showLevels}
              hoveredDimension={hoveredDimension}
              setHoveredDimension={setHoveredDimension}
              isPaperLight={isPaperLight}
            />
          )}

          {activeSheet === 'elevation-south' && (
            <ElevationSouthSvg
              bg={bg}
              wallFill={wallFill}
              wallStroke={wallStroke}
              containerLine={containerLine}
              deckFill={deckFill}
              glassColor={glassColor}
              dimColor={dimColor}
              levelColor={levelColor}
              gridColor={gridColor}
              textColor={textColor}
              subTextColor={subTextColor}
              terrainColor={terrainColor}
              concreteColor={concreteColor}
              showDimensions={showDimensions}
              showGrid={showGrid}
              showLevels={showLevels}
              isPaperLight={isPaperLight}
            />
          )}

          {activeSheet === 'elevation-east' && (
            <ElevationEastSvg
              bg={bg}
              wallFill={wallFill}
              wallStroke={wallStroke}
              containerLine={containerLine}
              deckFill={deckFill}
              glassColor={glassColor}
              dimColor={dimColor}
              levelColor={levelColor}
              gridColor={gridColor}
              textColor={textColor}
              subTextColor={subTextColor}
              terrainColor={terrainColor}
              concreteColor={concreteColor}
              showDimensions={showDimensions}
              showGrid={showGrid}
              showLevels={showLevels}
              isPaperLight={isPaperLight}
            />
          )}

          {activeSheet === 'elevation-west' && (
            <ElevationWestSvg
              bg={bg}
              wallFill={wallFill}
              wallStroke={wallStroke}
              containerLine={containerLine}
              glassColor={glassColor}
              dimColor={dimColor}
              levelColor={levelColor}
              gridColor={gridColor}
              textColor={textColor}
              subTextColor={subTextColor}
              terrainColor={terrainColor}
              concreteColor={concreteColor}
              showDimensions={showDimensions}
              showGrid={showGrid}
              showLevels={showLevels}
              isPaperLight={isPaperLight}
            />
          )}

          {activeSheet === 'elevation-north' && (
            <ElevationNorthSvg
              bg={bg}
              wallFill={wallFill}
              wallStroke={wallStroke}
              containerLine={containerLine}
              glassColor={glassColor}
              dimColor={dimColor}
              levelColor={levelColor}
              gridColor={gridColor}
              textColor={textColor}
              subTextColor={subTextColor}
              terrainColor={terrainColor}
              concreteColor={concreteColor}
              showDimensions={showDimensions}
              showGrid={showGrid}
              showLevels={showLevels}
              isPaperLight={isPaperLight}
            />
          )}
        </div>
      </div>

      {/* Bottom Technical Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-2.5 bg-[#141614] border-t border-white/10 text-xs text-[#a09d95] shrink-0 font-mono">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#eae8e3]">{currentSheet.code}</span>
          <span className="text-[#d49b4b]">{currentSheet.title}</span>
          <span className="hidden md:inline text-white/20">|</span>
          <span className="hidden md:inline">Escala: {currentSheet.scale}</span>
          <span className="hidden md:inline text-white/20">|</span>
          <span className="hidden md:inline">Unidade: Metros (m)</span>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#d49b4b]"></span>
            <span>Deck: 12,2 × 7,3 m (89 m²)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#5db3e8]"></span>
            <span>Área Útil: 119 m²</span>
          </div>
          <div className="hidden lg:flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>4 × Contêiner 40′ HC</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 1. PLANTA BAIXA GERAL COTADA (ARQ-01)
// Scale: 1 meter = 46 pixels.
// Real container: 12.19m = 560.7px, 2.44m = 112.2px, 4.88m = 224.5px.
// Courtyard Deck: 12.19m × 7.34m = 560.7px × 337.6px.
// Origin of envelope: X=240, Y=220.
// =========================================================================

interface SheetSvgProps {
  bg: string;
  wallFill: string;
  wallStroke: string;
  wallThick?: string;
  containerLine: string;
  deckFill?: string;
  deckPlanks?: string;
  glassColor: string;
  dimColor: string;
  levelColor: string;
  gridColor: string;
  textColor: string;
  subTextColor: string;
  terrainColor?: string;
  concreteColor?: string;
  showDimensions: boolean;
  showGrid: boolean;
  showFurniture?: boolean;
  showLevels: boolean;
  hoveredDimension?: string | null;
  setHoveredDimension?: (id: string | null) => void;
  isPaperLight: boolean;
}

function FloorPlanSvg({
  bg,
  wallFill,
  wallStroke,
  wallThick = '#ffffff',
  containerLine,
  deckFill = '#231e17',
  deckPlanks = '#3b3225',
  glassColor,
  dimColor,
  levelColor,
  gridColor,
  textColor,
  subTextColor,
  concreteColor = '#888',
  showDimensions,
  showGrid,
  showFurniture = true,
  showLevels,
  isPaperLight,
}: SheetSvgProps) {
  // Geometry parameters (in SVG canvas coordinates 1400 × 960)
  // Scale: 46 px per meter.
  const S = 46;
  const X0 = 260; // Left container outer edge
  const Y0 = 200; // Rear outer container edge

  const W_LEFT = 4.88 * S; // 224.5 px (Contêineres #1 e #2)
  const L_CONT = 12.19 * S; // 560.7 px (40 pés)
  const W_CONT_SINGLE = 2.44 * S; // 112.2 px

  // Right Wing (Contêineres #3 e #4 acoplados):
  // X spans from X0 + W_LEFT (484.5) to X0 + W_LEFT + 12.19*S (1045.2)
  const X_RIGHT_START = X0 + W_LEFT; // 484.5
  const X_RIGHT_END = X_RIGHT_START + L_CONT; // 1045.2
  const D_RIGHT = 4.88 * S; // 224.5 px (z: Y0 to Y0 + 4.88*S = 424.5)

  // Courtyard / Deck Suspenso:
  // Fills the L corner:
  // X from X_RIGHT_START (484.5) to X_RIGHT_END (1045.2) = exactly 12.19 m (560.7 px)
  // Y from Y0 + D_RIGHT (424.5) to Y0 + L_CONT (760.7) = exactly 7.31 m (336.2 px)
  const X_DECK = X_RIGHT_START;
  const Y_DECK = Y0 + D_RIGHT;
  const W_DECK = L_CONT;
  const H_DECK = L_CONT - D_RIGHT; // 336.2 px = ~7.31m

  return (
    <svg
      width="1380"
      height="940"
      viewBox="0 0 1380 940"
      xmlns="http://www.w3.org/2000/svg"
      className="font-sans"
      style={{ background: bg }}
    >
      <defs>
        {/* Dimension Arrow / Slash Marker */}
        <marker
          id="cad-tick"
          viewBox="0 0 10 10"
          refX="5"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <line x1="1" y1="9" x2="9" y2="1" stroke={dimColor} strokeWidth="1.8" />
        </marker>
        <pattern id="planks-pat" width="10" height="10" patternUnits="userSpaceOnUse">
          <line x1="0" y1="10" x2="10" y2="10" stroke={deckPlanks} strokeWidth="1.2" />
        </pattern>
        <pattern id="concrete-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
          <line x1="0" y1="8" x2="8" y2="0" stroke={concreteColor} strokeWidth="0.8" opacity="0.3" />
        </pattern>
      </defs>

      {/* Sheet Border & Professional Margin Line */}
      <rect
        x="24"
        y="24"
        width="1332"
        height="892"
        fill="none"
        stroke={isPaperLight ? '#b8b4a6' : '#282b27'}
        strokeWidth="1.5"
      />
      <rect
        x="32"
        y="32"
        width="1316"
        height="876"
        fill="none"
        stroke={isPaperLight ? '#dcd8cb' : '#1e211d'}
        strokeWidth="0.8"
      />

      {/* Structural Grid Lines & Bubbles (Eixos A, B, C, D e 1, 2, 3, 4) */}
      {showGrid && (
        <g id="structural-grid" opacity="0.85">
          {/* Vertical Grid Lines */}
          {[
            { label: 'A', x: X0 },
            { label: 'B', x: X0 + W_CONT_SINGLE },
            { label: 'C', x: X_RIGHT_START },
            { label: 'D', x: X_RIGHT_START + W_DECK * 0.5 },
            { label: 'E', x: X_RIGHT_END },
          ].map((col) => (
            <g key={col.label}>
              <line
                x1={col.x}
                y1={Y0 - 110}
                x2={col.x}
                y2={Y0 + L_CONT + 60}
                stroke={gridColor}
                strokeWidth="0.9"
                strokeDasharray="8 4 2 4"
                opacity="0.6"
              />
              <circle
                cx={col.x}
                cy={Y0 - 110}
                r="13"
                fill={bg}
                stroke={gridColor}
                strokeWidth="1.4"
              />
              <text
                x={col.x}
                y={Y0 - 106}
                fill={textColor}
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                {col.label}
              </text>
            </g>
          ))}

          {/* Horizontal Grid Lines */}
          {[
            { label: '1', y: Y0 },
            { label: '2', y: Y0 + D_RIGHT * 0.5 },
            { label: '3', y: Y_DECK },
            { label: '4', y: Y_DECK + H_DECK * 0.5 },
            { label: '5', y: Y0 + L_CONT },
          ].map((row) => (
            <g key={row.label}>
              <line
                x1={X0 - 90}
                y1={row.y}
                x2={X_RIGHT_END + 70}
                y2={row.y}
                stroke={gridColor}
                strokeWidth="0.9"
                strokeDasharray="8 4 2 4"
                opacity="0.6"
              />
              <circle
                cx={X0 - 90}
                cy={row.y}
                r="13"
                fill={bg}
                stroke={gridColor}
                strokeWidth="1.4"
              />
              <text
                x={X0 - 90}
                y={row.y + 4}
                fill={textColor}
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                {row.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* ===================================================================== */}
      {/* 1. DECK SUSPENSO (Pátio em L exterior) */}
      {/* 12.19m de largura × 7.34m de profundidade (89.5 m²) */}
      {/* ===================================================================== */}
      <g id="deck-suspenso">
        {/* Deck Flooring & Planks */}
        <rect
          x={X_DECK}
          y={Y_DECK}
          width={W_DECK}
          height={H_DECK}
          fill={deckFill}
          stroke={containerLine}
          strokeWidth="1.5"
        />
        <rect
          x={X_DECK}
          y={Y_DECK}
          width={W_DECK}
          height={H_DECK}
          fill="url(#planks-pat)"
          opacity="0.45"
        />

        {/* Deck Steel Edge Beams */}
        <line
          x1={X_DECK}
          y1={Y_DECK + H_DECK}
          x2={X_DECK + W_DECK}
          y2={Y_DECK + H_DECK}
          stroke={dimColor}
          strokeWidth="3"
        />
        <line
          x1={X_DECK + W_DECK}
          y1={Y_DECK}
          x2={X_DECK + W_DECK}
          y2={Y_DECK + H_DECK}
          stroke={dimColor}
          strokeWidth="3"
        />

        {/* Railing posts along South & East deck edges */}
        {[0, 0.16, 0.32, 0.48, 0.64, 0.8, 1].map((f, i) => (
          <rect
            key={`post-s-${i}`}
            x={X_DECK + W_DECK * f - 3}
            y={Y_DECK + H_DECK - 3}
            width="6"
            height="6"
            fill={textColor}
          />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
          <rect
            key={`post-e-${i}`}
            x={X_DECK + W_DECK - 3}
            y={Y_DECK + H_DECK * f - 3}
            width="6"
            height="6"
            fill={textColor}
          />
        ))}

        {/* Foundation Pilotis Grid under Deck */}
        {[
          { x: X_DECK + 50, y: Y_DECK + H_DECK - 8 },
          { x: X_DECK + 200, y: Y_DECK + H_DECK - 8 },
          { x: X_DECK + 380, y: Y_DECK + H_DECK - 8 },
          { x: X_DECK + W_DECK - 10, y: Y_DECK + H_DECK - 8 },
          { x: X_DECK + 200, y: Y_DECK + H_DECK * 0.5 },
          { x: X_DECK + 380, y: Y_DECK + H_DECK * 0.5 },
          { x: X_DECK + W_DECK - 10, y: Y_DECK + H_DECK * 0.5 },
        ].map((pt, i) => (
          <g key={`piloti-d-${i}`}>
            <circle cx={pt.x} cy={pt.y} r="8" fill={concreteColor} stroke={wallThick} strokeWidth="1.2" />
            <line x1={pt.x - 8} y1={pt.y} x2={pt.x + 8} y2={pt.y} stroke={bg} strokeWidth="1" />
            <line x1={pt.x} y1={pt.y - 8} x2={pt.x} y2={pt.y + 8} stroke={bg} strokeWidth="1" />
          </g>
        ))}

        {/* Outdoor Deck Furniture (Sun loungers & Lounge) */}
        {showFurniture && (
          <g id="deck-furniture" opacity="0.85">
            {/* 2 Sun Loungers on the sunny East side */}
            <g transform={`translate(${X_DECK + W_DECK - 90}, ${Y_DECK + 60})`}>
              <rect x="0" y="0" width="36" height="92" rx="3" fill="#323530" stroke={wallStroke} strokeWidth="1.2" />
              <rect x="3" y="5" width="30" height="28" rx="2" fill="#585c54" />
              <rect x="3" y="38" width="30" height="48" rx="2" fill="#464942" />
              <text x="18" y="55" fill={subTextColor} fontSize="8" textAnchor="middle">ESPREGUIÇADEIRA</text>
            </g>
            <g transform={`translate(${X_DECK + W_DECK - 90}, ${Y_DECK + 175})`}>
              <rect x="0" y="0" width="36" height="92" rx="3" fill="#323530" stroke={wallStroke} strokeWidth="1.2" />
              <rect x="3" y="5" width="30" height="28" rx="2" fill="#585c54" />
              <rect x="3" y="38" width="30" height="48" rx="2" fill="#464942" />
              <text x="18" y="55" fill={subTextColor} fontSize="8" textAnchor="middle">ESPREGUIÇADEIRA</text>
            </g>

            {/* Outdoor Lounge Center Seating */}
            <g transform={`translate(${X_DECK + 130}, ${Y_DECK + 120})`}>
              <rect x="0" y="0" width="38" height="38" rx="3" fill="#383c36" stroke={wallStroke} strokeWidth="1" />
              <rect x="50" y="-12" width="40" height="36" rx="3" fill="#383c36" stroke={wallStroke} strokeWidth="1" />
              <rect x="100" y="0" width="38" height="38" rx="3" fill="#383c36" stroke={wallStroke} strokeWidth="1" />
              <rect x="42" y="34" width="56" height="28" rx="3" fill="#2d302a" stroke={dimColor} strokeWidth="1.2" />
              <text x="70" y="51" fill={subTextColor} fontSize="8" textAnchor="middle">MESA EXTERNA</text>
            </g>

            {/* Suspended Stair Flight down to Hillside */}
            <g transform={`translate(${X_DECK + 22}, ${Y_DECK + H_DECK})`}>
              <rect x="-16" y="0" width="32" height="74" fill={wallFill} stroke={dimColor} strokeWidth="1.5" />
              {[12, 24, 36, 48, 60].map((stepY) => (
                <line key={stepY} x1="-16" y1={stepY} x2="16" y2={stepY} stroke={wallStroke} strokeWidth="1" />
              ))}
              <line x1="0" y1="12" x2="0" y2="60" stroke={dimColor} strokeWidth="1.2" markerEnd="url(#cad-tick)" />
              <text x="0" y="42" fill={textColor} fontSize="8" fontWeight="600" textAnchor="middle" transform="rotate(-90 0 42)">
                DESCE (6 DEGRAUS)
              </text>
              <rect x="-24" y="74" width="48" height="32" fill={deckFill} stroke={dimColor} strokeWidth="1.5" />
              <text x="0" y="93" fill={textColor} fontSize="8" textAnchor="middle">PATAMAR +0.95</text>
            </g>
          </g>
        )}

        {/* Deck Label & Room Area with clean background box */}
        <g transform={`translate(${X_DECK + 230}, ${Y_DECK + 230})`}>
          <rect x="-10" y="-14" width="225" height="56" fill={bg} opacity="0.94" rx="4" />
          <text x="0" y="0" fill={textColor} fontSize="14" fontWeight="700" letterSpacing="0.5">
            DECK SUSPENSO EM BALANÇO
          </text>
          <text x="0" y="18" fill={dimColor} fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            ÁREA: 89,5 m² · MADEIRA NATURAL
          </text>
          {showLevels && (
            <text x="0" y="34" fill={levelColor} fontSize="11" fontWeight="500" fontFamily="JetBrains Mono, monospace">
              ▼ NÍVEL DECK: +1.95 m (SOBRE PILOTIS)
            </text>
          )}
        </g>
      </g>

      {/* ===================================================================== */}
      {/* 2. ALA SOCIAL (Contêineres #3 e #4 acoplados em 4.88 m de largura!) */}
      {/* ===================================================================== */}
      <g id="ala-social">
        {/* Floor Base */}
        <rect
          x={X_RIGHT_START}
          y={Y0}
          width={L_CONT}
          height={D_RIGHT}
          fill={isPaperLight ? '#f2efe9' : '#1a1c1a'}
          stroke={containerLine}
          strokeWidth="1.8"
        />

        {/* Seam line between Container #3 and Container #4 (Coupling beam) */}
        <line
          x1={X_RIGHT_START}
          y1={Y0 + W_CONT_SINGLE}
          x2={X_RIGHT_END}
          y2={Y0 + W_CONT_SINGLE}
          stroke={dimColor}
          strokeWidth="1.5"
          strokeDasharray="6 3"
        />

        {/* Outer Steel Walls of Social Wing (Paredes maciças cortadas) */}
        {/* North Wall: solid with rear kitchen window */}
        <rect
          x={X_RIGHT_START}
          y={Y0 - 4}
          width={L_CONT}
          height="8"
          fill={wallFill}
          stroke={wallStroke}
          strokeWidth="1.2"
        />
        {/* Rear Kitchen Window: 4.59m wide centered (x: 580 to 790) */}
        <rect x={X_RIGHT_START + 120} y={Y0 - 4} width="210" height="8" fill={glassColor} />
        <line x1={X_RIGHT_START + 120} y1={Y0} x2={X_RIGHT_START + 330} y2={Y0} stroke={wallThick} strokeWidth="1" />
        <g transform={`translate(${X_RIGHT_START + 225}, ${Y0 - 14})`}>
          <rect x="-85" y="-10" width="170" height="15" fill={bg} rx="2" opacity="0.9" />
          <text x="0" y="2" fill={glassColor} fontSize="8.5" textAnchor="middle" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            J01 · VIDRO (4,59 × 2,50 m)
          </text>
        </g>

        {/* East Outer End Wall (x = X_RIGHT_END) */}
        <rect
          x={X_RIGHT_END - 4}
          y={Y0 - 4}
          width="8"
          height={D_RIGHT + 8}
          fill={wallFill}
          stroke={wallStroke}
          strokeWidth="1.2"
        />
        <text
          x={X_RIGHT_END + 18}
          y={Y0 + D_RIGHT * 0.5}
          fill={subTextColor}
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(90 ${X_RIGHT_END + 18} ${Y0 + D_RIGHT * 0.5})`}
          textAnchor="middle"
        >
          PAREDE CEGA CONTÊINER #3/#4
        </text>

        {/* South Wall (facing Deck): 7.30m Panoramic Sliding Glass Bay */}
        <rect x={X_RIGHT_START} y={Y_DECK - 4} width={W_DECK * 0.62} height="8" fill={glassColor} />
        <line x1={X_RIGHT_START} y1={Y_DECK} x2={X_RIGHT_START + W_DECK * 0.62} y2={Y_DECK} stroke={wallThick} strokeWidth="1.5" />
        <rect
          x={X_RIGHT_START + W_DECK * 0.62}
          y={Y_DECK - 4}
          width={W_DECK * 0.38}
          height="8"
          fill={wallFill}
          stroke={wallStroke}
          strokeWidth="1.2"
        />
        <g transform={`translate(${X_RIGHT_START + 175}, ${Y_DECK + 16})`}>
          <rect x="-115" y="-10" width="230" height="15" fill={bg} rx="2" opacity="0.9" />
          <text x="0" y="2" fill={glassColor} fontSize="8.5" textAnchor="middle" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            J02 · ESQUADRIA CORRER (7,30 × 2,50 m)
          </text>
        </g>

        {/* Furniture Layout: Sala de Estar e Cozinha/Jantar */}
        {showFurniture && (
          <g id="social-furniture" opacity="0.9">
            {/* Living Room Area (Sala de Estar) */}
            <g transform={`translate(${X_RIGHT_START + 40}, ${Y0 + W_CONT_SINGLE + 12})`}>
              {/* L-shaped Sofa */}
              <path
                d="M 0 0 L 160 0 L 160 38 L 42 38 L 42 75 L 0 75 Z"
                fill="#373a34"
                stroke={wallStroke}
                strokeWidth="1.2"
              />
              {/* Coffee table */}
              <rect x="55" y="46" width="65" height="34" rx="2" fill="#2b2d28" stroke={dimColor} strokeWidth="1" />
              <text x="87" y="66" fill={subTextColor} fontSize="8" textAnchor="middle">MESA CENTRO</text>
              {/* Armchair */}
              <rect x="130" y="52" width="34" height="34" rx="2" fill="#373a34" stroke={wallStroke} strokeWidth="1" />
            </g>

            {/* Kitchen & Dining Area (Cozinha com Ilha e Jantar) */}
            <g transform={`translate(${X_RIGHT_START + 235}, ${Y0 + 12})`}>
              {/* Linear Counter against North wall */}
              <rect x="0" y="0" width="250" height="34" fill="#2d302a" stroke={wallStroke} strokeWidth="1.2" />
              <text x="125" y="20" fill={subTextColor} fontSize="8" textAnchor="middle">BANCADA COZINHA 5,60 m (PIA + COOKTOP)</text>

              {/* Kitchen Island */}
              <rect x="30" y="52" width="160" height="46" rx="2" fill="#353832" stroke={dimColor} strokeWidth="1.2" />
              <text x="110" y="77" fill={textColor} fontSize="9" fontWeight="600" textAnchor="middle">
                ILHA GOURMET (3,50 × 1,05 m)
              </text>
              {/* 3 Stools */}
              {[45, 95, 145].map((sx, i) => (
                <circle key={`stool-${i}`} cx={sx} cy="112" r="7" fill="#444740" stroke={wallStroke} strokeWidth="1" />
              ))}
            </g>

            {/* Dining Table */}
            <g transform={`translate(${X_RIGHT_START + 50}, ${Y0 + 18})`}>
              <rect x="0" y="0" width="105" height="48" rx="3" fill="#323530" stroke={wallStroke} strokeWidth="1.2" />
              <text x="52" y="28" fill={subTextColor} fontSize="8" textAnchor="middle">MESA DE JANTAR (6 LUGARES)</text>
              {/* 6 Chairs */}
              {[15, 52, 90].map((cx, i) => (
                <g key={`ch-${i}`}>
                  <rect x={cx - 10} y="-10" width="20" height="8" rx="2" fill="#444740" />
                  <rect x={cx - 10} y="50" width="20" height="8" rx="2" fill="#444740" />
                </g>
              ))}
            </g>
          </g>
        )}

        {/* Room Labels for Social Wing */}
        <g transform={`translate(${X_RIGHT_START + 60}, ${Y0 + 155})`}>
          <rect x="-8" y="-12" width="160" height="34" fill={bg} opacity="0.94" rx="3" />
          <text x="0" y="0" fill={textColor} fontSize="13" fontWeight="700">SALA DE ESTAR</text>
          <text x="0" y="16" fill={dimColor} fontSize="11" fontFamily="JetBrains Mono, monospace">31,3 m² · PÉ-DIREITO 2,70 m</text>
        </g>
        <g transform={`translate(${X_RIGHT_START + 300}, ${Y0 + 155})`}>
          <rect x="-8" y="-12" width="165" height="34" fill={bg} opacity="0.94" rx="3" />
          <text x="0" y="0" fill={textColor} fontSize="13" fontWeight="700">COZINHA & JANTAR</text>
          <text x="0" y="16" fill={dimColor} fontSize="11" fontFamily="JetBrains Mono, monospace">23,9 m² · PÉ-DIREITO 2,70 m</text>
        </g>
        {showLevels && (
          <g transform={`translate(${X_RIGHT_START + 235}, ${Y0 + 188})`}>
            <rect x="-105" y="-10" width="210" height="16" fill={bg} opacity="0.94" rx="2" />
            <text
              x="0"
              y="2"
              fill={levelColor}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              ▼ NÍVEL PISO TERMINADO: +1.95 m
            </text>
          </g>
        )}

        {/* Container Module Identification Tags (positioned in the clean horizontal channel above North wall) */}
        <g transform={`translate(${X_RIGHT_START + 12}, ${Y0 - 18})`}>
          <rect x="-4" y="-9" width="98" height="13" fill={bg} rx="2" opacity="0.95" stroke={dimColor} strokeWidth="0.6" />
          <text fill={dimColor} fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            C04 · 40′ HC COZINHA
          </text>
        </g>
        <g transform={`translate(${X_RIGHT_START + L_CONT - 128}, ${Y0 - 18})`}>
          <rect x="-4" y="-9" width="124" height="13" fill={bg} rx="2" opacity="0.95" stroke={dimColor} strokeWidth="0.6" />
          <text fill={dimColor} fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            C03 · 40′ HC SALA DE ESTAR
          </text>
        </g>
      </g>

      {/* ===================================================================== */}
      {/* 3. ALA ÍNTIMA (Contêineres #1 e #2: 4.88 m largura × 12.19 m comprimento) */}
      {/* ===================================================================== */}
      <g id="ala-intima">
        {/* Floor Base */}
        <rect
          x={X0}
          y={Y0}
          width={W_LEFT}
          height={L_CONT}
          fill={isPaperLight ? '#f2efe9' : '#1a1c1a'}
          stroke={containerLine}
          strokeWidth="1.8"
        />

        {/* Center Container Seam (#1 e #2) */}
        <line
          x1={X0 + W_CONT_SINGLE}
          y1={Y0}
          x2={X0 + W_CONT_SINGLE}
          y2={Y0 + L_CONT}
          stroke={dimColor}
          strokeWidth="1.5"
          strokeDasharray="6 3"
        />

        {/* Outer Steel Walls (Paredes de Contêiner Cortadas) */}
        {/* West Wall (Parede Externa Esquerda) */}
        <rect x={X0 - 4} y={Y0 - 4} width="8" height={L_CONT + 8} fill={wallFill} stroke={wallStroke} strokeWidth="1.2" />
        {/* Windows along West: Bedroom 2 window and Suite window */}
        <rect x={X0 - 4} y={Y0 + 110} width="8" height="70" fill={glassColor} />
        <rect x={X0 - 4} y={Y0 + 380} width="8" height="90" fill={glassColor} />

        {/* North Wall (Fundos da Ala Íntima) */}
        <rect x={X0 - 4} y={Y0 - 4} width={W_LEFT + 8} height="8" fill={wallFill} stroke={wallStroke} strokeWidth="1.2" />

        {/* South Wall (Frontal da Ala Íntima) */}
        <rect x={X0 - 4} y={Y0 + L_CONT - 4} width={W_LEFT + 8} height="8" fill={wallFill} stroke={wallStroke} strokeWidth="1.2" />
        {/* Preserved Cargo Double Doors at the Front (+Z) */}
        <line
          x1={X0}
          y1={Y0 + L_CONT}
          x2={X0 + W_CONT_SINGLE}
          y2={Y0 + L_CONT}
          stroke={dimColor}
          strokeWidth="2.5"
        />
        <text x={X0 + W_CONT_SINGLE * 0.5} y={Y0 + L_CONT + 16} fill={dimColor} fontSize="8" textAnchor="middle" fontWeight="600">
          PORTAS DE CARGA ORIGINAIS (2.44 × 2.90 m)
        </text>

        {/* Interior Drywall Partitions */}
        {/* Partition between Bedroom 2 and Bathrooms */}
        <rect x={X0} y={Y0 + 175} width={W_LEFT} height="6" fill={wallFill} stroke={wallStroke} strokeWidth="1" />
        {/* Partition between Bathrooms and Suite Master */}
        <rect x={X0} y={Y0 + 295} width={W_LEFT} height="6" fill={wallFill} stroke={wallStroke} strokeWidth="1" />
        {/* Dividing wall between Suite Bath and Social Bath */}
        <rect x={X0 + 115} y={Y0 + 175} width="6" height="120" fill={wallFill} stroke={wallStroke} strokeWidth="1" />
        {/* Corridor Partition */}
        <rect x={X0 + W_LEFT - 35} y={Y0 + 175} width="6" height="120" fill={wallFill} stroke={wallStroke} strokeWidth="1" />

        {/* Interior Doors with Swing Arcs */}
        {/* Door Bedroom 2 */}
        <g transform={`translate(${X0 + W_LEFT - 35}, ${Y0 + 175})`}>
          <line x1="0" y1="0" x2="-28" y2="-28" stroke={wallThick} strokeWidth="1.2" />
          <path d="M 0 -28 A 28 28 0 0 1 -28 0" fill="none" stroke={dimColor} strokeWidth="0.8" strokeDasharray="2 2" />
        </g>
        {/* Door Suite Master */}
        <g transform={`translate(${X0 + W_LEFT - 35}, ${Y0 + 295})`}>
          <line x1="0" y1="0" x2="-28" y2="28" stroke={wallThick} strokeWidth="1.2" />
          <path d="M 0 28 A 28 28 0 0 0 -28 0" fill="none" stroke={dimColor} strokeWidth="0.8" strokeDasharray="2 2" />
        </g>

        {/* Furniture in Bedrooms & Bathrooms */}
        {showFurniture && (
          <g id="intimate-furniture" opacity="0.9">
            {/* Bedroom 2 (Quarto de Hóspedes / Estúdio) */}
            <g transform={`translate(${X0 + 18}, ${Y0 + 20})`}>
              <rect x="0" y="0" width="85" height="95" rx="3" fill="#323530" stroke={wallStroke} strokeWidth="1.2" />
              <rect x="6" y="8" width="73" height="26" rx="2" fill="#585c54" />
              <text x="42" y="55" fill={subTextColor} fontSize="8" textAnchor="middle">CAMA CASAL</text>
              {/* Desk */}
              <rect x="110" y="0" width="48" height="28" rx="2" fill="#2d302a" stroke={wallStroke} strokeWidth="1" />
              <rect x="122" y="32" width="24" height="18" rx="2" fill="#3a3d36" />
              <text x="134" y="18" fill={subTextColor} fontSize="7" textAnchor="middle">ESTÚDIO</text>
            </g>

            {/* Social Bathroom */}
            <g transform={`translate(${X0 + 18}, ${Y0 + 185})`}>
              {/* Shower Box */}
              <rect x="0" y="0" width="42" height="44" fill="none" stroke={glassColor} strokeWidth="1.2" />
              <line x1="0" y1="0" x2="42" y2="44" stroke={glassColor} strokeWidth="0.8" strokeDasharray="3 3" />
              {/* Toilet & Sink */}
              <rect x="52" y="60" width="24" height="18" rx="2" fill="#444740" />
              <circle cx="22" cy="70" r="9" fill="#444740" />
            </g>

            {/* Suite Master Bathroom */}
            <g transform={`translate(${X0 + 18}, ${Y0 + 242})`}>
              {/* Shower Box */}
              <rect x="0" y="0" width="42" height="44" fill="none" stroke={glassColor} strokeWidth="1.2" />
              <line x1="0" y1="0" x2="42" y2="44" stroke={glassColor} strokeWidth="0.8" strokeDasharray="3 3" />
              {/* Toilet & Vanity */}
              <rect x="52" y="0" width="30" height="20" rx="2" fill="#444740" />
              <circle cx="67" cy="32" r="9" fill="#444740" />
            </g>

            {/* Suite Master (Suíte Principal com Closet) */}
            <g transform={`translate(${X0 + 20}, ${Y0 + 315})`}>
              {/* King Size Bed */}
              <rect x="0" y="0" width="105" height="110" rx="3" fill="#323530" stroke={wallStroke} strokeWidth="1.2" />
              <rect x="8" y="10" width="42" height="28" rx="2" fill="#585c54" />
              <rect x="55" y="10" width="42" height="28" rx="2" fill="#585c54" />
              <text x="52" y="65" fill={subTextColor} fontSize="8" textAnchor="middle">CAMA QUEEN / KING</text>
              {/* 2 Nightstands */}
              <rect x="-18" y="0" width="15" height="24" rx="2" fill="#2d302a" stroke={wallStroke} strokeWidth="1" />
              <rect x="108" y="0" width="15" height="24" rx="2" fill="#2d302a" stroke={wallStroke} strokeWidth="1" />

              {/* Wardrobe / Closet against south wall */}
              <rect x="0" y="135" width="140" height="34" rx="2" fill="#2d302a" stroke={wallStroke} strokeWidth="1" />
              <text x="70" y="156" fill={subTextColor} fontSize="8" textAnchor="middle">CLOSET EMBUTIDO</text>
            </g>
          </g>
        )}

        {/* Room Labels for Intimate Wing with background clearance */}
        <g transform={`translate(${X0 + 36}, ${Y0 + 130})`}>
          <rect x="-6" y="-12" width="156" height="32" fill={bg} opacity="0.94" rx="3" />
          <text x="0" y="0" fill={textColor} fontSize="12" fontWeight="700">QUARTO 2 / HOME OFFICE</text>
          <text x="0" y="15" fill={dimColor} fontSize="10" fontFamily="JetBrains Mono, monospace">12,9 m² · SUÍTE HÓSPEDES</text>
        </g>
        <g transform={`translate(${X0 + 26}, ${Y0 + 225})`}>
          <rect x="-6" y="-10" width="80" height="26" fill={bg} opacity="0.94" rx="2" />
          <text x="0" y="0" fill={textColor} fontSize="10" fontWeight="700">B. SOCIAL</text>
          <text x="0" y="12" fill={dimColor} fontSize="9" fontFamily="JetBrains Mono, monospace">3,8 m²</text>
        </g>
        <g transform={`translate(${X0 + 26}, ${Y0 + 280})`}>
          <rect x="-6" y="-10" width="80" height="26" fill={bg} opacity="0.94" rx="2" />
          <text x="0" y="0" fill={textColor} fontSize="10" fontWeight="700">B. SUÍTE</text>
          <text x="0" y="12" fill={dimColor} fontSize="9" fontFamily="JetBrains Mono, monospace">4,2 m²</text>
        </g>
        <g transform={`translate(${X0 + 36}, ${Y0 + 460})`}>
          <rect x="-6" y="-12" width="168" height="34" fill={bg} opacity="0.94" rx="3" />
          <text x="0" y="0" fill={textColor} fontSize="13" fontWeight="700">SUÍTE PRINCIPAL</text>
          <text x="0" y="16" fill={dimColor} fontSize="11" fontFamily="JetBrains Mono, monospace">17,5 m² · VISTA PARA O DECK</text>
        </g>

        {/* Container Module Identification Tags (positioned in the clean horizontal channel above North wall) */}
        <g transform={`translate(${X0 + 10}, ${Y0 - 18})`}>
          <rect x="-4" y="-9" width="76" height="13" fill={bg} rx="2" opacity="0.95" stroke={dimColor} strokeWidth="0.6" />
          <text fill={dimColor} fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            C01 · 40′ HC
          </text>
        </g>
        <g transform={`translate(${X0 + W_CONT_SINGLE + 10}, ${Y0 - 18})`}>
          <rect x="-4" y="-9" width="76" height="13" fill={bg} rx="2" opacity="0.95" stroke={dimColor} strokeWidth="0.6" />
          <text fill={dimColor} fontSize="8" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            C02 · 40′ HC
          </text>
        </g>
      </g>

      {/* ===================================================================== */}
      {/* 4. COTAS TÉCNICAS E DIMENSÕES (CAD DIMENSION STRINGS) */}
      {/* ===================================================================== */}
      {showDimensions && (
        <g id="dimension-strings" className="font-mono">
          {/* Helper for drawing architectural dimension lines */}
          {/* Top Overall Horizontal Dimension (17.07 m Total Width) */}
          <g transform={`translate(0, ${Y0 - 80})`}>
            <line x1={X0} y1="0" x2={X_RIGHT_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1={X0} y1="-12" x2={X0} y2="12" stroke={dimColor} strokeWidth="1" />
            <line x1={X_RIGHT_END} y1="-12" x2={X_RIGHT_END} y2="12" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_RIGHT_END) * 0.5 - 45} y="-11" width="90" height="18" fill={bg} rx="2" />
            <text x={(X0 + X_RIGHT_END) * 0.5} y="3" fill={dimColor} fontSize="13" fontWeight="700" textAnchor="middle">
              17,07 m
            </text>
          </g>

          {/* Top Partial Dimensions: Ala Íntima (4.88 m) & Ala Social (12.19 m) */}
          <g transform={`translate(0, ${Y0 - 48})`}>
            {/* 4.88 m Left */}
            <line x1={X0} y1="0" x2={X_RIGHT_START} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1={X0} y1="-8" x2={X0} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <line x1={X_RIGHT_START} y1="-8" x2={X_RIGHT_START} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X0 + X_RIGHT_START) * 0.5 - 28} y="-9" width="56" height="16" fill={bg} rx="2" />
            <text x={(X0 + X_RIGHT_START) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              4,88 m
            </text>

            {/* 12.19 m Right */}
            <line x1={X_RIGHT_START} y1="0" x2={X_RIGHT_END} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1={X_RIGHT_END} y1="-8" x2={X_RIGHT_END} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X_RIGHT_START + X_RIGHT_END) * 0.5 - 32} y="-9" width="64" height="16" fill={bg} rx="2" />
            <text x={(X_RIGHT_START + X_RIGHT_END) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              12,19 m (40′)
            </text>
          </g>

          {/* Bottom Front Dimensions (Sul): Ala Íntima (4.88 m) & Deck Suspenso (12.19 m) */}
          <g transform={`translate(0, ${Y0 + L_CONT + 35})`}>
            {/* 4.88 m Ala Íntima Frontal */}
            <line x1={X0} y1="0" x2={X_RIGHT_START} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1={X0} y1="-10" x2={X0} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_RIGHT_START} y1="-10" x2={X_RIGHT_START} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_RIGHT_START) * 0.5 - 28} y="-9" width="56" height="16" fill={bg} rx="2" />
            <text x={(X0 + X_RIGHT_START) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              4,88 m
            </text>

            {/* 12.19 m Deck Frontal */}
            <line x1={X_DECK} y1="0" x2={X_DECK + W_DECK} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1={X_DECK} y1="-10" x2={X_DECK} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_DECK + W_DECK} y1="-10" x2={X_DECK + W_DECK} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X_DECK + X_DECK + W_DECK) * 0.5 - 46} y="-10" width="92" height="18" fill={bg} rx="2" />
            <text x={(X_DECK + X_DECK + W_DECK) * 0.5} y="3" fill={dimColor} fontSize="12" fontWeight="700" textAnchor="middle">
              12,19 m (DECK)
            </text>
          </g>

          {/* Left Vertical Dimension (12.19 m Comprimento Ala Íntima) */}
          <g transform={`translate(${X0 - 40}, 0)`}>
            <line x1="0" y1={Y0} x2="0" y2={Y0 + L_CONT} stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1="-10" y1={Y0} x2="10" y2={Y0} stroke={dimColor} strokeWidth="1" />
            <line x1="-10" y1={Y0 + L_CONT} x2="10" y2={Y0 + L_CONT} stroke={dimColor} strokeWidth="1" />
            <rect x="-10" y={(Y0 + Y0 + L_CONT) * 0.5 - 32} width="20" height="64" fill={bg} rx="2" />
            <text
              x="3"
              y={(Y0 + Y0 + L_CONT) * 0.5}
              fill={dimColor}
              fontSize="12"
              fontWeight="700"
              transform={`rotate(-90 3 ${(Y0 + Y0 + L_CONT) * 0.5})`}
              textAnchor="middle"
            >
              12,19 m (40′)
            </text>
          </g>

          {/* Right Vertical Dimensions (Ala Social 4.88 m + Deck 7.34 m) */}
          <g transform={`translate(${X_RIGHT_END + 55}, 0)`}>
            {/* 4.88 m Ala Social */}
            <line x1="0" y1={Y0} x2="0" y2={Y_DECK} stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1="-8" y1={Y0} x2="8" y2={Y0} stroke={dimColor} strokeWidth="0.9" />
            <line x1="-8" y1={Y_DECK} x2="8" y2={Y_DECK} stroke={dimColor} strokeWidth="0.9" />
            <rect x="-8" y={(Y0 + Y_DECK) * 0.5 - 24} width="16" height="48" fill={bg} rx="2" />
            <text
              x="3"
              y={(Y0 + Y_DECK) * 0.5}
              fill={dimColor}
              fontSize="11"
              fontWeight="600"
              transform={`rotate(90 3 ${(Y0 + Y_DECK) * 0.5})`}
              textAnchor="middle"
            >
              4,88 m
            </text>

            {/* 7.34 m Deck Suspenso */}
            <line x1="0" y1={Y_DECK} x2="0" y2={Y_DECK + H_DECK} stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick)" markerEnd="url(#cad-tick)" />
            <line x1="-10" y1={Y_DECK} x2="10" y2={Y_DECK} stroke={dimColor} strokeWidth="1" />
            <line x1="-10" y1={Y_DECK + H_DECK} x2="10" y2={Y_DECK + H_DECK} stroke={dimColor} strokeWidth="1" />
            <rect x="-10" y={(Y_DECK + Y_DECK + H_DECK) * 0.5 - 34} width="20" height="68" fill={bg} rx="2" />
            <text
              x="3"
              y={(Y_DECK + Y_DECK + H_DECK) * 0.5}
              fill={dimColor}
              fontSize="12"
              fontWeight="700"
              transform={`rotate(90 3 ${(Y_DECK + Y_DECK + H_DECK) * 0.5})`}
              textAnchor="middle"
            >
              7,34 m (DECK)
            </text>
          </g>
        </g>
      )}

      {/* North Arrow & Compass Rosette */}
      <g transform="translate(1270, 110)">
        <circle cx="0" cy="0" r="28" fill={bg} stroke={gridColor} strokeWidth="1.2" />
        <path d="M 0 -24 L 7 12 L 0 6 L -7 12 Z" fill="#d49b4b" />
        <path d="M 0 -24 L 0 6 L -7 12 Z" fill="#b37f37" />
        <text x="0" y="-28" fill="#d49b4b" fontSize="12" fontWeight="700" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
          N
        </text>
        <text x="0" y="38" fill={subTextColor} fontSize="8" textAnchor="middle">
          NORTE
        </text>
      </g>

      {/* Architectural Title Block (Selo/Carimbo Oficial de Prancha) */}
      <g transform="translate(850, 785)">
        <rect
          x="0"
          y="0"
          width="480"
          height="115"
          fill={isPaperLight ? '#f2eee3' : '#171917'}
          stroke={isPaperLight ? '#c8c4b6' : '#2d302c'}
          strokeWidth="1.5"
        />
        <line x1="0" y1="36" x2="480" y2="36" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="0" y1="74" x2="480" y2="74" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="330" y1="0" x2="330" y2="115" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />

        {/* Project Name */}
        <text x="16" y="22" fill={textColor} fontSize="13" fontWeight="700" letterSpacing="0.8">
          RESIDÊNCIA MODULAR CONTAINER 4L
        </text>
        <text x="16" y="56" fill="#d49b4b" fontSize="12" fontWeight="600">
          ARQ-01 · PLANTA BAIXA GERAL COTADA
        </text>
        <text x="16" y="94" fill={subTextColor} fontSize="9">
          4 MÓDULOS 40′ HIGH CUBE ACOPLADOS EM L + DECK SUSPENSO (89 m²)
        </text>

        {/* Technical metadata */}
        <text x="345" y="22" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">
          ESCALA: <tspan fill={textColor} fontWeight="600">1:75</tspan>
        </text>
        <text x="345" y="54" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">
          DATA: <tspan fill={textColor} fontWeight="600">2026</tspan>
        </text>
        <text x="345" y="70" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">
          UNID: <tspan fill={textColor} fontWeight="600">METROS (m)</tspan>
        </text>
        <text x="345" y="100" fill="#d49b4b" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          PRANCHA 01/05
        </text>
      </g>
    </svg>
  );
}

// =========================================================================
// 2. ALÇADO SUL (FACHADA FRONTAL) COTADO (ARQ-02)
// View from downhill/south looking north at Deck, Stairs, and Front Container Wing.
// =========================================================================

function ElevationSouthSvg({
  bg,
  wallFill,
  wallStroke,
  wallThick = '#ffffff',
  containerLine,
  deckFill = '#231e17',
  glassColor,
  dimColor,
  levelColor,
  gridColor,
  textColor,
  subTextColor,
  terrainColor = '#8c7757',
  concreteColor = '#888',
  showDimensions,
  showGrid,
  showLevels,
  isPaperLight,
}: SheetSvgProps) {
  // SVG Canvas: 1380 × 940
  // Levels:
  // Cumeeira Telhado: Y=180 (+6.20 m)
  // Beiral Telhado: Y=235 (+5.75 m)
  // Topo Contêiner: Y=310 (+4.85 m)
  // Piso Terminado / Deck: Y=565 (+1.95 m)
  // Patamar Intermediário: Y=650 (+0.95 m)
  // Nível Referência ±0.00: Y=730 (0.00 m)
  // Sapatas na Encosta: Y=770 a 830 (-0.80 a -1.80 m)
  // Scale: ~85 px per meter.

  const X0 = 220; // Left end of Left Wing
  const W_LEFT = 230; // 4.88 m Left Wing
  const X_DECK = X0 + W_LEFT; // 450
  const W_DECK = 580; // 12.19 m Deck Suspenso
  const X_END = X_DECK + W_DECK; // 1030

  const Y_ROOF_TOP = 180;
  const Y_ROOF_EAVES = 235;
  const Y_CONT_TOP = 310;
  const Y_FLOOR = 565;
  const Y_BASE_ZERO = 730;

  return (
    <svg
      width="1380"
      height="940"
      viewBox="0 0 1380 940"
      xmlns="http://www.w3.org/2000/svg"
      className="font-sans"
      style={{ background: bg }}
    >
      <defs>
        <marker id="cad-tick-s" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <line x1="1" y1="9" x2="9" y2="1" stroke={dimColor} strokeWidth="1.8" />
        </marker>
        <pattern id="corrug-vert" width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="6" y1="0" x2="6" y2="12" stroke={containerLine} strokeWidth="1.5" />
          <line x1="12" y1="0" x2="12" y2="12" stroke={wallStroke} strokeWidth="0.8" opacity="0.4" />
        </pattern>
      </defs>

      {/* Outer Border */}
      <rect x="24" y="24" width="1332" height="892" fill="none" stroke={isPaperLight ? '#b8b4a6' : '#282b27'} strokeWidth="1.5" />

      {/* Grid Axis Markers */}
      {showGrid && (
        <g id="axes-south" opacity="0.8">
          {[
            { label: 'A', x: X0 },
            { label: 'B', x: X0 + W_LEFT * 0.5 },
            { label: 'C', x: X_DECK },
            { label: 'D', x: X_DECK + W_DECK * 0.5 },
            { label: 'E', x: X_END },
          ].map((col) => (
            <g key={col.label}>
              <line x1={col.x} y1="80" x2={col.x} y2="840" stroke={gridColor} strokeWidth="0.8" strokeDasharray="8 4 2 4" opacity="0.5" />
              <circle cx={col.x} cy="75" r="12" fill={bg} stroke={gridColor} strokeWidth="1.4" />
              <text x={col.x} y="79" fill={textColor} fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
                {col.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Natural Sloping Hillside Line (Encosta em declive 18.5°) */}
      <path
        d={`M 100 640 Q 250 670, 480 720 T 800 780 T 1150 840 L 1150 880 L 100 880 Z`}
        fill={isPaperLight ? '#ded8cc' : '#1c1e19'}
        opacity="0.7"
      />
      <path
        d={`M 80 635 Q 250 665, 480 715 T 800 775 T 1180 835`}
        fill="none"
        stroke={terrainColor}
        strokeWidth="3.5"
      />
      <text x="140" y="625" fill={terrainColor} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        PERFIL DO TERRENO NATURAL (DECLIVE 18,5°)
      </text>

      {/* Concrete Pilotis & Steel Column Foundations into Hillside */}
      <g id="pilotis-south">
        {/* Under Left Wing */}
        <rect x={X0 + 20} y="565" width="22" height="110" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
        <rect x={X0 + W_LEFT - 40} y="565" width="22" height="150" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
        {/* Under Deck Front */}
        {[X_DECK + 30, X_DECK + 190, X_DECK + 370, X_END - 30].map((px, i) => {
          const footingY = 720 + i * 36;
          return (
            <g key={`col-s-${i}`}>
              {/* Galvanized Steel Tubular Column */}
              <rect x={px - 8} y="565" width="16" height={footingY - 565} fill="#727774" stroke={wallStroke} strokeWidth="1" />
              {/* Massive Concrete Footing Block anchored into rock */}
              <rect x={px - 18} y={footingY} width="36" height="42" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
            </g>
          );
        })}
      </g>

      {/* ===================================================================== */}
      {/* Container Volumes & Facades */}
      {/* ===================================================================== */}

      {/* 1. Left Wing Frontal View (Containers #1 & #2, 4.88m wide × 2.90m high) */}
      <rect
        x={X0}
        y={Y_CONT_TOP}
        width={W_LEFT}
        height={Y_FLOOR - Y_CONT_TOP}
        fill={wallFill}
        stroke={wallStroke}
        strokeWidth="2"
      />
      <rect
        x={X0}
        y={Y_CONT_TOP}
        width={W_LEFT}
        height={Y_FLOOR - Y_CONT_TOP}
        fill="url(#corrug-vert)"
        opacity="0.6"
      />

      {/* Original Cargo Double Doors Detail */}
      {[X0 + 10, X0 + W_LEFT * 0.5 + 5].map((dx, i) => (
        <g key={`door-${i}`}>
          <rect x={dx} y={Y_CONT_TOP + 12} width={W_LEFT * 0.5 - 15} height={Y_FLOOR - Y_CONT_TOP - 24} fill="none" stroke={dimColor} strokeWidth="1.5" />
          <line x1={dx + 25} y1={Y_CONT_TOP + 12} x2={dx + 25} y2={Y_FLOOR - 12} stroke={dimColor} strokeWidth="2" />
          <line x1={dx + 65} y1={Y_CONT_TOP + 12} x2={dx + 65} y2={Y_FLOOR - 12} stroke={dimColor} strokeWidth="2" />
          <rect x={dx + 20} y={Y_CONT_TOP + 130} width="10" height="18" fill="#eae8e3" />
          <rect x={dx + 60} y={Y_CONT_TOP + 130} width="10" height="18" fill="#eae8e3" />
        </g>
      ))}

      {/* 2. Right Wing Front Facade seen behind Deck (Container #3 Sala de Estar) */}
      <rect
        x={X_DECK}
        y={Y_CONT_TOP}
        width={W_DECK}
        height={Y_FLOOR - Y_CONT_TOP}
        fill="#1e201d"
        stroke={containerLine}
        strokeWidth="1.5"
      />
      {/* Large 7.30m panoramic glass facade */}
      <rect
        x={X_DECK + 20}
        y={Y_CONT_TOP + 20}
        width={W_DECK * 0.65}
        height={Y_FLOOR - Y_CONT_TOP - 25}
        fill={glassColor}
        opacity="0.4"
        stroke={wallStroke}
        strokeWidth="1.5"
      />
      {/* Window Mullions */}
      {[0.25, 0.5, 0.75].map((frac, i) => (
        <line
          key={`mul-${i}`}
          x1={X_DECK + 20 + W_DECK * 0.65 * frac}
          y1={Y_CONT_TOP + 20}
          x2={X_DECK + 20 + W_DECK * 0.65 * frac}
          y2={Y_FLOOR - 5}
          stroke={wallStroke}
          strokeWidth="1.8"
        />
      ))}

      {/* 3. Suspended Hardwood Deck & Galvanized Steel Subframe (12.19m) */}
      <rect
        x={X_DECK}
        y={Y_FLOOR - 6}
        width={W_DECK}
        height="12"
        fill={deckFill}
        stroke={dimColor}
        strokeWidth="1.8"
      />
      {/* Steel Perimeter Beam I-Profile under Deck */}
      <rect
        x={X_DECK}
        y={Y_FLOOR + 6}
        width={W_DECK}
        height="18"
        fill="#5a605d"
        stroke={wallStroke}
        strokeWidth="1.2"
      />

      {/* Deck Railings (1.02m high cable railing system) */}
      <line
        x1={X_DECK}
        y1={Y_FLOOR - 85}
        x2={X_END}
        y2={Y_FLOOR - 85}
        stroke={wallStroke}
        strokeWidth="2.5"
      />
      {/* 5 Horizontal tension cables */}
      {[18, 34, 50, 66].map((cy) => (
        <line
          key={`cable-${cy}`}
          x1={X_DECK}
          y1={Y_FLOOR - cy}
          x2={X_END}
          y2={Y_FLOOR - cy}
          stroke={textColor}
          strokeWidth="0.8"
          opacity="0.7"
        />
      ))}
      {/* Railing Upright Posts */}
      {[0, 0.16, 0.32, 0.48, 0.64, 0.8, 1].map((f, i) => (
        <line
          key={`rpost-${i}`}
          x1={X_DECK + W_DECK * f}
          y1={Y_FLOOR - 85}
          x2={X_DECK + W_DECK * f}
          y2={Y_FLOOR - 6}
          stroke={wallStroke}
          strokeWidth="2"
        />
      ))}

      {/* Hanging Steel Stairs down to slope */}
      <g transform={`translate(${X_DECK + 25}, ${Y_FLOOR})`}>
        <line x1="0" y1="0" x2="-40" y2="120" stroke={wallStroke} strokeWidth="3" />
        <line x1="30" y1="0" x2="-10" y2="120" stroke={wallStroke} strokeWidth="3" />
        {[20, 40, 60, 80, 100].map((sy) => (
          <line key={sy} x1={-sy * 0.33} y1={sy} x2={-sy * 0.33 + 30} y2={sy} stroke={dimColor} strokeWidth="2" />
        ))}
        {/* Landing Platform */}
        <rect x="-65" y="120" width="60" height="8" fill={deckFill} stroke={dimColor} strokeWidth="1.5" />
      </g>

      {/* 4. Ventilated Double Roof System (Cobertura Ventilada) */}
      {/* Open-web Steel Trusses providing 950mm ventilation plenum */}
      <g id="roof-trusses" opacity="0.85">
        {[X0 + 10, X0 + 110, X0 + 210, X_DECK + 80, X_DECK + 240, X_DECK + 400, X_END - 10].map((tx, i) => (
          <g key={`truss-${i}`}>
            <line x1={tx} y1={Y_CONT_TOP} x2={tx} y2={Y_ROOF_EAVES} stroke={wallStroke} strokeWidth="2" />
            <line x1={tx} y1={Y_CONT_TOP} x2={tx + 50} y2={Y_ROOF_EAVES} stroke={wallStroke} strokeWidth="1" />
          </g>
        ))}
      </g>

      {/* Overhanging Metal Roof Canopy */}
      <polygon
        points={`${X0 - 40},${Y_ROOF_EAVES + 10} ${X0 + W_LEFT},${Y_ROOF_TOP} ${X_END + 40},${Y_ROOF_EAVES} ${X_END + 40},${Y_ROOF_EAVES - 12} ${X0 + W_LEFT},${Y_ROOF_TOP - 12} ${X0 - 40},${Y_ROOF_EAVES - 2}`}
        fill="#3a3d3c"
        stroke={wallThick}
        strokeWidth="1.5"
      />

      {/* Rooftop Solar Panels above Left Wing pitch */}
      <g transform={`translate(${X0 + 20}, ${Y_ROOF_TOP - 22})`}>
        <polygon points="0,18 160,2 160,-6 0,10" fill="#22374e" stroke={glassColor} strokeWidth="1.2" />
        <text x="80" y="4" fill="#6baad4" fontSize="8" fontWeight="600" textAnchor="middle" transform="rotate(-6 80 4)">
          PAINÉIS SOLARES FOTOVOLTAICOS (6x)
        </text>
      </g>

      {/* ===================================================================== */}
      {/* Cotas Verticais de Nível e Alturas (CAD Level Symbols & Dimensions) */}
      {/* ===================================================================== */}
      {showLevels && (
        <g id="level-markers" className="font-mono">
          {[
            { label: 'CUMEEIRA COBERTURA', val: '+6.20 m', y: Y_ROOF_TOP - 12 },
            { label: 'BEIRAL TELHADO', val: '+5.75 m', y: Y_ROOF_EAVES },
            { label: 'TOPO CONTÊINER HC', val: '+4.85 m', y: Y_CONT_TOP },
            { label: 'N.P.T. RESIDÊNCIA / DECK', val: '+1.95 m', y: Y_FLOOR },
            { label: 'PATAMAR ESCADA', val: '+0.95 m', y: Y_FLOOR + 85 },
            { label: 'NÍVEL REFERÊNCIA TERRENO', val: '±0.00 m', y: Y_BASE_ZERO },
            { label: 'BASE PILOTIS VALE', val: '-1.40 m', y: 840 },
          ].map((lev) => (
            <g key={lev.label} transform={`translate(${X0 - 75}, ${lev.y})`}>
              <line x1="-30" y1="0" x2="60" y2="0" stroke={levelColor} strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />
              <polygon points="0,0 -8,-7 8,-7" fill={levelColor} />
              <text x="-12" y="-3" fill={levelColor} fontSize="11" fontWeight="700" textAnchor="end">
                {lev.val}
              </text>
              <text x="-12" y="10" fill={subTextColor} fontSize="8" textAnchor="end">
                {lev.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Horizontal Dimension Strings */}
      {showDimensions && (
        <g id="south-dims" className="font-mono">
          {/* Total Width 17.07 m */}
          <g transform="translate(0, 875)">
            <line x1={X0} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-s)" markerEnd="url(#cad-tick-s)" />
            <line x1={X0} y1="-10" x2={X0} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_END} y1="-10" x2={X_END} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_END) * 0.5 - 45} y="-10" width="90" height="18" fill={bg} rx="2" />
            <text x={(X0 + X_END) * 0.5} y="4" fill={dimColor} fontSize="13" fontWeight="700" textAnchor="middle">
              17,07 m (TOTAL)
            </text>
          </g>

          {/* Partial Dimensions: 4.88 m Ala Íntima & 12.19 m Deck */}
          <g transform="translate(0, 850)">
            <line x1={X0} y1="0" x2={X_DECK} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick-s)" markerEnd="url(#cad-tick-s)" />
            <rect x={(X0 + X_DECK) * 0.5 - 28} y="-9" width="56" height="16" fill={bg} rx="2" />
            <text x={(X0 + X_DECK) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              4,88 m
            </text>

            <line x1={X_DECK} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-s)" markerEnd="url(#cad-tick-s)" />
            <rect x={(X_DECK + X_END) * 0.5 - 42} y="-9" width="84" height="16" fill={bg} rx="2" />
            <text x={(X_DECK + X_END) * 0.5} y="3" fill={dimColor} fontSize="12" fontWeight="700" textAnchor="middle">
              12,19 m (DECK)
            </text>
          </g>

          {/* Vertical Heights string on Right */}
          <g transform={`translate(${X_END + 45}, 0)`}>
            {/* Contêiner HC Height 2.90m */}
            <line x1="0" y1={Y_CONT_TOP} x2="0" y2={Y_FLOOR} stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick-s)" markerEnd="url(#cad-tick-s)" />
            <rect x="-8" y={(Y_CONT_TOP + Y_FLOOR) * 0.5 - 18} width="16" height="36" fill={bg} rx="2" />
            <text x="3" y={(Y_CONT_TOP + Y_FLOOR) * 0.5} fill={dimColor} fontSize="11" fontWeight="600" transform={`rotate(90 3 ${(Y_CONT_TOP + Y_FLOOR) * 0.5})`} textAnchor="middle">
              2,90 m (HC)
            </text>

            {/* Total Height from Ground to Roof ~6.20m */}
            <line x1="28" y1={Y_ROOF_TOP} x2="28" y2={Y_BASE_ZERO} stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-s)" markerEnd="url(#cad-tick-s)" />
            <rect x="20" y={(Y_ROOF_TOP + Y_BASE_ZERO) * 0.5 - 24} width="16" height="48" fill={bg} rx="2" />
            <text x="31" y={(Y_ROOF_TOP + Y_BASE_ZERO) * 0.5} fill={dimColor} fontSize="12" fontWeight="700" transform={`rotate(90 31 ${(Y_ROOF_TOP + Y_BASE_ZERO) * 0.5})`} textAnchor="middle">
              6,20 m TOTAL
            </text>
          </g>
        </g>
      )}

      {/* Architectural Title Block */}
      <g transform="translate(850, 785)">
        <rect x="0" y="0" width="480" height="115" fill={isPaperLight ? '#f2eee3' : '#171917'} stroke={isPaperLight ? '#c8c4b6' : '#2d302c'} strokeWidth="1.5" />
        <line x1="0" y1="36" x2="480" y2="36" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="0" y1="74" x2="480" y2="74" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="330" y1="0" x2="330" y2="115" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <text x="16" y="22" fill={textColor} fontSize="13" fontWeight="700" letterSpacing="0.8">
          RESIDÊNCIA MODULAR CONTAINER 4L
        </text>
        <text x="16" y="56" fill="#d49b4b" fontSize="12" fontWeight="600">
          ARQ-02 · ALÇADO SUL (FACHADA FRONTAL)
        </text>
        <text x="16" y="94" fill={subTextColor} fontSize="9">
          VISTA DO DECK SUSPENSO, PILOTIS NA ENCOSTA E COBERTURA VENTILADA
        </text>
        <text x="345" y="22" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">
          ESCALA: <tspan fill={textColor} fontWeight="600">1:100</tspan>
        </text>
        <text x="345" y="54" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">
          DATA: <tspan fill={textColor} fontWeight="600">2026</tspan>
        </text>
        <text x="345" y="100" fill="#d49b4b" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          PRANCHA 02/05
        </text>
      </g>
    </svg>
  );
}

// =========================================================================
// 3. ALÇADO ESTE (FACHADA LATERAL DIREITA) COTADO (ARQ-03)
// Views from east downhill slope looking at Social Wing end & 7.34m Deck cantilever.
// =========================================================================

function ElevationEastSvg({
  bg,
  wallFill,
  wallStroke,
  containerLine,
  deckFill = '#231e17',
  glassColor,
  dimColor,
  levelColor,
  gridColor,
  textColor,
  subTextColor,
  terrainColor = '#8c7757',
  concreteColor = '#888',
  showDimensions,
  showGrid,
  showLevels,
  isPaperLight,
}: SheetSvgProps) {
  // Dimension mapping:
  // Ala Social: 4.88 m wide (Contêineres #3 e #4 acoplados)
  // Deck Suspenso: 7.34 m depth
  // Total East width: 12.22 m
  const X0 = 260;
  const W_SOCIAL = 260; // 4.88 m
  const W_DECK = 390; // 7.34 m
  const X_END = X0 + W_SOCIAL + W_DECK; // 910

  const Y_ROOF_TOP = 195;
  const Y_ROOF_EAVES = 240;
  const Y_CONT_TOP = 310;
  const Y_FLOOR = 565;

  return (
    <svg width="1380" height="940" viewBox="0 0 1380 940" xmlns="http://www.w3.org/2000/svg" className="font-sans" style={{ background: bg }}>
      <defs>
        <marker id="cad-tick-e" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <line x1="1" y1="9" x2="9" y2="1" stroke={dimColor} strokeWidth="1.8" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1332" height="892" fill="none" stroke={isPaperLight ? '#b8b4a6' : '#282b27'} strokeWidth="1.5" />

      {/* Steep Downhill Slope in East Profile */}
      <path
        d={`M 140 680 Q 400 730, 700 790 T 1100 840 L 1100 880 L 140 880 Z`}
        fill={isPaperLight ? '#ded8cc' : '#1c1e19'}
        opacity="0.7"
      />
      <path d={`M 120 675 Q 400 725, 700 785 T 1120 835`} fill="none" stroke={terrainColor} strokeWidth="3.5" />
      <text x="180" y="665" fill={terrainColor} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        TERRENO ROCHOSO EM DECLIVE ACENTUADO (PONTO MAIS ÍNGREME)
      </text>

      {/* Long Concrete & Steel Pilotis (vencendo 3,5m de desnível) */}
      <g id="east-pilotis">
        {[X0 + 30, X0 + W_SOCIAL - 30, X0 + W_SOCIAL + 180, X_END - 20].map((px, i) => {
          const footingY = 700 + i * 35;
          return (
            <g key={`ep-${i}`}>
              <rect x={px - 9} y={Y_FLOOR} width="18" height={footingY - Y_FLOOR} fill="#727774" stroke={wallStroke} strokeWidth="1" />
              <rect x={px - 20} y={footingY} width="40" height="48" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
            </g>
          );
        })}
      </g>

      {/* Coupled Social Wing End Wall (4.88 m de largura corrugada com seam central) */}
      <rect x={X0} y={Y_CONT_TOP} width={W_SOCIAL} height={Y_FLOOR - Y_CONT_TOP} fill={wallFill} stroke={wallStroke} strokeWidth="2" />
      {/* Central coupling seam line */}
      <line x1={X0 + W_SOCIAL * 0.5} y1={Y_CONT_TOP} x2={X0 + W_SOCIAL * 0.5} y2={Y_FLOOR} stroke={dimColor} strokeWidth="2" strokeDasharray="4 2" />
      <g transform={`translate(${X0 + W_SOCIAL * 0.5}, ${Y_CONT_TOP - 14})`}>
        <rect x="-85" y="-10" width="170" height="15" fill={bg} rx="2" opacity="0.95" />
        <text x="0" y="2" fill={dimColor} fontSize="9" fontWeight="600" textAnchor="middle">
          JUNÇÃO ESTRUTURAL #3 + #4 (4,88 m)
        </text>
      </g>

      {/* Deck Suspenso Side Profile (7.34 m em balanço com guarda-corpo) */}
      <rect x={X0 + W_SOCIAL} y={Y_FLOOR - 6} width={W_DECK} height="12" fill={deckFill} stroke={dimColor} strokeWidth="1.8" />
      <line x1={X0 + W_SOCIAL} y1={Y_FLOOR - 85} x2={X_END} y2={Y_FLOOR - 85} stroke={wallStroke} strokeWidth="2.5" />
      {[20, 40, 60].map((cy) => (
        <line key={cy} x1={X0 + W_SOCIAL} y1={Y_FLOOR - cy} x2={X_END} y2={Y_FLOOR - cy} stroke={textColor} strokeWidth="0.8" opacity="0.6" />
      ))}
      {[0, 0.33, 0.66, 1].map((f, i) => (
        <line key={i} x1={X0 + W_SOCIAL + W_DECK * f} y1={Y_FLOOR - 85} x2={X0 + W_SOCIAL + W_DECK * f} y2={Y_FLOOR - 6} stroke={wallStroke} strokeWidth="2" />
      ))}

      {/* Roof Canopy Overhang covering Social Wing */}
      <polygon
        points={`${X0 - 30},${Y_ROOF_EAVES} ${X0 + W_SOCIAL + 20},${Y_ROOF_TOP} ${X0 + W_SOCIAL + 20},${Y_ROOF_TOP - 12} ${X0 - 30},${Y_ROOF_EAVES - 12}`}
        fill="#3a3d3c"
        stroke={wallStroke}
        strokeWidth="1.5"
      />

      {/* Dimensions with protective background rects */}
      {showDimensions && (
        <g id="east-dims" className="font-mono">
          {/* Partial Dimensions: 4.88 m & 7.34 m */}
          <g transform="translate(0, 850)">
            <line x1={X0} y1="0" x2={X0 + W_SOCIAL} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick-e)" markerEnd="url(#cad-tick-e)" />
            <line x1={X0} y1="-8" x2={X0} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <line x1={X0 + W_SOCIAL} y1="-8" x2={X0 + W_SOCIAL} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X0 + X0 + W_SOCIAL) * 0.5 - 65} y="-9" width="130" height="16" fill={bg} rx="2" />
            <text x={(X0 + X0 + W_SOCIAL) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              4,88 m (ALA SOCIAL)
            </text>

            <line x1={X0 + W_SOCIAL} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-e)" markerEnd="url(#cad-tick-e)" />
            <line x1={X_END} y1="-8" x2={X_END} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X0 + W_SOCIAL + X_END) * 0.5 - 75} y="-9" width="150" height="16" fill={bg} rx="2" />
            <text x={(X0 + W_SOCIAL + X_END) * 0.5} y="3" fill={dimColor} fontSize="12" fontWeight="700" textAnchor="middle">
              7,34 m (DECK EM BALANÇO)
            </text>
          </g>

          {/* Overall 12.22 m Total */}
          <g transform="translate(0, 875)">
            <line x1={X0} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-e)" markerEnd="url(#cad-tick-e)" />
            <line x1={X0} y1="-10" x2={X0} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_END} y1="-10" x2={X_END} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_END) * 0.5 - 45} y="-10" width="90" height="18" fill={bg} rx="2" />
            <text x={(X0 + X_END) * 0.5} y="4" fill={dimColor} fontSize="13" fontWeight="700" textAnchor="middle">
              12,22 m (TOTAL)
            </text>
          </g>
        </g>
      )}

      {/* Levels with background box clearance */}
      {showLevels && (
        <g id="east-levels" className="font-mono">
          {[
            { label: 'CUMEEIRA COBERTURA', val: '+6.20 m', y: Y_ROOF_TOP },
            { label: 'TETO CONTÊINER HC', val: '+4.85 m', y: Y_CONT_TOP },
            { label: 'N.P.T. PISO / DECK', val: '+1.95 m', y: Y_FLOOR },
          ].map((lev) => (
            <g key={lev.label} transform={`translate(${X0 - 30}, ${lev.y})`}>
              <line x1="-25" y1="0" x2="30" y2="0" stroke={levelColor} strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />
              <polygon points="0,0 -8,-7 8,-7" fill={levelColor} />
              <rect x="-120" y="-12" width="112" height="24" fill={bg} rx="2" opacity="0.94" />
              <text x="-12" y="-2" fill={levelColor} fontSize="11" fontWeight="700" textAnchor="end">
                {lev.val}
              </text>
              <text x="-12" y="9" fill={subTextColor} fontSize="8" textAnchor="end">
                {lev.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Title Block */}
      <g transform="translate(850, 785)">
        <rect x="0" y="0" width="480" height="115" fill={isPaperLight ? '#f2eee3' : '#171917'} stroke={isPaperLight ? '#c8c4b6' : '#2d302c'} strokeWidth="1.5" />
        <line x1="0" y1="36" x2="480" y2="36" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="0" y1="74" x2="480" y2="74" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="330" y1="0" x2="330" y2="115" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <text x="16" y="22" fill={textColor} fontSize="13" fontWeight="700">RESIDÊNCIA MODULAR CONTAINER 4L</text>
        <text x="16" y="56" fill="#d49b4b" fontSize="12" fontWeight="600">ARQ-03 · ALÇADO ESTE (FACHADA LATERAL DIREITA)</text>
        <text x="16" y="94" fill={subTextColor} fontSize="9">ALA SOCIAL ACOPLADA E PILOTIS NO DECLIVE ACENTUADO</text>
        <text x="345" y="22" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">ESCALA: 1:100</text>
        <text x="345" y="54" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">DATA: 2026</text>
        <text x="345" y="100" fill="#d49b4b" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">PRANCHA 03/05</text>
      </g>
    </svg>
  );
}

// =========================================================================
// 4. ALÇADO OESTE (FACHADA LATERAL ESQUERDA) COTADO (ARQ-04)
// View from uphill ridge looking at the 12.19m long Intimate Wing & Solar Panels.
// =========================================================================

function ElevationWestSvg({
  bg,
  wallFill,
  wallStroke,
  containerLine,
  glassColor,
  dimColor,
  levelColor,
  gridColor,
  textColor,
  subTextColor,
  terrainColor = '#8c7757',
  concreteColor = '#888',
  showDimensions,
  showGrid,
  showLevels,
  isPaperLight,
}: SheetSvgProps) {
  const X0 = 220;
  const L_WING = 680; // 12.19 m (40 pés)
  const X_END = X0 + L_WING;

  const Y_ROOF_TOP = 205;
  const Y_CONT_TOP = 310;
  const Y_FLOOR = 565;

  return (
    <svg width="1380" height="940" viewBox="0 0 1380 940" xmlns="http://www.w3.org/2000/svg" className="font-sans" style={{ background: bg }}>
      <defs>
        <marker id="cad-tick-w" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <line x1="1" y1="9" x2="9" y2="1" stroke={dimColor} strokeWidth="1.8" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1332" height="892" fill="none" stroke={isPaperLight ? '#b8b4a6' : '#282b27'} strokeWidth="1.5" />

      {/* Gentle Uphill Crest Terrain Profile */}
      <path d={`M 120 620 Q 500 640, 950 670 L 950 880 L 120 880 Z`} fill={isPaperLight ? '#ded8cc' : '#1c1e19'} opacity="0.7" />
      <path d={`M 100 615 Q 500 635, 980 665`} fill="none" stroke={terrainColor} strokeWidth="3.5" />
      <text x="140" y="605" fill={terrainColor} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        CRISTA DA ENCOSTA (SAPATAS CURTAS APOIADAS DIRETAMENTE NA ROCHA)
      </text>

      {/* Concrete Pad Footings directly on bedrock */}
      {[X0 + 30, X0 + 240, X0 + 450, X_END - 30].map((px, i) => (
        <rect key={i} x={px - 18} y={Y_FLOOR} width="36" height="75" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
      ))}

      {/* Full 12.19m 40ft High Cube Container Elevation */}
      <rect x={X0} y={Y_CONT_TOP} width={L_WING} height={Y_FLOOR - Y_CONT_TOP} fill={wallFill} stroke={wallStroke} strokeWidth="2" />

      {/* Window Openings along Bedroom and Bathrooms */}
      <rect x={X0 + 120} y={Y_CONT_TOP + 40} width="85" height="95" fill={glassColor} opacity="0.5" stroke={wallStroke} strokeWidth="1.2" />
      <text x={X0 + 162} y={Y_CONT_TOP + 95} fill={textColor} fontSize="9" textAnchor="middle">QUARTO 2</text>

      <rect x={X0 + 270} y={Y_CONT_TOP + 25} width="60" height="40" fill={glassColor} opacity="0.5" stroke={wallStroke} strokeWidth="1.2" />
      <text x={X0 + 300} y={Y_CONT_TOP + 50} fill={textColor} fontSize="8" textAnchor="middle">BANHO</text>

      <rect x={X0 + 440} y={Y_CONT_TOP + 40} width="110" height="110" fill={glassColor} opacity="0.5" stroke={wallStroke} strokeWidth="1.2" />
      <text x={X0 + 495} y={Y_CONT_TOP + 102} fill={textColor} fontSize="9" textAnchor="middle">SUÍTE MASTER</text>

      {/* Solar Panel Array on Roof Pitch */}
      <g transform={`translate(${X0 + 180}, ${Y_ROOF_TOP - 16})`}>
        <rect x="0" y="0" width="320" height="16" rx="2" fill="#22374e" stroke={glassColor} strokeWidth="1.2" />
        <text x="160" y="12" fill="#6baad4" fontSize="9" fontWeight="600" textAnchor="middle">PAINÉIS SOLARES FOTOVOLTAICOS</text>
      </g>

      {/* Dimension Line with clean background box */}
      {showDimensions && (
        <g id="west-dims" className="font-mono">
          <g transform="translate(0, 850)">
            <line x1={X0} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-w)" markerEnd="url(#cad-tick-w)" />
            <line x1={X0} y1="-10" x2={X0} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_END} y1="-10" x2={X_END} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_END) * 0.5 - 125} y="-10" width="250" height="18" fill={bg} rx="2" />
            <text x={(X0 + X_END) * 0.5} y="4" fill={dimColor} fontSize="13" fontWeight="700" textAnchor="middle">
              12,19 m (CONTÊINER 40′ HC ÍNTIMO)
            </text>
          </g>
        </g>
      )}

      {/* Levels with background box clearance */}
      {showLevels && (
        <g id="west-levels" className="font-mono">
          {[
            { label: 'CUMEEIRA COBERTURA', val: '+6.20 m', y: Y_ROOF_TOP },
            { label: 'TETO CONTÊINER HC', val: '+4.85 m', y: Y_CONT_TOP },
            { label: 'N.P.T. PISO', val: '+1.95 m', y: Y_FLOOR },
          ].map((lev) => (
            <g key={lev.label} transform={`translate(${X0 - 30}, ${lev.y})`}>
              <line x1="-25" y1="0" x2="30" y2="0" stroke={levelColor} strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />
              <polygon points="0,0 -8,-7 8,-7" fill={levelColor} />
              <rect x="-120" y="-12" width="112" height="24" fill={bg} rx="2" opacity="0.94" />
              <text x="-12" y="-2" fill={levelColor} fontSize="11" fontWeight="700" textAnchor="end">
                {lev.val}
              </text>
              <text x="-12" y="9" fill={subTextColor} fontSize="8" textAnchor="end">
                {lev.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Title Block */}
      <g transform="translate(850, 785)">
        <rect x="0" y="0" width="480" height="115" fill={isPaperLight ? '#f2eee3' : '#171917'} stroke={isPaperLight ? '#c8c4b6' : '#2d302c'} strokeWidth="1.5" />
        <line x1="0" y1="36" x2="480" y2="36" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="0" y1="74" x2="480" y2="74" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="330" y1="0" x2="330" y2="115" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <text x="16" y="22" fill={textColor} fontSize="13" fontWeight="700">RESIDÊNCIA MODULAR CONTAINER 4L</text>
        <text x="16" y="56" fill="#d49b4b" fontSize="12" fontWeight="600">ARQ-04 · ALÇADO OESTE (FACHADA LATERAL ESQUERDA)</text>
        <text x="16" y="94" fill={subTextColor} fontSize="9">ALA ÍNTIMA DE 12,2 M SOBRE A CRISTA DA ENCOSTA</text>
        <text x="345" y="22" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">ESCALA: 1:100</text>
        <text x="345" y="54" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">DATA: 2026</text>
        <text x="345" y="100" fill="#d49b4b" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">PRANCHA 04/05</text>
      </g>
    </svg>
  );
}

// =========================================================================
// 5. ALÇADO NORTE (FACHADA POSTERIOR) COTADO (ARQ-05)
// View from uphill rear looking south at rear Kitchen panoramic window & Intimate wing.
// =========================================================================

function ElevationNorthSvg({
  bg,
  wallFill,
  wallStroke,
  glassColor,
  dimColor,
  levelColor,
  textColor,
  subTextColor,
  terrainColor = '#8c7757',
  concreteColor = '#888',
  showDimensions,
  showLevels,
  isPaperLight,
}: SheetSvgProps) {
  const X0 = 220;
  const W_SOCIAL = 580; // 12.19 m (Ala Social)
  const W_INTIMA = 230; // 4.88 m (Ala Íntima)
  const X_END = X0 + W_SOCIAL + W_INTIMA;

  const Y_ROOF_TOP = 195;
  const Y_CONT_TOP = 310;
  const Y_FLOOR = 565;

  return (
    <svg width="1380" height="940" viewBox="0 0 1380 940" xmlns="http://www.w3.org/2000/svg" className="font-sans" style={{ background: bg }}>
      <defs>
        <marker id="cad-tick-n" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <line x1="1" y1="9" x2="9" y2="1" stroke={dimColor} strokeWidth="1.8" />
        </marker>
      </defs>
      <rect x="24" y="24" width="1332" height="892" fill="none" stroke={isPaperLight ? '#b8b4a6' : '#282b27'} strokeWidth="1.5" />

      {/* Terrain Contour behind house */}
      <path d={`M 120 630 Q 500 660, 1100 700 L 1100 880 L 120 880 Z`} fill={isPaperLight ? '#ded8cc' : '#1c1e19'} opacity="0.7" />
      <path d={`M 100 625 Q 500 655, 1120 695`} fill="none" stroke={terrainColor} strokeWidth="3.5" />
      <text x="140" y="615" fill={terrainColor} fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        TERRENO NATURAL POSTERIOR VOLTADO À MATA
      </text>

      {/* Foundations */}
      {[X0 + 30, X0 + 280, X0 + 550, X_END - 30].map((px, i) => (
        <rect key={i} x={px - 18} y={Y_FLOOR} width="36" height="85" fill={concreteColor} stroke={wallStroke} strokeWidth="1.2" />
      ))}

      {/* Rear Container Walls */}
      {/* Social Wing Rear Wall (Cozinha com grande vão panorâmico 4.59m) */}
      <rect x={X0} y={Y_CONT_TOP} width={W_SOCIAL} height={Y_FLOOR - Y_CONT_TOP} fill={wallFill} stroke={wallStroke} strokeWidth="2" />
      <rect x={X0 + 130} y={Y_CONT_TOP + 35} width="220" height="115" fill={glassColor} opacity="0.45" stroke={wallStroke} strokeWidth="1.5" />
      <g transform={`translate(${X0 + 240}, ${Y_CONT_TOP + 95})`}>
        <rect x="-135" y="-12" width="270" height="22" fill={bg} rx="3" opacity="0.95" />
        <text x="0" y="3" fill={textColor} fontSize="11" fontWeight="600" textAnchor="middle">
          VÃO PANORÂMICO DA COZINHA J01 (4,59 × 2,50 m)
        </text>
      </g>

      {/* Intimate Wing Rear Wall */}
      <rect x={X0 + W_SOCIAL} y={Y_CONT_TOP} width={W_INTIMA} height={Y_FLOOR - Y_CONT_TOP} fill={wallFill} stroke={wallStroke} strokeWidth="2" />
      <g transform={`translate(${X0 + W_SOCIAL + W_INTIMA * 0.5}, ${Y_CONT_TOP + 120})`}>
        <rect x="-80" y="-10" width="160" height="20" fill={bg} rx="2" opacity="0.95" />
        <text x="0" y="4" fill={subTextColor} fontSize="10" textAnchor="middle">
          PAREDE CEGA ÍNTIMA (4,88 m)
        </text>
      </g>

      {/* Ventilated Roof Structure */}
      <polygon
        points={`${X0 - 30},${Y_ROOF_TOP + 35} ${X_END + 30},${Y_ROOF_TOP + 20} ${X_END + 30},${Y_ROOF_TOP + 8} ${X0 - 30},${Y_ROOF_TOP + 23}`}
        fill="#3a3d3c"
        stroke={wallStroke}
        strokeWidth="1.5"
      />

      {/* Dimensions with protective background rects */}
      {showDimensions && (
        <g id="north-dims" className="font-mono">
          <g transform="translate(0, 850)">
            <line x1={X0} y1="0" x2={X0 + W_SOCIAL} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick-n)" markerEnd="url(#cad-tick-n)" />
            <line x1={X0} y1="-8" x2={X0} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <line x1={X0 + W_SOCIAL} y1="-8" x2={X0 + W_SOCIAL} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X0 + X0 + W_SOCIAL) * 0.5 - 85} y="-9" width="170" height="16" fill={bg} rx="2" />
            <text x={(X0 + X0 + W_SOCIAL) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              12,19 m (ALA COZINHA/SALA)
            </text>

            <line x1={X0 + W_SOCIAL} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.2" markerStart="url(#cad-tick-n)" markerEnd="url(#cad-tick-n)" />
            <line x1={X_END} y1="-8" x2={X_END} y2="8" stroke={dimColor} strokeWidth="0.9" />
            <rect x={(X0 + W_SOCIAL + X_END) * 0.5 - 55} y="-9" width="110" height="16" fill={bg} rx="2" />
            <text x={(X0 + W_SOCIAL + X_END) * 0.5} y="3" fill={dimColor} fontSize="11" fontWeight="600" textAnchor="middle">
              4,88 m (ALA ÍNTIMA)
            </text>
          </g>

          {/* Overall 17.07 m Total North */}
          <g transform="translate(0, 875)">
            <line x1={X0} y1="0" x2={X_END} y2="0" stroke={dimColor} strokeWidth="1.4" markerStart="url(#cad-tick-n)" markerEnd="url(#cad-tick-n)" />
            <line x1={X0} y1="-10" x2={X0} y2="10" stroke={dimColor} strokeWidth="1" />
            <line x1={X_END} y1="-10" x2={X_END} y2="10" stroke={dimColor} strokeWidth="1" />
            <rect x={(X0 + X_END) * 0.5 - 45} y="-10" width="90" height="18" fill={bg} rx="2" />
            <text x={(X0 + X_END) * 0.5} y="4" fill={dimColor} fontSize="13" fontWeight="700" textAnchor="middle">
              17,07 m (TOTAL)
            </text>
          </g>
        </g>
      )}

      {/* Levels with background box clearance */}
      {showLevels && (
        <g id="north-levels" className="font-mono">
          {[
            { label: 'CUMEEIRA COBERTURA', val: '+6.20 m', y: Y_ROOF_TOP + 20 },
            { label: 'TETO CONTÊINER HC', val: '+4.85 m', y: Y_CONT_TOP },
            { label: 'PISO TERMINADO', val: '+1.95 m', y: Y_FLOOR },
          ].map((lev) => (
            <g key={lev.label} transform={`translate(${X0 - 30}, ${lev.y})`}>
              <line x1="-25" y1="0" x2="30" y2="0" stroke={levelColor} strokeWidth="1" strokeDasharray="3 2" opacity="0.6" />
              <polygon points="0,0 -8,-7 8,-7" fill={levelColor} />
              <rect x="-120" y="-12" width="112" height="24" fill={bg} rx="2" opacity="0.94" />
              <text x="-12" y="-2" fill={levelColor} fontSize="11" fontWeight="700" textAnchor="end">
                {lev.val}
              </text>
              <text x="-12" y="9" fill={subTextColor} fontSize="8" textAnchor="end">
                {lev.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Title Block */}
      <g transform="translate(850, 785)">
        <rect x="0" y="0" width="480" height="115" fill={isPaperLight ? '#f2eee3' : '#171917'} stroke={isPaperLight ? '#c8c4b6' : '#2d302c'} strokeWidth="1.5" />
        <line x1="0" y1="36" x2="480" y2="36" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="0" y1="74" x2="480" y2="74" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <line x1="330" y1="0" x2="330" y2="115" stroke={isPaperLight ? '#dcd8cb' : '#2a2d29'} strokeWidth="1" />
        <text x="16" y="22" fill={textColor} fontSize="13" fontWeight="700">RESIDÊNCIA MODULAR CONTAINER 4L</text>
        <text x="16" y="56" fill="#d49b4b" fontSize="12" fontWeight="600">ARQ-05 · ALÇADO NORTE (FACHADA POSTERIOR)</text>
        <text x="16" y="94" fill={subTextColor} fontSize="9">FUNDO DA ALA SOCIAL E JANELA PANORÂMICA DA COZINHA</text>
        <text x="345" y="22" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">ESCALA: 1:100</text>
        <text x="345" y="54" fill={subTextColor} fontSize="9" fontFamily="JetBrains Mono, monospace">DATA: 2026</text>
        <text x="345" y="100" fill="#d49b4b" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">PRANCHA 05/05</text>
      </g>
    </svg>
  );
}
