import React, { useState } from 'react';
import { ArrowRight, Wand2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import {
  getIndustryCategory,
  INK_COLORS,
  INDUSTRY_CATEGORIES,
  STAMP_SIZE_PRESETS
} from '../data/iconsAndFonts';
import { FontOption, InkColorId, LayoutStyle, LogoData, StampBorderStyle } from '../types';
import { LogoRenderer } from './LogoRenderer';

interface HeroSectionProps {
  onGenerateStamps: (params: {
    companyName: string;
    slogan: string;
    industry: string;
    inkColorId: InkColorId;
    stampSizeId: string;
  }) => void;
  previewLogos: LogoData[];
  onSelectPreviewLogo: (logo: LogoData) => void;
  isGenerating?: boolean;
  aiNotice?: string | null;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onGenerateStamps,
  onSelectPreviewLogo,
  isGenerating = false,
  aiNotice = null
}) => {
  const [companyName, setCompanyName] = useState('SIGNLOGO STUDIO');
  const [slogan, setSlogan] = useState('WWW.SIGNLOGO.IN');
  const [industry, setIndustry] = useState('legal');
  const [selectedInk, setSelectedInk] = useState<InkColorId>('black');
  const [selectedSizeId, setSelectedSizeId] = useState('3x1-pen');
  const [chosenSymbol, setChosenSymbol] = useState<string | null>(null);

  const activeInkObj = INK_COLORS.find((c) => c.id === selectedInk) || INK_COLORS[0];
  const activeSizeObj = STAMP_SIZE_PRESETS.find((s) => s.id === selectedSizeId) || STAMP_SIZE_PRESETS[0];
  const activeCategory = getIndustryCategory(industry);

  const handleCategoryChange = (newIndustry: string) => {
    setIndustry(newIndustry);
    setChosenSymbol(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    onGenerateStamps({
      companyName: companyName.trim(),
      slogan: slogan.trim(),
      industry,
      inkColorId: selectedInk,
      stampSizeId: selectedSizeId
    });
  };

  // Build 4 smart live variations calibrated to the selected category symbols & physical size
  const isSlimStamp = activeSizeObj.widthCm / activeSizeObj.heightCm >= 1.8;
  const symbolsPool = chosenSymbol
    ? [chosenSymbol, ...activeCategory.symbols.filter((s) => s !== chosenSymbol)]
    : activeCategory.symbols;

  const variantSpecs: {
    id: string;
    label: string;
    iconName: string;
    layout: LayoutStyle;
    borderStyle: StampBorderStyle;
    fontFamily: FontOption;
  }[] = isSlimStamp
    ? [
        {
          id: 'hero-v1',
          label: `${symbolsPool[0]} · Single Frame`,
          iconName: symbolsPool[0] || 'Stamp',
          layout: 'horizontal',
          borderStyle: 'single',
          fontFamily: 'Plus Jakarta Sans'
        },
        {
          id: 'hero-v2',
          label: `${symbolsPool[1] || symbolsPool[0]} · Clean Strip`,
          iconName: symbolsPool[1] || symbolsPool[0] || 'Stamp',
          layout: 'horizontal',
          borderStyle: 'none',
          fontFamily: 'Montserrat'
        },
        {
          id: 'hero-v3',
          label: `${symbolsPool[2] || symbolsPool[0]} · Double Frame`,
          iconName: symbolsPool[2] || symbolsPool[0] || 'Stamp',
          layout: 'horizontal',
          borderStyle: 'double',
          fontFamily: 'Cinzel'
        },
        {
          id: 'hero-v4',
          label: 'Text Only · Bold Stamp',
          iconName: 'None',
          layout: 'text-only',
          borderStyle: 'single',
          fontFamily: 'Outfit'
        }
      ]
    : [
        {
          id: 'hero-v1',
          label: `${symbolsPool[0]} · Badge Seal`,
          iconName: symbolsPool[0] || 'Stamp',
          layout: 'badge',
          borderStyle: 'double',
          fontFamily: 'Cinzel'
        },
        {
          id: 'hero-v2',
          label: `${symbolsPool[1] || symbolsPool[0]} · Vertical`,
          iconName: symbolsPool[1] || symbolsPool[0] || 'Stamp',
          layout: 'vertical',
          borderStyle: 'single',
          fontFamily: 'Plus Jakarta Sans'
        },
        {
          id: 'hero-v3',
          label: `${symbolsPool[2] || symbolsPool[0]} · Dashed`,
          iconName: symbolsPool[2] || symbolsPool[0] || 'Stamp',
          layout: 'vertical',
          borderStyle: 'dashed',
          fontFamily: 'Outfit'
        },
        {
          id: 'hero-v4',
          label: `${symbolsPool[3] || symbolsPool[0]} · Minimal`,
          iconName: symbolsPool[3] || symbolsPool[0] || 'Stamp',
          layout: 'horizontal',
          borderStyle: 'single',
          fontFamily: 'Montserrat'
        }
      ];

  return (
    <section className="bg-white text-zinc-950 pt-10 pb-14 px-4 sm:px-6 lg:px-8 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Minimalist Stamp Generator Input */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-4">
              SIGNLOGO.IN · FLASH STAMP SELF-DESIGN STUDIO
            </p>

            <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight text-zinc-950 mb-4">
              Design your custom stamp. <span className="text-zinc-400">Built for flash machines.</span>
            </h1>

            <p className="text-base text-zinc-600 max-w-xl leading-relaxed mb-6">
              Create crisp single-ink logos and stamps with zero shading or 3D effects. Pick your category symbol, physical stamp size, and one of 6 flash ink colors.
            </p>

            <form
              onSubmit={handleSubmit}
              className="w-full bg-white border border-zinc-200 rounded-xl p-4 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Stamp Title / Business Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. DR. A. SHARMA or APEX LEGAL"
                    className="w-full h-11 px-3.5 text-sm text-zinc-950 placeholder-zinc-400 font-semibold border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Second Line (Tagline / Reg / Phone)
                  </label>
                  <input
                    type="text"
                    value={slogan}
                    onChange={(e) => setSlogan(e.target.value)}
                    placeholder={activeCategory.sampleLine2}
                    className="w-full h-11 px-3.5 text-sm text-zinc-950 placeholder-zinc-400 font-medium border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Physical Stamp Size
                  </label>
                  <select
                    value={selectedSizeId}
                    onChange={(e) => setSelectedSizeId(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-semibold text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 cursor-pointer"
                  >
                    {STAMP_SIZE_PRESETS.map((sz) => (
                      <option key={sz.id} value={sz.id}>
                        {sz.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Category ({INDUSTRY_CATEGORIES.length} Industries)
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-semibold text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-950 cursor-pointer"
                  >
                    {INDUSTRY_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Category Symbols Quick Strip */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {activeCategory.name} Symbols
                  </span>
                  {chosenSymbol && (
                    <button
                      type="button"
                      onClick={() => setChosenSymbol(null)}
                      className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-950"
                    >
                      Show All 4
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {activeCategory.symbols.map((symName) => {
                    const SymIcon = (LucideIcons as any)[symName] || LucideIcons.Stamp;
                    const active = chosenSymbol === symName;
                    return (
                      <button
                        key={symName}
                        type="button"
                        onClick={() => setChosenSymbol(active ? null : symName)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                          active
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <SymIcon className="w-3.5 h-3.5" />
                        <span>{symName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Strict 6 Ink Color Selector + Submit */}
              <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                    Single Flash Ink Color · <span className="text-zinc-950">{activeInkObj.name}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {INK_COLORS.map((ink) => {
                      const active = selectedInk === ink.id;
                      return (
                        <button
                          key={ink.id}
                          type="button"
                          onClick={() => setSelectedInk(ink.id)}
                          title={`${ink.name} Flash Ink`}
                          className={`w-7 h-7 rounded-full border transition-transform flex items-center justify-center ${
                            active
                              ? 'ring-2 ring-zinc-950 ring-offset-2 scale-105'
                              : 'border-zinc-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: ink.hex }}
                        />
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isGenerating}
                  className="h-11 bg-zinc-950 text-white px-6 rounded-lg font-semibold text-sm hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
                >
                  <Wand2 className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Generating...' : 'Generate Stamp Logos'}</span>
                </button>
              </div>

              {aiNotice && (
                <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2">
                  {aiNotice}
                </p>
              )}
            </form>

            <p className="mt-4 text-xs font-medium text-zinc-500 tabular-nums">
              6 Ink Colors Only (Black · Green · Blue · Violet · White · Red) · Zero Shading · Zero 3D · 2K / 4K / 8K &amp; SVG
            </p>
          </div>

          {/* Right: Live True-Aspect Vector Preview Grid */}
          <div className="lg:col-span-6">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                  Live Flat Preview · <span className="font-mono tabular-nums">{activeSizeObj.shortLabel}</span> · {activeCategory.name}
                </span>
                <span className="text-[11px] font-semibold text-zinc-900">1-Color Vector</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {variantSpecs.map((spec) => {
                  const liveSample: LogoData = {
                    id: `${spec.id}-${industry}-${selectedSizeId}`,
                    companyName: companyName.trim() || 'SIGNLOGO STUDIO',
                    slogan: slogan.trim(),
                    iconName: spec.iconName,
                    inkColorId: selectedInk,
                    primaryColor: activeInkObj.hex,
                    backgroundColor: activeInkObj.surfaceHex,
                    fontFamily: spec.fontFamily,
                    layout: spec.layout,
                    stampSizeId: activeSizeObj.id,
                    widthCm: activeSizeObj.widthCm,
                    heightCm: activeSizeObj.heightCm,
                    stampShape: activeSizeObj.shape,
                    borderStyle: spec.borderStyle,
                    borderWidth: 2,
                    iconSize: isSlimStamp ? 24 : 34,
                    companyTextSize: isSlimStamp ? 20 : 24,
                    sloganTextSize: 10,
                    letterSpacing: 1,
                    uppercaseText: true,
                    industry,
                    styleTag:
                      activeSizeObj.category === 'pen'
                        ? 'Pen Stamp'
                        : activeSizeObj.shape === 'circle'
                        ? 'Round Seal'
                        : activeSizeObj.shape === 'square'
                        ? 'Square Seal'
                        : 'Office Rect'
                  };

                  return (
                    <div
                      key={spec.id}
                      onClick={() => onSelectPreviewLogo(liveSample)}
                      className="bg-white p-3 rounded-lg border border-zinc-200 flex flex-col justify-between cursor-pointer hover:border-zinc-950 transition-colors min-h-[164px] group"
                    >
                      <div className="flex-1 flex items-center justify-center py-1">
                        <LogoRenderer
                          logo={liveSample}
                          idOverride={`hero-preview-${spec.id}`}
                          respectAspectRatio={true}
                          className="w-full max-h-28 border-none rounded-md"
                        />
                      </div>
                      <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
                        <span className="font-medium truncate">{spec.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 transition-colors shrink-0" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
