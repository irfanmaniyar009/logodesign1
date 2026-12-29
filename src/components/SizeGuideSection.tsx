import React from 'react';
import { ArrowRight, Check, Maximize2, Printer } from 'lucide-react';
import { INK_COLORS, STAMP_SIZE_PRESETS } from '../data/iconsAndFonts';
import { StampSizePreset } from '../types';

interface SizeGuideSectionProps {
  activeSizeId: string;
  onSelectSizeForStudio: (preset: StampSizePreset) => void;
}

export const SizeGuideSection: React.FC<SizeGuideSectionProps> = ({
  activeSizeId,
  onSelectSizeForStudio
}) => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            SIGNLOGO.IN · FLASH STAMP DIMENSIONS &amp; MACHINE SPECS
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-950 mt-1">
            Physical Stamp Size Guide
          </h1>
          <p className="text-sm text-zinc-600 mt-1 max-w-2xl">
            Every flash stamp exposes only your selected flat artwork or text in a single ink color. Pick your physical mount size below to open the studio pre-calibrated to exact centimeter proportions.
          </p>
        </div>

        <div className="text-xs font-mono text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg px-3.5 py-2 tabular-nums">
          Scale: 1 cm = 10 mm · Zero Shading · 1-Color Ink
        </div>
      </div>

      {/* Size Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {STAMP_SIZE_PRESETS.map((preset) => {
          const isCurrent = preset.id === activeSizeId;
          const maxDim = 5;
          const boxW = Math.round((preset.widthCm / maxDim) * 120);
          const boxH = Math.round((preset.heightCm / maxDim) * 120);

          const shapeClass =
            preset.shape === 'circle'
              ? 'rounded-full'
              : preset.shape === 'oval'
              ? 'rounded-[999px]'
              : preset.shape === 'square'
              ? 'rounded-lg'
              : 'rounded-md';

          return (
            <div
              key={preset.id}
              className={`bg-white rounded-xl p-5 border flex flex-col justify-between transition-colors ${
                isCurrent ? 'border-zinc-950 ring-1 ring-zinc-950' : 'border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold text-zinc-950 tabular-nums">
                    {preset.shortLabel}
                  </span>
                  <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                    {preset.category}
                  </span>
                </div>

                {/* Proportional Footprint Diagram */}
                <div className="h-32 bg-zinc-50 rounded-lg border border-zinc-200/80 flex items-center justify-center mb-4">
                  <div
                    className={`border-2 border-zinc-950 bg-white flex items-center justify-center text-[10px] font-mono font-bold text-zinc-700 tabular-nums ${shapeClass}`}
                    style={{
                      width: `${Math.max(44, boxW)}px`,
                      height: `${Math.max(24, boxH)}px`
                    }}
                  >
                    {preset.widthCm}×{preset.heightCm}
                  </div>
                </div>

                <h3 className="text-sm font-bold text-zinc-950">{preset.label}</h3>
                <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-zinc-100 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                  <span>Dimensions</span>
                  <span className="font-mono text-zinc-900">
                    {Math.round(preset.widthCm * 10)} × {Math.round(preset.heightCm * 10)} mm
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                  <span>Recommended</span>
                  <span className="font-semibold text-zinc-900">Up to {preset.maxRecommendedLines} lines</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSizeForStudio(preset)}
                  className="w-full py-2 px-3 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Design {preset.shortLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Flash Stamp Machine Rules & 6 Ink Colors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
        <div className="bg-white rounded-xl p-6 border border-zinc-200 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-3">
            <Printer className="w-4 h-4 text-zinc-950" />
            <h2 className="text-base font-bold text-zinc-950">Flash Stamp Machine Guidelines</h2>
          </div>

          <ul className="space-y-2.5 text-xs text-zinc-600 leading-relaxed">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
              <span>
                <strong className="text-zinc-950">Selected Area Only:</strong> High-intensity xenon flash seals unselected pores and leaves only your solid text and flat vector artwork open to transfer ink.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
              <span>
                <strong className="text-zinc-950">No Shading or 3D Effects:</strong> Gradients, soft shadows, and grayscale tones cannot be exposed evenly on a flash foam pad. SignLogo enforces pure flat vector art.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-zinc-950 shrink-0 mt-0.5" />
              <span>
                <strong className="text-zinc-950">One Ink Color Per Stamp:</strong> Each pre-inked flash foam pad holds a single ink color. Multi-color logos are automatically unified into one crisp color.
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-xl p-6 border border-zinc-200 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="text-base font-bold text-zinc-950">Supported Flash Ink Colors (6)</h2>
            <span className="text-[11px] font-mono text-zinc-500">www.signlogo.in</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {INK_COLORS.map((ink) => (
              <div
                key={ink.id}
                className="p-3 rounded-lg border border-zinc-200 flex items-center gap-2.5"
              >
                <span
                  className="w-6 h-6 rounded-full border border-zinc-300 shrink-0"
                  style={{ backgroundColor: ink.hex }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-zinc-950">{ink.name}</div>
                  <div className="text-[10px] font-mono text-zinc-500">{ink.hex}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
