import React, { useState } from 'react';
import { X, Download, Check, Sparkles, Image as ImageIcon, FileCode, CheckCircle2, Shield, Layers, Zap } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution, RESOLUTION_PRESETS } from '../utils/exportLogo';
import confetti from 'canvas-confetti';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  logo: LogoData;
  targetElementId?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  logo,
  targetElementId
}) => {
  const [selectedFormat, setSelectedFormat] = useState<'png' | 'svg'>('png');
  const [selectedResolution, setSelectedResolution] = useState<PngResolution>('4k');
  const [isTransparent, setIsTransparent] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportedSuccess, setExportedSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const elementId = targetElementId || `logo-canvas-${logo.id}`;

  const handleDownload = async (formatOverride?: 'png' | 'svg', resolutionOverride?: PngResolution) => {
    const fmt = formatOverride || selectedFormat;
    const res = resolutionOverride || selectedResolution;
    setIsExporting(true);

    const success = await exportLogoImage({
      elementId,
      fileName: `${logo.companyName || 'brand'}-logo`,
      format: fmt,
      quality: res,
      backgroundColor: logo.backgroundColor || '#FFFFFF',
      transparent: isTransparent
    });

    setIsExporting(false);

    if (success) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      const tag = fmt === 'png' ? `PNG (${res.toUpperCase()})` : 'Vector SVG';
      setExportedSuccess(tag);
      setTimeout(() => setExportedSuccess(null), 3500);
    }
  };

  const handleDownloadAllMasterBundle = async () => {
    setIsExporting(true);

    // 1. Download 4K PNG (Solid)
    await exportLogoImage({
      elementId,
      fileName: `${logo.companyName || 'brand'}-master`,
      format: 'png',
      quality: '4k',
      backgroundColor: logo.backgroundColor || '#FFFFFF',
      transparent: false
    });

    // 2. Download 4K PNG (Transparent)
    await exportLogoImage({
      elementId,
      fileName: `${logo.companyName || 'brand'}-master`,
      format: 'png',
      quality: '4k',
      transparent: true
    });

    // 3. Download Vector SVG
    await exportLogoImage({
      elementId,
      fileName: `${logo.companyName || 'brand'}-vector`,
      format: 'svg'
    });

    setIsExporting(false);
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 }
    });
    setExportedSuccess('Master Brand Bundle (4K PNGs + SVG)');
    setTimeout(() => setExportedSuccess(null), 4000);
  };

  const currentPreset = RESOLUTION_PRESETS[selectedResolution];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/70">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center font-bold">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                Export High-Resolution Logo
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-black text-white">
                  300 DPI
                </span>
              </h2>
              <p className="text-xs text-gray-500">
                Download lossless vector files and high-density raster graphics up to 4K & 8K.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Format Selector: PNG vs SVG */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5">
              1. Select File Format
            </label>
            <div className="grid grid-cols-2 gap-3">
              
              {/* PNG Option */}
              <button
                type="button"
                onClick={() => setSelectedFormat('png')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  selectedFormat === 'png'
                    ? 'border-black bg-gray-50/90 shadow-sm ring-1 ring-black'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${selectedFormat === 'png' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'}`}>
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-gray-900">PNG Image</span>
                    <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                      2K / 4K / 8K
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    High-density raster format with custom resolution and alpha transparency.
                  </p>
                </div>
              </button>

              {/* SVG Option */}
              <button
                type="button"
                onClick={() => setSelectedFormat('svg')}
                className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  selectedFormat === 'svg'
                    ? 'border-black bg-gray-50/90 shadow-sm ring-1 ring-black'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${selectedFormat === 'svg' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'}`}>
                  <FileCode className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-gray-900">Vector SVG</span>
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
                      Lossless
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Infinitely scalable vector source file for Adobe Illustrator, Figma, & print.
                  </p>
                </div>
              </button>

            </div>
          </div>

          {/* PNG Quality & Resolution Grid (Only shown if PNG format selected) */}
          {selectedFormat === 'png' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  2. Choose PNG Quality & Resolution
                </label>
                <span className="text-[11px] text-gray-500 font-medium">
                  Higher resolution = sharper print & retina rendering
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((resKey) => {
                  const preset = RESOLUTION_PRESETS[resKey];
                  const isSelected = selectedResolution === resKey;
                  return (
                    <button
                      key={resKey}
                      type="button"
                      onClick={() => setSelectedResolution(resKey)}
                      className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-32 ${
                        isSelected
                          ? 'border-black bg-black text-white shadow-md'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 text-gray-900'
                      }`}
                    >
                      {preset.badge && (
                        <span
                          className={`absolute top-2.5 right-2.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {preset.badge}
                        </span>
                      )}

                      <div>
                        <div className="text-lg font-black tracking-tight uppercase">
                          {resKey}
                        </div>
                        <div className={`text-[11px] font-semibold ${isSelected ? 'text-gray-300' : 'text-gray-600'}`}>
                          {preset.label.replace(` (${resKey.toUpperCase()})`, '')}
                        </div>
                      </div>

                      <div className="border-t border-current/10 pt-1.5">
                        <div className={`text-[10px] font-mono ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                          {preset.widthApprox}
                        </div>
                        <div className={`text-[9px] truncate ${isSelected ? 'text-gray-400' : 'text-gray-400'}`}>
                          {preset.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Resolution Detailed Specs Card */}
              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-gray-700">
                  <Sparkles className="w-4 h-4 text-black shrink-0" />
                  <span>
                    <strong className="text-gray-900">{currentPreset.label}:</strong> {currentPreset.useCase}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-gray-500 shrink-0">
                  Scaling: {currentPreset.pixelRatio}x Pixel Density
                </div>
              </div>

              {/* Background Style: Solid vs Transparent */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  3. Background Fill
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsTransparent(false)}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                      !isTransparent
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full border border-gray-300" style={{ backgroundColor: logo.backgroundColor || '#FFFFFF' }} />
                      Solid Canvas ({logo.backgroundColor || '#FFFFFF'})
                    </span>
                    {!isTransparent && <Check className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTransparent(true)}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                      isTransparent
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full bg-[linear-gradient(45deg,#ccc_25%,transparent_25%),linear-gradient(-45deg,#ccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ccc_75%),linear-gradient(-45deg,transparent_75%,#ccc_75%)] bg-[length:6px_6px] bg-white border border-gray-300" />
                      Transparent PNG (No Background)
                    </span>
                    {isTransparent && <Check className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Feedback message */}
          {exportedSuccess && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Successfully saved {exportedSuccess} to your downloads folder!</span>
            </div>
          )}

        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/70 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <button
            type="button"
            onClick={handleDownloadAllMasterBundle}
            disabled={isExporting}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Layers className="w-4 h-4 text-gray-600" />
            <span>Download Master Brand Bundle (4K + SVG)</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200/60 transition-colors"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => handleDownload()}
              disabled={isExporting}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-black hover:bg-gray-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>
                {isExporting
                  ? 'Generating Export...'
                  : selectedFormat === 'png'
                  ? `Download ${selectedResolution.toUpperCase()} PNG`
                  : 'Download Vector SVG'}
              </span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
