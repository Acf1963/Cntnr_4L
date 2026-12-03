import {
  Camera,
  Download,
  Eye,
  Layers,
  Palette,
  Sun,
  X,
  Play,
  Pause,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  CONTAINER_FINISHES,
  ContainerFinishId,
  DockTabId,
  LIGHTING_PRESETS,
  LightingConfig,
  LightingPresetId,
  MaterialConfig,
  PILOTI_MATERIALS,
  PilotiMaterialId,
  RAILING_STYLES,
  RailingStyleId,
  ROOF_SOFFITS,
  RoofSoffitId,
  ViewMode,
} from '../types/architecture';

interface StudioControlsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: DockTabId;
  onSelectTab: (tab: DockTabId) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  activePreset: CameraPresetId;
  onSelectPreset: (id: CameraPresetId) => void;
  materials: MaterialConfig;
  onChangeMaterials: (next: MaterialConfig) => void;
  lighting: LightingConfig;
  onChangeLighting: (next: LightingConfig) => void;
  explodeAmount: number;
  onChangeExplode: (val: number) => void;
  onExportKeyframe: () => void;
  isPlayingReel: boolean;
  onTogglePlayReel: () => void;
}

const TABS: { id: DockTabId; label: string; icon: typeof Camera }[] = [
  { id: 'camera', label: 'Câmera', icon: Camera },
  { id: 'materials', label: 'Materiais', icon: Palette },
  { id: 'lighting', label: 'Sol & Clima', icon: Sun },
  { id: 'layers', label: 'Estrutura', icon: Layers },
];

