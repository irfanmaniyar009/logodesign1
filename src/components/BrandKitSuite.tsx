import React, { useState } from 'react';
import { Download, Check, Sparkles, Copy, Layers, FileText, Palette, Type, CheckCircle, Sliders } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution } from '../utils/exportLogo';
import { ExportModal } from './ExportModal';
import confetti from 'canvas-confetti';

interface BrandKitSuiteProps {
  logo: LogoData;
}

export const BrandKitSuite: React.FC<BrandKitSuiteProps> = ({ logo }) => {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [downloadedFormat, setDownloadedFormat] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [variationQuality, setVariationQuality] = useState<PngResolution>('4k');

  const copyToClipboard = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const handleDownloadBrandKit = async (packageName: string) => {
    setIsExporting(true);
    // Export 4K UHD Master
    await exportLogoImage({
      elementId: `logo-var-light`,
      fileName: `${logo.companyName || 'brand'}-4k-light`,
      format: 'png',
      quality: '4k',
      backgroundColor: '#FFFFFF'
    });

    // Also download Vector SVG
    await exportLogoImage({
      elementId: `logo-var-light`,
      fileName: `${logo.companyName || 'brand'}-vector`,
      format: 'svg'
    });

    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 }
    });
    setIsExporting(false);
    setDownloadedFormat(packageName);
    setTimeout(() => setDownloadedFormat(null), 3000);
  };

  const handleDownloadVariation = async (elementId: string, name: string, bg: string) => {
    await exportLogoImage({
      elementId,
      fileName: `${logo.companyName || 'brand'}-${name}`,
      format: 'png',
      quality: variationQuality,
      backgroundColor: bg
    });
    confetti({
      particleCount: 50,
      spread: 50,
      origin: { y: 0.6 }
    });
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Complete Brand Guidelines & Vector Package
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-['Plus_Jakarta_Sans']">
            {logo.companyName} Brand Kit
          </h2>
          <p className="mt-2 text-slate-300 text-sm leading-relaxed">
            Your brand identity system including exact color codes, typography hierarchy, logo variations, clear space rules, and vector file assets.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-2 transition-all"
          >
            <Sliders className="w-4 h-4" />
            <span>Custom Export (2K/4K/8K)</span>
          </button>

          <button
            onClick={() => handleDownloadBrandKit('Full Brand Zip Package')}
            disabled={isExporting}
            className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {downloadedFormat === 'Full Brand Zip Package' ? <Check className="w-5 h-5 text-emerald-300" /> : <Download className="w-5 h-5" />}
            <span>{downloadedFormat === 'Full Brand Zip Package' ? '4K Package Downloaded!' : 'Download 4K Brand Pack'}</span>
          </button>
        </div>
      </div>

      {/* Grid: Color Palette Codes & Typography Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Color Palette Spec */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Official Color Palette</h3>
              <p className="text-xs text-slate-500">Click any color swatch to copy exact HEX code</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Primary Color */}
            <div
              onClick={() => copyToClipboard(logo.primaryColor)}
              className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 cursor-pointer transition-all hover:scale-105 group"
            >
              <div
                className="w-full h-20 rounded-xl shadow-inner mb-3 flex items-end justify-end p-2"
                style={{ backgroundColor: logo.primaryColor }}
              >
                {copiedColor === logo.primaryColor && (
                  <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" /> Copied
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-slate-900">Primary Color</p>
              <p className="text-xs font-mono text-slate-500">{logo.primaryColor}</p>
            </div>

            {/* Secondary Color */}
            <div
              onClick={() => copyToClipboard(logo.secondaryColor)}
              className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 cursor-pointer transition-all hover:scale-105 group"
            >
              <div
                className="w-full h-20 rounded-xl shadow-inner mb-3 flex items-end justify-end p-2"
                style={{ backgroundColor: logo.secondaryColor }}
              >
                {copiedColor === logo.secondaryColor && (
                  <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" /> Copied
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-slate-900">Secondary Color</p>
              <p className="text-xs font-mono text-slate-500">{logo.secondaryColor}</p>
            </div>

            {/* Accent Color */}
            <div
              onClick={() => copyToClipboard(logo.accentColor || logo.primaryColor)}
              className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 cursor-pointer transition-all hover:scale-105 group"
            >
              <div
                className="w-full h-20 rounded-xl shadow-inner mb-3 flex items-end justify-end p-2"
                style={{ backgroundColor: logo.accentColor || logo.primaryColor }}
              >
                {copiedColor === (logo.accentColor || logo.primaryColor) && (
                  <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" /> Copied
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-slate-900">Accent Color</p>
              <p className="text-xs font-mono text-slate-500">{logo.accentColor || logo.primaryColor}</p>
            </div>
          </div>
        </div>

        {/* Typography Specs */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Type className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Typography System</h3>
              <p className="text-xs text-slate-500">Google Web Font pairings for digital & print</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Primary Display Font</span>
                <span className="text-xs text-slate-500">{logo.fontFamily}</span>
              </div>
              <p className="text-2xl font-bold text-slate-900 truncate" style={{ fontFamily: logo.fontFamily }}>
                {logo.companyName}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Secondary Tagline Font</span>
                <span className="text-xs text-slate-500">{logo.sloganFontFamily || logo.fontFamily}</span>
              </div>
              <p className="text-sm font-semibold tracking-widest text-slate-700 uppercase" style={{ fontFamily: logo.sloganFontFamily || logo.fontFamily }}>
                {logo.slogan || 'INNOVATION & DESIGN'}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Logo Variations Matrix (Light, Dark, Monochromatic) */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Official Logo Variations</h3>
              <p className="text-xs text-slate-500">Multi-background contrast compliance for high accessibility</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Export Quality:</span>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setVariationQuality(q)}
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold uppercase transition-all ${
                    variationQuality === q
                      ? 'bg-black text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Light Mode Variation */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-between h-64">
            <div id="logo-var-light" className="p-2">
              <LogoRenderer logo={logo} showBackground={false} scale={0.9} />
            </div>
            <div className="w-full flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">Light Mode ({variationQuality.toUpperCase()})</span>
              <button
                onClick={() => handleDownloadVariation('logo-var-light', `light-${variationQuality}`, '#FFFFFF')}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-black hover:text-white text-slate-700 text-xs font-bold transition-colors flex items-center gap-1"
                title={`Export Light Mode ${variationQuality.toUpperCase()} PNG`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{variationQuality.toUpperCase()}</span>
              </button>
            </div>
          </div>

          {/* Dark Mode Variation */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col items-center justify-between h-64">
            <div id="logo-var-dark" className="p-2">
              <LogoRenderer
                logo={{ ...logo, primaryColor: '#FFFFFF', secondaryColor: logo.accentColor || '#38BDF8' }}
                showBackground={false}
                scale={0.9}
              />
            </div>
            <div className="w-full flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-300 bg-slate-800 px-2.5 py-0.5 rounded-full">Dark Canvas ({variationQuality.toUpperCase()})</span>
              <button
                onClick={() => handleDownloadVariation('logo-var-dark', `dark-${variationQuality}`, '#0F172A')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-white hover:text-black text-slate-300 text-xs font-bold transition-colors flex items-center gap-1"
                title={`Export Dark Mode ${variationQuality.toUpperCase()} PNG`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{variationQuality.toUpperCase()}</span>
              </button>
            </div>
          </div>

          {/* Monochromatic Black & White */}
          <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200 shadow-sm flex flex-col items-center justify-between h-64">
            <div id="logo-var-mono" className="p-2">
              <LogoRenderer
                logo={{ ...logo, primaryColor: '#0F172A', secondaryColor: '#64748B' }}
                showBackground={false}
                scale={0.9}
              />
            </div>
            <div className="w-full flex items-center justify-between pt-2 border-t border-slate-200">
              <span className="text-[11px] font-bold text-slate-600 bg-slate-200 px-2.5 py-0.5 rounded-full">Monochrome ({variationQuality.toUpperCase()})</span>
              <button
                onClick={() => handleDownloadVariation('logo-var-mono', `mono-${variationQuality}`, '#F1F5F9')}
                className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-black hover:text-white text-slate-700 text-xs font-bold transition-colors flex items-center gap-1"
                title={`Export Monochrome ${variationQuality.toUpperCase()} PNG`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{variationQuality.toUpperCase()}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* High-Resolution Export Studio Modal (2K / 4K / 8K / SVG) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        logo={logo}
        targetElementId="logo-var-light"
      />
    </section>
  );
};
