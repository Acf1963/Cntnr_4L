import {
  CONTAINER_FINISHES,
  DrawingSheetId,
  MATERIAL_SCHEDULE,
  MaterialConfig,
  PILOTI_MATERIALS,
  ROOF_SOFFITS,
  TECHNICAL_METRICS,
} from '../types/architecture';

interface ArchitecturalDossierProps {
  materials: MaterialConfig;
  onChangeMaterials: (next: MaterialConfig) => void;
  onJumpToViewport: () => void;
  onJumpToDrawings?: (sheetId?: DrawingSheetId) => void;
}

export function ArchitecturalDossier({
  materials,
  onChangeMaterials,
  onJumpToViewport,
  onJumpToDrawings,
}: ArchitecturalDossierProps) {
  const applyMaterialRow = (id: string) => {
    if (id === 'steel-shell') {
      const next =
        materials.containerFinish === 'charcoal' ? 'olive-gray' : 'charcoal';
      onChangeMaterials({ ...materials, containerFinish: next });
    } else if (id === 'roof') {
      const next = materials.roofSoffit === 'aluminum' ? 'timber' : 'aluminum';
      onChangeMaterials({ ...materials, roofSoffit: next });
    } else if (id === 'deck') {
      const next = materials.railingStyle === 'cable' ? 'glass' : 'cable';
      onChangeMaterials({ ...materials, railingStyle: next });
    } else if (id === 'pilotis') {
      const next =
        materials.pilotiMaterial === 'concrete' ? 'galvanized' : 'concrete';
      onChangeMaterials({ ...materials, pilotiMaterial: next });
    }
    onJumpToViewport();
  };

  return (
    <div className="bg-[#121311] border-t border-white/8">
      <section
        id="specifications"
        className="max-w-6xl mx-auto px-6 py-16 md:py-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#d49b4b] mb-2">
              Especificação Arquitetônica
            </p>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#eae8e3] text-balance">
              Quatro módulos High Cube acoplados em L sobre pilotis na encosta
            </h2>
            <p className="text-sm md:text-base text-[#a09d95] leading-relaxed mt-3">
              O Container 4L combina quatro contêineres de 40 pés em dois pares
              acoplados lateralmente: dois módulos na ala social formam uma ampla
              sala de estar e cozinha integrada com 4,88 m de largura sobre pilotis
              de concreto, enquanto outros dois compõem a ala íntima voltada ao deck.
            </p>
          </div>
          <div className="text-xs text-[#a09d95] whitespace-nowrap">
            <span>Volumetria em L</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>Cobertura Ventilada</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>Vidros Extra-Clear</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 py-8 border-b border-white/10">
          {TECHNICAL_METRICS.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="text-xs text-[#a09d95]">{item.label}</p>
              <p className="text-xl font-semibold text-[#eae8e3] font-mono-tabular">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pranchas Técnicas Cotadas: Planta Baixa e Alçados */}
      <section id="drawings" className="max-w-6xl mx-auto px-6 pb-16 md:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#d49b4b] mb-2">
              Desenhos Técnicos Arquitetônicos
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#eae8e3]">
              Planta Baixa Cotada e Alçados Completos
            </h2>
          </div>
          {onJumpToDrawings && (
            <button
              type="button"
              onClick={() => onJumpToDrawings()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#d49b4b] hover:bg-[#dfa95b] text-[#121311] text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>Abrir Estúdio de Pranchas CAD</span>
              <span>→</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[#161715] border border-white/8 hover:border-[#d49b4b]/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#d49b4b]/20 text-[#d49b4b]">
                  ARQ-01 · ESCALA 1:75
                </span>
                <span className="text-xs text-[#a09d95]">Nível +1.95 m</span>
              </div>
              <h3 className="text-lg font-semibold text-[#eae8e3]">
                Planta Baixa Geral Cotada
              </h3>
              <p className="text-xs text-[#a09d95] leading-relaxed">
                Distribuição dos 4 módulos de 40′ HC: Ala íntima (Suíte Principal 18,6 m² e Suíte 2 14,8 m² com WCs privativos e closets embutidos), Ala social acoplada de 4,88 m (Sala 31,3 m², Cozinha/Ilha 23,9 m²) e Deck suspenso de 89,5 m² com cotas parciais e totais (17,07 × 12,19 m).
              </p>
            </div>
            {onJumpToDrawings && (
              <button
                type="button"
                onClick={() => onJumpToDrawings('floor-plan')}
                className="mt-6 text-xs font-medium text-[#d49b4b] hover:underline cursor-pointer text-left"
              >
                Visualizar Planta Baixa no Estúdio →
              </button>
            )}
          </div>

          <div className="p-6 rounded-xl bg-[#161715] border border-white/8 hover:border-[#d49b4b]/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-[#eae8e3]">
                  ARQ-02 · ESCALA 1:100
                </span>
                <span className="text-xs text-[#a09d95]">Fachada Frontal</span>
              </div>
              <h3 className="text-lg font-semibold text-[#eae8e3]">
                Alçado Sul (Frontal) Cotado
              </h3>
              <p className="text-xs text-[#a09d95] leading-relaxed">
                Vista a partir do vale: deck suspenso de 12,19 m em perfil I com guarda-corpos, escada metálica descendo a encosta, portas originais de contêiner e cotas de nível (+0.00m a +6.20m na cumeeira).
              </p>
            </div>
            {onJumpToDrawings && (
              <button
                type="button"
                onClick={() => onJumpToDrawings('elevation-south')}
                className="mt-6 text-xs font-medium text-[#d49b4b] hover:underline cursor-pointer text-left"
              >
                Visualizar Alçado Sul no Estúdio →
              </button>
            )}
          </div>

          <div className="p-6 rounded-xl bg-[#161715] border border-white/8 hover:border-[#d49b4b]/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-[#eae8e3]">
                  ARQ-03 · ESCALA 1:100
                </span>
                <span className="text-xs text-[#a09d95]">Fachada Direita</span>
              </div>
              <h3 className="text-lg font-semibold text-[#eae8e3]">
                Alçado Este (Direito) Cotado
              </h3>
              <p className="text-xs text-[#a09d95] leading-relaxed">
                Perfil transversal da ala social acoplada (4,88 m) e balanço do deck (7,34 m), destacando os pilotis esbeltos ancorados no declive acentuado de 18,5°.
              </p>
            </div>
            {onJumpToDrawings && (
              <button
                type="button"
                onClick={() => onJumpToDrawings('elevation-east')}
                className="mt-6 text-xs font-medium text-[#d49b4b] hover:underline cursor-pointer text-left"
              >
                Visualizar Alçado Este no Estúdio →
              </button>
            )}
          </div>

          <div className="p-6 rounded-xl bg-[#161715] border border-white/8 hover:border-[#d49b4b]/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-[#eae8e3]">
                  ARQ-04 · ESCALA 1:100
                </span>
                <span className="text-xs text-[#a09d95]">Fachada Esquerda</span>
              </div>
              <h3 className="text-lg font-semibold text-[#eae8e3]">
                Alçado Oeste (Esquerdo) Cotado
              </h3>
              <p className="text-xs text-[#a09d95] leading-relaxed">
                Extensão longitudinal de 12,19 m da ala íntima repousando sobre a crista da encosta, aberturas envidraçadas e painéis solares fotovoltaicos sobre a cobertura ventilada.
              </p>
            </div>
            {onJumpToDrawings && (
              <button
                type="button"
                onClick={() => onJumpToDrawings('elevation-west')}
                className="mt-6 text-xs font-medium text-[#d49b4b] hover:underline cursor-pointer text-left"
              >
                Visualizar Alçado Oeste no Estúdio →
              </button>
            )}
          </div>

          <div className="p-6 rounded-xl bg-[#161715] border border-white/8 hover:border-[#d49b4b]/50 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-[#eae8e3]">
                  ARQ-05 · ESCALA 1:100
                </span>
                <span className="text-xs text-[#a09d95]">Fachada Posterior</span>
              </div>
              <h3 className="text-lg font-semibold text-[#eae8e3]">
                Alçado Norte (Posterior) Cotado
              </h3>
              <p className="text-xs text-[#a09d95] leading-relaxed">
                Vista de fundos da casa voltada à encosta florestada, vão envidraçado panorâmico da cozinha (4,59 m) e treliças de ventilação térmica.
              </p>
            </div>
            {onJumpToDrawings && (
              <button
                type="button"
                onClick={() => onJumpToDrawings('elevation-north')}
                className="mt-6 text-xs font-medium text-[#d49b4b] hover:underline cursor-pointer text-left"
              >
                Visualizar Alçado Norte no Estúdio →
              </button>
            )}
          </div>
        </div>
      </section>

      <section id="materials" className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#d49b4b] mb-2">
              Paleta de Materiais
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#eae8e3]">
              Materiais arquitetônicos realistas e acabamentos
            </h2>
          </div>
          <div className="text-xs text-[#a09d95]">
            <span>Aço Ativo: {CONTAINER_FINISHES[materials.containerFinish].label}</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>Forro: {ROOF_SOFFITS[materials.roofSoffit].label}</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span>Pilotis: {PILOTI_MATERIALS[materials.pilotiMaterial].label}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MATERIAL_SCHEDULE.map((spec) => {
            const isInteractive = ['steel-shell', 'roof', 'deck', 'pilotis'].includes(
              spec.id
            );
            return (
              <div
                key={spec.id}
                className="flex flex-col justify-between p-6 rounded-xl bg-[#181916] border border-white/8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-5 h-5 rounded border border-white/20 shrink-0"
                        style={{ backgroundColor: spec.swatchHex }}
                      />
                      <h3 className="text-base font-semibold text-[#eae8e3]">
                        {spec.element}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-[#d49b4b] mb-2">
                    {spec.finish}
                  </p>
                  <p className="text-sm text-[#a09d95] leading-relaxed mb-3">
                    {spec.specification}
                  </p>
                  <p className="text-xs text-[#85827a] leading-relaxed">
                    {spec.notes}
                  </p>
                </div>

                {isInteractive && (
                  <div className="pt-5 mt-5 border-t border-white/8">
                    <button
                      type="button"
                      onClick={() => applyMaterialRow(spec.id)}
                      className="text-xs font-medium text-[#eae8e3] hover:text-[#d49b4b] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Alternar Acabamento no 3D →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-white/8 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#85827a]">
          <span>Container 4L · Residência Modular em Encosta</span>
          <span>Quatro Contêineres 40′ High Cube · Visualização em Luz de Fim de Tarde</span>
        </div>
      </footer>
    </div>
  );
}
