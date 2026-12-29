import React, { useState } from 'react';
import {
  Download,
  Check,
  Edit3,
  FileText,
  Package,
  CreditCard,
  Mail,
  Printer,
  Layers,
  Stamp
} from 'lucide-react';
import { LogoData, StampOrder } from '../types';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution } from '../utils/exportLogo';
import { getInkColorOption, getStampPriceInr } from '../data/iconsAndFonts';
import { OrderStampModal } from './OrderStampModal';
import confetti from 'canvas-confetti';

interface PaperPreviewShowcaseProps {
  activeLogo: LogoData;
  onEditInStudio: () => void;
  unlockedLogoIds?: string[];
  onOrderComplete?: (order: StampOrder, unlockFiles: boolean) => void;
  onGoToOrderTracker?: (order: StampOrder) => void;
}

export const PaperPreviewShowcase: React.FC<PaperPreviewShowcaseProps> = ({
  activeLogo,
  onEditInStudio,
  unlockedLogoIds = [],
  onOrderComplete,
  onGoToOrderTracker
}) => {
  const [quality, setQuality] = useState<PngResolution>('4k');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [orderModalMode, setOrderModalMode] = useState<'physical-stamp' | 'digital-files' | null>(null);

  const ink = getInkColorOption(activeLogo.inkColorId || activeLogo.primaryColor);
  const isUnlocked = unlockedLogoIds.includes(activeLogo.id);
  const stampPrice = getStampPriceInr(activeLogo.stampSizeId, activeLogo.widthCm, activeLogo.heightCm);

  const handleExport = async (label: string, flashMask = false, transparent = false) => {
    if (!isUnlocked && (flashMask || transparent)) {
      setOrderModalMode('physical-stamp');
      return;
    }

    const ok = await exportLogoImage({
      logo: activeLogo,
      fileName: `${activeLogo.companyName || 'signlogo'}-${label}`,
      format: 'png',
      quality,
      flashMaskMode: flashMask,
      transparent,
      watermarkedProof: !isUnlocked,
      sourceElementId: `logo-canvas-${activeLogo.id}`
    });
    if (ok) {
      if (isUnlocked) {
        confetti({ particleCount: 55, spread: 50, origin: { y: 0.65 } });
      }
      setSavedNotice(label);
      setTimeout(() => setSavedNotice(null), 3000);
    }
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            SIGNLOGO.IN · FLAT STAMP IMPRESSION PREVIEWS
          </p>
          <h1 className="text-3xl font-extrabold text-zinc-950 mt-1">
            Real-World Stamp Previews
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Preview how <strong className="text-zinc-950">{activeLogo.companyName}</strong> ({activeLogo.widthCm} × {activeLogo.heightCm} cm · {ink.name} ink) stamps cleanly onto documents, boxes, cards, and flash exposure film.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isUnlocked && (
            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg border border-zinc-200">
              {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase transition-colors ${
                    quality === q ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onEditInStudio}
            className="px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit in Studio</span>
          </button>

          <button
            type="button"
            onClick={() => setOrderModalMode('physical-stamp')}
            className="px-4 py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors tabular-nums"
          >
            <Stamp className="w-3.5 h-3.5" />
            <span>Order Stamp · ₹{stampPrice}</span>
          </button>
        </div>
      </div>

      {/* 6 Clean Flat Surface Previews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Official Paper / Invoice */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <FileText className="w-4 h-4" />
                Invoice &amp; Letterhead
              </span>
              <span className="font-mono text-[11px] tabular-nums">{activeLogo.widthCm}×{activeLogo.heightCm} cm</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-white border border-zinc-200 p-4 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="h-2 w-24 bg-zinc-200 rounded-xs" />
                <div className="h-1.5 w-40 bg-zinc-100 rounded-xs" />
                <div className="h-1.5 w-32 bg-zinc-100 rounded-xs" />
              </div>
              <div className="flex justify-end">
                <div className="w-3/5">
                  <LogoRenderer
                    logo={activeLogo}
                    idOverride="preview-invoice"
                    respectAspectRatio={true}
                    showBackground={false}
                    className="border-none p-1"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleExport('paper-impression')}
            className="w-full py-2 rounded-lg border border-zinc-200 hover:border-zinc-950 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'paper-impression' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? `Download ${quality.toUpperCase()} PNG` : 'Download Proof (Watermarked)'}</span>
          </button>
        </div>

        {/* 2. Kraft Packaging Box */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <Package className="w-4 h-4" />
                Kraft Parcel &amp; Box
              </span>
              <span>Flat Carton Surface</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-[#D6B892] border border-[#C2A076] p-5 flex items-center justify-center">
              <div className="w-3/4">
                <LogoRenderer
                  logo={activeLogo}
                  idOverride="preview-kraft"
                  respectAspectRatio={true}
                  showBackground={false}
                  className="border-none p-1"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleExport('transparent-stamp', false, true)}
            className="w-full py-2 rounded-lg border border-zinc-200 hover:border-zinc-950 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'transparent-stamp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? `Download Transparent ${quality.toUpperCase()} PNG` : 'Unlock Transparent 4K'}</span>
          </button>
        </div>

        {/* 3. Dark Card / White Ink Test */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <CreditCard className="w-4 h-4" />
                Dark Card Stock
              </span>
              <span>{ink.id === 'white' ? 'White Ink Ideal' : 'Contrast Check'}</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-zinc-950 border border-zinc-800 p-5 flex items-center justify-center">
              <div className="w-3/4">
                <LogoRenderer
                  logo={
                    ink.id === 'white'
                      ? activeLogo
                      : { ...activeLogo, inkColorId: 'white', primaryColor: '#FFFFFF' }
                  }
                  idOverride="preview-darkcard"
                  respectAspectRatio={true}
                  showBackground={false}
                  className="border-none p-1"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleExport('card-stamp')}
            className="w-full py-2 rounded-lg border border-zinc-200 hover:border-zinc-950 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'card-stamp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? `Download ${quality.toUpperCase()} PNG` : 'Download Proof (Watermarked)'}</span>
          </button>
        </div>

        {/* 4. Envelope & Dispatch */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <Mail className="w-4 h-4" />
                Envelope Return Stamp
              </span>
              <span>Flat Paper</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-zinc-50 border border-zinc-200 p-4 flex flex-col justify-between">
              <div className="w-3/4">
                <LogoRenderer
                  logo={activeLogo}
                  idOverride="preview-envelope"
                  respectAspectRatio={true}
                  showBackground={false}
                  className="border-none p-1"
                />
              </div>
              <div className="self-end space-y-1.5 w-28">
                <div className="h-1.5 bg-zinc-200 rounded-xs" />
                <div className="h-1.5 bg-zinc-200 rounded-xs w-4/5" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleExport('envelope-stamp')}
            className="w-full py-2 rounded-lg border border-zinc-200 hover:border-zinc-950 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'envelope-stamp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? `Download ${quality.toUpperCase()} PNG` : 'Download Proof (Watermarked)'}</span>
          </button>
        </div>

        {/* 5. Flash Exposure Film (Machine Output) */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <Printer className="w-4 h-4" />
                Flash Exposure Film
              </span>
              <span>Machine Ready B&amp;W</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-white border border-dashed border-zinc-300 p-5 flex items-center justify-center">
              <div className="w-3/4">
                <LogoRenderer
                  logo={activeLogo}
                  idOverride="preview-flashfilm"
                  flashMaskMode={true}
                  respectAspectRatio={true}
                  className="border-none p-1"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleExport('flash-exposure-film', true)}
            className="w-full py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'flash-exposure-film' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Stamp className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? `Download ${quality.toUpperCase()} Flash Film` : `Order Stamp to Unlock Film`}</span>
          </button>
        </div>

        {/* 6. Lossless Vector SVG Card */}
        <div className="bg-white rounded-xl p-5 border border-zinc-200 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-zinc-900">
                <Layers className="w-4 h-4" />
                Vector Source File
              </span>
              <span>Zero Shading</span>
            </div>

            <div className="aspect-[1.6/1] rounded-lg bg-zinc-50 border border-zinc-200 p-5 flex items-center justify-center">
              <div className="w-3/4">
                <LogoRenderer
                  logo={activeLogo}
                  idOverride="preview-svgcard"
                  respectAspectRatio={true}
                  className="rounded-lg border-zinc-200"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              if (!isUnlocked) {
                setOrderModalMode('digital-files');
                return;
              }
              await exportLogoImage({
                logo: activeLogo,
                fileName: `${activeLogo.companyName || 'signlogo'}-vector`,
                format: 'svg',
                sourceElementId: `logo-canvas-${activeLogo.id}`
              });
              setSavedNotice('svg-master');
              setTimeout(() => setSavedNotice(null), 3000);
            }}
            className="w-full py-2 rounded-lg border border-zinc-200 hover:border-zinc-950 text-xs font-semibold text-zinc-800 flex items-center justify-center gap-1.5 transition-colors"
          >
            {savedNotice === 'svg-master' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isUnlocked ? 'Download Vector SVG' : 'Buy Original SVG & 4K'}</span>
          </button>
        </div>
      </div>

      <OrderStampModal
        isOpen={orderModalMode !== null}
        onClose={() => setOrderModalMode(null)}
        logo={activeLogo}
        initialMode={orderModalMode || 'physical-stamp'}
        onOrderComplete={(order, unlockFiles) => {
          onOrderComplete?.(order, unlockFiles);
        }}
        onGoToOrderTracker={(order) => {
          setOrderModalMode(null);
          onGoToOrderTracker?.(order);
        }}
        sourceElementId={`logo-canvas-${activeLogo.id}`}
      />
    </section>
  );
};
