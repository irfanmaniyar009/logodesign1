import React, { useState } from 'react';
import {
  X,
  Download,
  CheckCircle2,
  Image as ImageIcon,
  FileCode,
  Layers,
  Printer,
  Lock,
  Stamp
} from 'lucide-react';
import { LogoData } from '../types';
import {
  exportLogoImage,
  getExportPixelDimensions,
  PngResolution,
  RESOLUTION_PRESETS
} from '../utils/exportLogo';
import {
  DIGITAL_PACK_PRICE_INR,
  getInkColorOption,
  getStampPriceInr
} from '../data/iconsAndFonts';
import confetti from 'canvas-confetti';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  logo: LogoData;
  isUnlocked?: boolean;
  onOpenOrderModal?: (mode: 'physical-stamp' | 'digital-files') => void;
  sourceElementId?: string;
}

type ExportSurfaceMode = 'solid' | 'transparent' | 'flash-mask';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  logo,
  isUnlocked = false,
  onOpenOrderModal,
  sourceElementId
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'png' | 'svg'>('png');
  const [selectedResolution, setSelectedResolution] = useState<PngResolution>('4k');
  const [surfaceMode, setSurfaceMode] = useState<ExportSurfaceMode>('solid');
  const [isExporting, setIsExporting] = useState(false);
  const [exportedSuccess, setExportedSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const inkOption = getInkColorOption(logo.inkColorId || logo.primaryColor);
  const stampPrice = getStampPriceInr(logo.stampSizeId, logo.widthCm, logo.heightCm);
  const isTransparent = surfaceMode === 'transparent';
  const isFlashMask = surfaceMode === 'flash-mask';

  const handleDownloadWatermarkedProof = async () => {
    setIsExporting(true);
    const success = await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-proof`,
      format: 'png',
      quality: '1k',
      transparent: false,
      flashMaskMode: false,
      watermarkedProof: true,
      sourceElementId
    });
    setIsExporting(false);

    if (success) {
      setExportedSuccess('Watermarked Customer Proof PNG (Preview Only)');
      setTimeout(() => setExportedSuccess(null), 3500);
    }
  };

  const handleDownloadUnlocked = async () => {
    if (!isUnlocked) {
      onOpenOrderModal?.('digital-files');
      return;
    }

    setIsExporting(true);
    const success = await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-stamp`,
      format: selectedFormat,
      quality: selectedResolution,
      transparent: isTransparent,
      flashMaskMode: isFlashMask,
      watermarkedProof: false,
      sourceElementId
    });
    setIsExporting(false);

    if (success) {
      confetti({ particleCount: 65, spread: 55, origin: { y: 0.65 } });
      const label =
        selectedFormat === 'png'
          ? `${selectedResolution.toUpperCase()} PNG${isFlashMask ? ' (Flash Mask)' : ''}`
          : `Vector SVG${isFlashMask ? ' (Flash Mask)' : ''}`;
      setExportedSuccess(label);
      setTimeout(() => setExportedSuccess(null), 3500);
    }
  };

  const handleDownloadProductionBundle = async () => {
    if (!isUnlocked) {
      onOpenOrderModal?.('physical-stamp');
      return;
    }

    setIsExporting(true);
    await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-impression`,
      format: 'png',
      quality: '4k',
      transparent: false,
      flashMaskMode: false,
      sourceElementId
    });
    await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-transparent`,
      format: 'png',
      quality: '4k',
      transparent: true,
      flashMaskMode: false,
      sourceElementId
    });
    await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-machine`,
      format: 'png',
      quality: '4k',
      transparent: false,
      flashMaskMode: true,
      sourceElementId
    });
    await exportLogoImage({
      logo,
      fileName: `${logo.companyName || 'signlogo'}-vector`,
      format: 'svg',
      transparent: true,
      flashMaskMode: false,
      sourceElementId
    });
    setIsExporting(false);

    confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } });
    setExportedSuccess('Production Pack (4K PNGs + Flash Mask + Vector SVG)');
    setTimeout(() => setExportedSuccess(null), 4000);
  };

  const currentPreset = RESOLUTION_PRESETS[selectedResolution];
  const currentDims = getExportPixelDimensions(logo, selectedResolution);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
              {isUnlocked ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-950">
                {isUnlocked ? 'Export Original Stamp Artwork' : 'Proof & Original File Export'}
              </h2>
              <p className="text-xs text-zinc-500 font-mono tabular-nums">
                {logo.widthCm || 3} × {logo.heightCm || 1} cm · {inkOption.name} Ink ·{' '}
                {isUnlocked ? 'Original Master Unlocked' : 'Watermarked Proof Free'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Protection / Value Callout if Locked */}
          {!isUnlocked && (
            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-zinc-950">
                    Get Your Physical Stamp Delivered + Original Files Free
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    Free exports include a diagonal <strong>SIGNLOGO.IN</strong> proof watermark. Order your physical stamp from <strong>www.signlogo.in</strong> (₹{stampPrice}) or unlock the clean original 4K &amp; SVG files (₹{DIGITAL_PACK_PRICE_INR}).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadWatermarkedProof}
                  disabled={isExporting}
                  className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold shrink-0"
                >
                  Download Free Proof (Watermarked)
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Format */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2.5">
              1. File Format {isUnlocked ? '' : '(Requires Stamp Order or File License)'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedFormat('png')}
                className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                  selectedFormat === 'png'
                    ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div className={`p-2 rounded-lg ${selectedFormat === 'png' ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-700'}`}>
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-zinc-950">High-Res PNG (1K – 8K)</div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Clean unwatermarked raster image scaled to exact {logo.widthCm} × {logo.heightCm} cm stamp ratio.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedFormat('svg')}
                className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                  selectedFormat === 'svg'
                    ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <div className={`p-2 rounded-lg ${selectedFormat === 'svg' ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-700'}`}>
                  <FileCode className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-zinc-950">Lossless Vector SVG</div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Original 1-color vector paths for CorelDRAW, Illustrator &amp; flash film exposure.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Step 2: PNG Resolution */}
          {selectedFormat === 'png' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  2. PNG Export Quality
                </label>
                <span className="text-xs font-mono text-zinc-600 tabular-nums">
                  Output: {currentDims.width} × {currentDims.height} px
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((resKey) => {
                  const preset = RESOLUTION_PRESETS[resKey];
                  const dims = getExportPixelDimensions(logo, resKey);
                  const isSelected = selectedResolution === resKey;
                  return (
                    <button
                      key={resKey}
                      type="button"
                      onClick={() => setSelectedResolution(resKey)}
                      className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between h-28 ${
                        isSelected
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-950'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-extrabold uppercase">{resKey}</span>
                        {preset.badge && (
                          <span className={`text-[9px] font-bold uppercase ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            {preset.badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className={`text-[11px] font-mono tabular-nums ${isSelected ? 'text-zinc-200' : 'text-zinc-700'}`}>
                          {dims.width} × {dims.height}
                        </div>
                        <div className={`text-[10px] truncate mt-0.5 ${isSelected ? 'text-zinc-400' : 'text-zinc-500'}`}>
                          {preset.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-lg px-3.5 py-2.5">
                <strong className="text-zinc-950">{currentPreset.label}:</strong> {currentPreset.useCase}
              </p>
            </div>
          )}

          {/* Step 3: Output Surface Mode */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2.5">
              {selectedFormat === 'png' ? '3. Stamp Surface / Machine Mode' : '2. SVG Surface Mode'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setSurfaceMode('solid')}
                className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                  surfaceMode === 'solid'
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <div className="font-bold">Ink Impression</div>
                <div className={`text-[11px] mt-0.5 ${surfaceMode === 'solid' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                  {inkOption.name} on {inkOption.id === 'white' ? 'Dark Card' : 'White Paper'}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSurfaceMode('transparent')}
                className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                  surfaceMode === 'transparent'
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <div className="font-bold">Transparent Background</div>
                <div className={`text-[11px] mt-0.5 ${surfaceMode === 'transparent' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                  Alpha channel · {inkOption.name} only
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSurfaceMode('flash-mask')}
                className={`p-3 rounded-xl border text-left text-xs transition-colors ${
                  surfaceMode === 'flash-mask'
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" />
                  <span>Flash Exposure Film</span>
                </div>
                <div className={`text-[11px] mt-0.5 ${surfaceMode === 'flash-mask' ? 'text-zinc-300' : 'text-zinc-500'}`}>
                  Pure Black on White for machine print
                </div>
              </button>
            </div>
          </div>

          {exportedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Exported {exportedSuccess} successfully.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {isUnlocked ? (
            <>
              <button
                type="button"
                onClick={handleDownloadProductionBundle}
                disabled={isExporting}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Layers className="w-4 h-4 text-zinc-600" />
                <span>Download Full Production Pack (4K + Mask + SVG)</span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-lg text-xs font-semibold text-zinc-600 hover:bg-zinc-200/60"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDownloadUnlocked}
                  disabled={isExporting}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {selectedFormat === 'png'
                      ? `Download ${selectedResolution.toUpperCase()} PNG`
                      : 'Download Vector SVG'}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenOrderModal?.('digital-files')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-900 text-xs font-semibold flex items-center justify-center gap-2 tabular-nums"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Buy Original 4K &amp; SVG Files · ₹{DIGITAL_PACK_PRICE_INR}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenOrderModal?.('physical-stamp')}
                className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold flex items-center justify-center gap-2 tabular-nums"
              >
                <Stamp className="w-4 h-4" />
                <span>Order Stamp + Get Files Free · ₹{stampPrice}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
