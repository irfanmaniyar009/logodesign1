import React, { useState } from 'react';
import { Search, Heart, ArrowUpRight, Download } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { InkColorId, LogoData, StampOrder } from '../types';
import { INK_COLORS, INDUSTRY_CATEGORIES, getInkColorOption } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { ExportModal } from './ExportModal';
import { OrderStampModal } from './OrderStampModal';

interface LogoGalleryGridProps {
  logos: LogoData[];
  onSelectLogo: (logo: LogoData) => void;
  savedLogoIds: string[];
  onToggleSaveLogo: (logo: LogoData) => void;
  companyNameInput: string;
  unlockedLogoIds?: string[];
  onOrderComplete?: (order: StampOrder, unlockFiles: boolean) => void;
  onGoToOrderTracker?: (order: StampOrder) => void;
}

export const LogoGalleryGrid: React.FC<LogoGalleryGridProps> = ({
  logos,
  onSelectLogo,
  savedLogoIds,
  onToggleSaveLogo,
  companyNameInput,
  unlockedLogoIds = [],
  onOrderComplete,
  onGoToOrderTracker
}) => {
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedInkFilter, setSelectedInkFilter] = useState<InkColorId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportModalLogo, setExportModalLogo] = useState<LogoData | null>(null);
  const [orderModalData, setOrderModalData] = useState<{
    logo: LogoData;
    mode: 'physical-stamp' | 'digital-files';
  } | null>(null);

  const filteredLogos = logos.filter((logo) => {
    const matchesIndustry =
      selectedIndustry === 'all' || logo.industry.toLowerCase() === selectedIndustry.toLowerCase();
    const matchesInk = selectedInkFilter === 'all' || logo.inkColorId === selectedInkFilter;
    const matchesSearch =
      logo.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      logo.slogan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      logo.iconName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      logo.styleTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${logo.widthCm}x${logo.heightCm}`.includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesInk && matchesSearch;
  });

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            TEMPLATES · {INDUSTRY_CATEGORIES.length} CATEGORIES · SINGLE-INK FLASH STAMPS
          </p>
          <h2 className="text-2xl font-extrabold text-zinc-950 mt-1">
            Ready-to-Customize Stamp Templates
          </h2>
        </div>
        <span className="text-xs text-zinc-500 tabular-nums">
          Showing {filteredLogos.length} flat vector designs
        </span>
      </div>

      {/* Search + Ink Filter Row */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-zinc-50 rounded-lg px-3 py-2 border border-zinc-200/80">
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by stamp size (3x1, 3x3), business type, or symbol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none"
            />
          </div>

          {/* 6-Color Ink Filter */}
          <div className="flex items-center gap-2 pl-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Ink:</span>
            <button
              type="button"
              onClick={() => setSelectedInkFilter('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                selectedInkFilter === 'all' ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950'
              }`}
            >
              All
            </button>
            {INK_COLORS.map((ink) => (
              <button
                key={ink.id}
                type="button"
                onClick={() => setSelectedInkFilter(ink.id)}
                title={`Filter ${ink.name} Ink`}
                className={`w-5 h-5 rounded-full border transition-transform ${
                  selectedInkFilter === ink.id
                    ? 'ring-2 ring-zinc-950 ring-offset-1 scale-110'
                    : 'border-zinc-300 hover:scale-105'
                }`}
                style={{ backgroundColor: ink.hex }}
              />
            ))}
          </div>
        </div>

        {/* Category Filter Strip with Symbols */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-zinc-100">
          <button
            type="button"
            onClick={() => setSelectedIndustry('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors ${
              selectedIndustry === 'all'
                ? 'bg-zinc-950 text-white'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
            }`}
          >
            All Categories
          </button>

          {INDUSTRY_CATEGORIES.map((cat) => {
            const CatIcon = (LucideIcons as any)[cat.icon] || LucideIcons.Stamp;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedIndustry(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors flex items-center gap-1.5 ${
                  selectedIndustry === cat.id
                    ? 'bg-zinc-950 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                <CatIcon className="w-3.5 h-3.5" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Templates Grid */}
      {filteredLogos.length === 0 ? (
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-bold text-zinc-900">No templates match this filter</p>
          <p className="text-xs text-zinc-500">
            Clear your search or choose another ink color to see all category stamps.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedIndustry('all');
              setSelectedInkFilter('all');
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredLogos.map((logo) => {
            const isSaved = savedLogoIds.includes(logo.id);
            const ink = getInkColorOption(logo.inkColorId);
            const displayLogo: LogoData = {
              ...logo,
              companyName:
                companyNameInput && companyNameInput !== 'SIGNLOGO STUDIO'
                  ? companyNameInput
                  : logo.companyName
            };

            return (
              <div
                key={logo.id}
                className="bg-white rounded-xl p-4 border border-zinc-200 hover:border-zinc-400 transition-colors flex flex-col justify-between group"
              >
                {/* Header Meta */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-500">
                    <span className="uppercase tracking-wider">{logo.styleTag}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums text-zinc-800">
                      {logo.widthCm}×{logo.heightCm} cm
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleSaveLogo(displayLogo);
                    }}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isSaved ? 'text-red-600 bg-red-50' : 'text-zinc-400 hover:text-red-600 hover:bg-zinc-100'
                    }`}
                    title={isSaved ? 'Remove from Saved' : 'Save Stamp'}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Flat Vector Preview Canvas */}
                <div
                  onClick={() => onSelectLogo(displayLogo)}
                  className="w-full cursor-pointer flex items-center justify-center bg-zinc-50/70 rounded-lg p-2 min-h-[168px]"
                >
                  <LogoRenderer
                    logo={displayLogo}
                    respectAspectRatio={true}
                    className="w-full max-h-40 rounded-lg border-zinc-200"
                  />
                </div>

                {/* Footer Actions */}
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                    <span
                      className="w-3 h-3 rounded-full border border-zinc-300"
                      style={{ backgroundColor: ink.hex }}
                    />
                    <span className="font-medium text-zinc-800">{ink.name}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExportModalLogo(displayLogo);
                      }}
                      className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 transition-colors"
                      title="Export 2K / 4K / 8K PNG or SVG"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectLogo(displayLogo)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <span>Customize</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {exportModalLogo && (
        <ExportModal
          isOpen={!!exportModalLogo}
          onClose={() => setExportModalLogo(null)}
          logo={exportModalLogo}
          isUnlocked={unlockedLogoIds.includes(exportModalLogo.id)}
          onOpenOrderModal={(mode) => {
            const target = exportModalLogo;
            setExportModalLogo(null);
            setOrderModalData({ logo: target, mode });
          }}
          sourceElementId={`logo-canvas-${exportModalLogo.id}`}
        />
      )}

      {orderModalData && (
        <OrderStampModal
          isOpen={true}
          onClose={() => setOrderModalData(null)}
          logo={orderModalData.logo}
          initialMode={orderModalData.mode}
          onOrderComplete={(order, unlockFiles) => {
            onOrderComplete?.(order, unlockFiles);
          }}
          onGoToOrderTracker={(order) => {
            setOrderModalData(null);
            onGoToOrderTracker?.(order);
          }}
          sourceElementId={`logo-canvas-${orderModalData.logo.id}`}
        />
      )}
    </section>
  );
};