export function StudioControlsDrawer({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  viewMode,
  onChangeViewMode,
  activePreset,
  onSelectPreset,
  materials,
  onChangeMaterials,
  lighting,
  onChangeLighting,
  explodeAmount,
  onChangeExplode,
  onExportKeyframe,
  isPlayingReel,
  onTogglePlayReel,
}: StudioControlsDrawerProps) {
  const applyLightingPreset = (presetId: LightingPresetId) => {
    const p = LIGHTING_PRESETS[presetId];
    onChangeLighting({
      preset: presetId,
      sunAzimuth: p.sunAzimuth,
      sunElevation: p.sunElevation,
      interiorGlow: p.interiorGlow,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Drawer Panel */}
      <aside
        className="relative z-10 w-full max-w-md h-full bg-[#161715] border-l border-white/12 shadow-2xl flex flex-col overflow-hidden text-[#eae8e3] animate-in slide-in-from-right duration-250 ease-out"
        role="dialog"
        aria-label="Painel de Controles do Estúdio"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0 bg-[#141513]">
          <div>
            <span className="text-[11px] font-mono text-[#d49b4b] uppercase tracking-wider font-semibold">
              Painel de Controles
            </span>
            <h2 className="text-base font-semibold text-[#eae8e3]">
              Estúdio Container 4L
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#a09d95] hover:text-[#eae8e3] hover:bg-white/8 transition-colors cursor-pointer"
            title="Fechar menu (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Mode Quick Switcher */}
        <div className="p-4 border-b border-white/8 bg-[#181a17] shrink-0">
          <p className="text-[11px] font-mono text-[#a09d95] uppercase tracking-wider mb-2">
            Modo de Visualização
          </p>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0f100e] border border-white/8">
            {(
              [
                { id: '3d', label: 'Modelo 3D' },
                { id: 'photoreal', label: 'Fotorrealista' },
                { id: 'split', label: 'Comparar Split' },
                { id: 'drawings', label: 'Plantas & Alçados' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeViewMode(m.id)}
                className={`px-3 py-2 rounded-md text-xs font-medium transition-all text-center cursor-pointer ${
                  viewMode === m.id
                    ? 'bg-[#d49b4b] text-[#121311] font-semibold shadow-sm'
                    : 'text-[#a09d95] hover:text-[#eae8e3] hover:bg-white/5'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center px-4 py-2 border-b border-white/8 bg-[#141513] gap-1 shrink-0 overflow-x-auto scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white/12 text-[#eae8e3] font-semibold border border-white/10'
                    : 'text-[#a09d95] hover:text-[#eae8e3] hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#d49b4b]' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB: CÂMERA */}
          {activeTab === 'camera' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#eae8e3]">
                    Enquadramentos Arquitetônicos
                  </h3>
                  <p className="text-xs text-[#a09d95]">
                    Perspectivas calibradas da residência na encosta
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onTogglePlayReel}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isPlayingReel
                      ? 'bg-[#eae8e3] text-[#121311]'
                      : 'bg-[#d49b4b] hover:bg-[#dfa95b] text-[#121311]'
                  }`}
                >
                  {isPlayingReel ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Tour Automático</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {CAMERA_PRESETS.map((preset) => {
                  const active = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#d49b4b] bg-[#d49b4b]/12 shadow-sm'
                          : 'border-white/8 bg-[#1a1c19] hover:border-white/20 hover:bg-[#20221e]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${active ? 'text-[#d49b4b]' : 'text-[#eae8e3]'}`}>
                          {preset.label}
                        </span>
                        {active && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#d49b4b] text-[#121311] font-semibold">
                            ATIVO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#a09d95] mt-1 font-mono">
                        {preset.focalNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: MATERIAIS */}
          {activeTab === 'materials' && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-mono uppercase text-[#a09d95] tracking-wider block mb-2">
                  Aço dos Contêineres (Corrugado)
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(CONTAINER_FINISHES) as ContainerFinishId[]).map((id) => {
                    const item = CONTAINER_FINISHES[id];
                    const selected = materials.containerFinish === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onChangeMaterials({ ...materials, containerFinish: id })
                        }
                        className={`flex items-center justify-between p-3 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#d49b4b] bg-[#d49b4b]/12 text-[#eae8e3]'
                            : 'border-white/8 bg-[#1a1c19] text-[#a09d95] hover:text-[#eae8e3] hover:bg-[#20221e]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: item.hex }}
                          />
                          <span className="text-sm font-medium">{item.label}</span>
                        </div>
                        {selected && (
                          <span className="text-xs text-[#d49b4b] font-mono">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-[#a09d95] tracking-wider block mb-2">
                  Forro da Cobertura Ventilada
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(ROOF_SOFFITS) as RoofSoffitId[]).map((id) => {
                    const item = ROOF_SOFFITS[id];
                    const selected = materials.roofSoffit === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeMaterials({ ...materials, roofSoffit: id })}
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#d49b4b] bg-[#d49b4b]/12 text-[#eae8e3]'
                            : 'border-white/8 bg-[#1a1c19] text-[#a09d95] hover:text-[#eae8e3]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                          style={{ backgroundColor: item.hex }}
                        />
                        <span className="text-xs font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-[#a09d95] tracking-wider block mb-2">
                  Guarda-Corpo do Deck (12,2 m)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(RAILING_STYLES) as RailingStyleId[]).map((id) => {
                    const selected = materials.railingStyle === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onChangeMaterials({ ...materials, railingStyle: id })
                        }
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#d49b4b] bg-[#d49b4b]/12 text-[#eae8e3]'
                            : 'border-white/8 bg-[#1a1c19] text-[#a09d95] hover:text-[#eae8e3]'
                        }`}
                      >
                        <span className="text-xs font-medium block">
                          {id === 'cable' ? 'Cabos de Aço' : 'Vidro Incolor'}
                        </span>
                        <span className="text-[10px] text-[#a09d95] block mt-0.5">
                          {id === 'cable' ? 'Montantes Escuros' : 'Extra-Clear'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase text-[#a09d95] tracking-wider block mb-2">
                  Pilotis e Pilares de Fundação
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(PILOTI_MATERIALS) as PilotiMaterialId[]).map((id) => {
                    const item = PILOTI_MATERIALS[id];
                    const selected = materials.pilotiMaterial === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onChangeMaterials({ ...materials, pilotiMaterial: id })
                        }
                        className={`flex items-center gap-2 p-3 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#d49b4b] bg-[#d49b4b]/12 text-[#eae8e3]'
                            : 'border-white/8 bg-[#1a1c19] text-[#a09d95] hover:text-[#eae8e3]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                          style={{ backgroundColor: item.hex }}
                        />
                        <span className="text-xs font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SOL & CLIMA */}
          {activeTab === 'lighting' && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-mono uppercase text-[#a09d95] tracking-wider block mb-2">
                  Presets de Luz Natural
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((id) => {
                    const preset = LIGHTING_PRESETS[id];
                    const selected = lighting.preset === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => applyLightingPreset(id)}
                        className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between ${
                          selected
                            ? 'border-[#d49b4b] bg-[#d49b4b]/12 text-[#eae8e3]'
                            : 'border-white/8 bg-[#1a1c19] text-[#a09d95] hover:text-[#eae8e3]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-[#eae8e3]">{preset.label}</p>
                          <p className="text-xs text-[#a09d95] font-mono mt-0.5">
                            Azimute {preset.sunAzimuth}° · Elevação {preset.sunElevation}°
                          </p>
                        </div>
                        {selected && (
                          <span className="text-xs font-mono text-[#d49b4b]">ATIVO</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/8">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#a09d95]">Azimute Solar</span>
                    <span className="font-mono text-[#eae8e3]">{lighting.sunAzimuth}°</span>
                  </div>
                  <input
                    type="range"
                    min={90}
                    max={300}
                    value={lighting.sunAzimuth}
                    onChange={(e) =>
                      onChangeLighting({
                        ...lighting,
                        sunAzimuth: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#d49b4b] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#a09d95]">Elevação do Sol</span>
                    <span className="font-mono text-[#eae8e3]">{lighting.sunElevation}°</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={75}
                    value={lighting.sunElevation}
                    onChange={(e) =>
                      onChangeLighting({
                        ...lighting,
                        sunElevation: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#d49b4b] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#a09d95]">Luzes Internas Quentes</span>
                    <span className="font-mono text-[#eae8e3]">
                      {Math.round(lighting.interiorGlow * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={lighting.interiorGlow}
                    onChange={(e) =>
                      onChangeLighting({
                        ...lighting,
                        interiorGlow: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#d49b4b] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: ESTRUTURA & EXPLOSÃO */}
          {activeTab === 'layers' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-[#eae8e3]">
                    Explosão Construtiva por Camadas
                  </h3>
                  <span className="font-mono text-xs text-[#d49b4b] px-2 py-0.5 rounded bg-[#d49b4b]/15">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>
                <p className="text-xs text-[#a09d95] leading-relaxed mb-4">
                  Separa verticalmente a cobertura ventilada, os contêineres acoplados, o deck suspenso e as fundações nos pilotis.
                </p>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeAmount}
                  onChange={(e) => onChangeExplode(Number(e.target.value))}
                  className="w-full accent-[#d49b4b] cursor-pointer"
                />

                <div className="flex justify-between text-[11px] font-mono text-[#7e827a] mt-1.5">
                  <span>Montado (0%)</span>
                  <span>Explodido (100%)</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#1a1c19] border border-white/8 space-y-2.5">
                <p className="text-xs font-semibold text-[#eae8e3]">
                  Camadas da Residência:
                </p>
                <div className="text-xs space-y-1.5 text-[#a09d95]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#d49b4b]"></span>
                    <span>Cobertura Ventilada com Treliças e Painéis Solares</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-white/70"></span>
                    <span>Contêineres Superiores (#1, #2 Ala Íntima e #3 Sala de Estar)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                    <span>Deck Suspenso (12,2 × 7,3 m) e Escada Metálica</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <span>Contêiner Acoplado #4 (Cozinha & Jantar)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-stone-500"></span>
                    <span>Encosta Natural e 18 Pilotis de Fundação</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-5 border-t border-white/10 bg-[#141513] shrink-0 flex items-center gap-3">
          <button
            type="button"
            onClick={onExportKeyframe}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#222420] hover:bg-[#2d302a] text-[#eae8e3] border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#d49b4b]" />
            <span>Exportar Imagem do Quadro</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
