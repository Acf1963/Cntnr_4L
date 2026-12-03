import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Pause, Play, X } from 'lucide-react';
import { ArchitecturalDossier } from './components/ArchitecturalDossier';
import { ArchitecturalDrawings } from './components/ArchitecturalDrawings';
import {
  ContainerViewport3D,
  ContainerViewport3DHandle,
} from './components/ContainerViewport3D';
import { PhotorealKeyframeStage } from './components/PhotorealKeyframeStage';
import { StudioControlsDrawer } from './components/StudioControlsDrawer';
import {
  CameraPresetId,
  DockTabId,
  DrawingSheetId,
  LIGHTING_PRESETS,
  LightingConfig,
  MaterialConfig,
  PHOTOREAL_IMAGE_PATH,
  ViewMode,
} from './types/architecture';

export default function App() {
  const viewportRef = useRef<ContainerViewport3DHandle>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [selectedDrawingSheet, setSelectedDrawingSheet] = useState<DrawingSheetId>('floor-plan');
  const [activeTab, setActiveTab] = useState<DockTabId>('camera');
  const [isControlsDrawerOpen, setIsControlsDrawerOpen] = useState(false);

  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [presetTriggerCount, setPresetTriggerCount] = useState(0);
  const [isPlayingReel, setIsPlayingReel] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);

  const [materials, setMaterials] = useState<MaterialConfig>({
    containerFinish: 'charcoal',
    roofSoffit: 'aluminum',
    railingStyle: 'cable',
    pilotiMaterial: 'concrete',
  });

  const [lighting, setLighting] = useState<LightingConfig>(() => {
    const golden = LIGHTING_PRESETS['golden-hour'];
    return {
      preset: 'golden-hour',
      sunAzimuth: golden.sunAzimuth,
      sunElevation: golden.sunElevation,
      interiorGlow: golden.interiorGlow,
    };
  });

  const [explodeAmount, setExplodeAmount] = useState(0);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H' || e.key === 'c' || e.key === 'C') {
        setIsControlsDrawerOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsControlsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectPreset = useCallback((id: CameraPresetId) => {
    setIsPlayingReel(false);
    setViewMode((prev) => (prev === 'photoreal' ? '3d' : prev));
    setActivePreset(id);
    setPresetTriggerCount((c) => c + 1);
  }, []);

  const handleUserInteract = useCallback(() => {
    setIsPlayingReel(false);
  }, []);

  const handleExportKeyframe = useCallback(async () => {
    if (viewMode === 'photoreal') {
      try {
        const res = await fetch(PHOTOREAL_IMAGE_PATH);
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = 'container-4l-fotorreal.jpg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(objectUrl);
      } catch {
        return;
      }
    } else {
      const url = viewportRef.current?.captureKeyframeDataUrl() ?? null;
      if (!url) return;
      const link = document.createElement('a');
      link.href = url;
      link.download = 'container-4l-quadro.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setExportNotice('Quadro-chave exportado');
    window.setTimeout(() => setExportNotice(null), 2400);
  }, [viewMode]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const jumpToViewport = (mode?: ViewMode) => {
    if (mode) setViewMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#121311] text-[#eae8e3]">
      <header className="sticky top-0 z-40 h-14 bg-[#141513] border-b border-white/10 px-6 flex items-center justify-between gap-8">
        <a
          href="#viewport"
          onClick={(e) => {
            e.preventDefault();
            jumpToViewport();
          }}
          className="font-display text-lg font-semibold tracking-tight text-[#eae8e3] whitespace-nowrap shrink-0"
        >
          Container 4L
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#a09d95]">
          <button
            type="button"
            onClick={() => jumpToViewport('3d')}
            className={`hover:text-[#eae8e3] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === '3d' ? 'text-[#eae8e3] underline underline-offset-4 decoration-[#d49b4b]' : ''
            }`}
          >
            Modelo 3D
          </button>
          <button
            type="button"
            onClick={() => jumpToViewport('photoreal')}
            className={`hover:text-[#eae8e3] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'photoreal' ? 'text-[#eae8e3] underline underline-offset-4 decoration-[#d49b4b]' : ''
            }`}
          >
            Fotorrealista
          </button>
          <button
            type="button"
            onClick={() => jumpToViewport('drawings')}
            className={`hover:text-[#eae8e3] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'drawings' ? 'text-[#eae8e3] underline underline-offset-4 decoration-[#d49b4b]' : ''
            }`}
          >
            Plantas & Alçados
          </button>
          <a
            href="#materials"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('materials');
            }}
            className="hover:text-[#eae8e3] transition-colors whitespace-nowrap shrink-0"
          >
            Materiais
          </a>
          <a
            href="#specifications"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('specifications');
            }}
            className="hover:text-[#eae8e3] transition-colors whitespace-nowrap shrink-0"
          >
            Especificações
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsPlayingReel((prev) => !prev)}
            className={`hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isPlayingReel
                ? 'bg-[#eae8e3] text-[#121311]'
                : 'bg-[#d49b4b] hover:bg-[#dfa95b] text-[#121311]'
            }`}
          >
            {isPlayingReel ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pausar Câmera</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Tour da Câmera</span>
              </>
            )}
          </button>

          {/* Sandwich Menu Button for Studio Controls */}
          <button
            type="button"
            onClick={() => setIsControlsDrawerOpen((prev) => !prev)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
              isControlsDrawerOpen
                ? 'bg-[#d49b4b] text-[#121311] border-[#d49b4b]'
                : 'bg-[#1e201c] hover:bg-[#252822] text-[#eae8e3] border-white/12 hover:border-[#d49b4b]/50'
            }`}
            title="Abrir Controles do Estúdio (Menu Sanduíche)"
          >
            {isControlsDrawerOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4 text-[#d49b4b]" />
            )}
            <span>Controles</span>
          </button>
        </div>
      </header>

      <main
        id="viewport"
        className="relative w-full h-[calc(100vh-56px)] min-h-[580px] overflow-hidden"
      >
        {viewMode === 'drawings' ? (
          <ArchitecturalDrawings
            initialSheet={selectedDrawingSheet}
            onClose={() => setViewMode('3d')}
          />
        ) : (
          <>
            {viewMode !== 'photoreal' && (
              <ContainerViewport3D
                ref={viewportRef}
                materials={materials}
                lighting={lighting}
                explodeAmount={explodeAmount}
                activePreset={activePreset}
                presetTriggerCount={presetTriggerCount}
                isPlayingReel={isPlayingReel}
                onUserInteract={handleUserInteract}
              />
            )}

            {viewMode !== '3d' && (
              <PhotorealKeyframeStage
                mode={viewMode === 'split' ? 'split' : 'photoreal'}
                isPlayingReel={isPlayingReel}
                showHotspots={showHotspots}
                onToggleHotspots={() => setShowHotspots((s) => !s)}
              />
            )}

            {exportNotice && (
              <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-[#161715]/95 border border-[#d49b4b]/50 text-xs font-medium text-[#eae8e3] shadow-lg">
                {exportNotice}
              </div>
            )}
          </>
        )}

        {/* Slide-out Sandwich Menu Drawer for Studio Controls */}
        <StudioControlsDrawer
          isOpen={isControlsDrawerOpen}
          onClose={() => setIsControlsDrawerOpen(false)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          viewMode={viewMode}
          onChangeViewMode={(mode) => {
            setViewMode(mode);
            if (mode === 'drawings') {
              setIsControlsDrawerOpen(false);
            }
          }}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          materials={materials}
          onChangeMaterials={setMaterials}
          lighting={lighting}
          onChangeLighting={setLighting}
          explodeAmount={explodeAmount}
          onChangeExplode={setExplodeAmount}
          onExportKeyframe={handleExportKeyframe}
          isPlayingReel={isPlayingReel}
          onTogglePlayReel={() => setIsPlayingReel((prev) => !prev)}
        />
      </main>

      <ArchitecturalDossier
        materials={materials}
        onChangeMaterials={setMaterials}
        onJumpToViewport={() => jumpToViewport('3d')}
        onJumpToDrawings={(sheetId) => {
          if (sheetId) setSelectedDrawingSheet(sheetId);
          jumpToViewport('drawings');
        }}
      />
    </div>
  );
}
