import React, { useState } from 'react';
import { X, Wand2, Download, Check, Palette, Type, Layout, Shield, Sparkles, Copy, Layers, Share2, Sliders } from 'lucide-react';
import { LogoData, FontOption, LayoutStyle } from '../types';
import { AVAILABLE_FONTS, AVAILABLE_ICONS, PRESET_PALETTES } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution, RESOLUTION_PRESETS } from '../utils/exportLogo';
import { ExportModal } from './ExportModal';
import confetti from 'canvas-confetti';

interface LogoEditorModalProps {
  logo: LogoData;
  onSaveLogo: (updatedLogo: LogoData) => void;
  onClose: () => void;
  onOpenMockupTab: () => void;
  onAiReimagine: (companyName: string) => Promise<void>;
}

export const LogoEditorModal: React.FC<LogoEditorModalProps> = ({
  logo,
  onSaveLogo,
  onClose,
  onOpenMockupTab,
  onAiReimagine
}) => {
  const [editedLogo, setEditedLogo] = useState<LogoData>({ ...logo });
  const [activeTab, setActiveTab] = useState<'text' | 'icon' | 'colors' | 'layout' | 'shape'>('text');
  const [iconSearch, setIconSearch] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState<PngResolution>('4k');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Trigger quick download with chosen quality
  const handleQuickDownload = async (format: 'png' | 'svg', quality: PngResolution = selectedQuality) => {
    setIsExporting(true);
    const success = await exportLogoImage({
      elementId: `logo-canvas-${editedLogo.id}`,
      fileName: `${editedLogo.companyName || 'logo'}-export`,
      format,
      quality,
      backgroundColor: editedLogo.backgroundColor || '#FFFFFF'
    });
    setIsExporting(false);

    if (success) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setDownloadSuccess(format === 'png' ? `${quality.toUpperCase()} PNG` : 'SVG');
      setTimeout(() => setDownloadSuccess(null), 3000);
    }
  };

  const filteredIcons = AVAILABLE_ICONS.filter(
    (i) =>
      i.name.toLowerCase().includes(iconSearch.toLowerCase()) ||
      i.category.toLowerCase().includes(iconSearch.toLowerCase()) ||
      i.tags.some((t) => t.toLowerCase().includes(iconSearch.toLowerCase()))
  );

  const handleAiReimagineClick = async () => {
    setIsAiLoading(true);
    await onAiReimagine(editedLogo.companyName);
    setIsAiLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Editor Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Logo Studio Customizer
              </h2>
              <p className="text-xs text-slate-500">
                Fine-tune text, vector icons, colors, typography, and borders
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAiReimagineClick}
              disabled={isAiLoading}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-50 text-violet-700 border border-violet-200 hover:bg-violet-100 transition-colors flex items-center gap-1.5"
            >
              <Wand2 className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
              <span>{isAiLoading ? 'Generating AI Concept...' : 'AI Re-Imagine'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-200/70 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Editor Body: Left Canvas Preview, Right Controls Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-hidden">
          
          {/* Left Canvas Preview Area */}
          <div className="lg:col-span-7 bg-slate-100 p-6 sm:p-8 flex flex-col items-center justify-between relative min-h-[320px]">
            
            {/* Live Render Canvas */}
            <div className="w-full flex-1 flex items-center justify-center">
              <div className="w-full max-w-md">
                <LogoRenderer logo={editedLogo} className="w-full py-12 shadow-xl border-2 border-white" />
              </div>
            </div>

            {/* Quick Export & Resolution Controls Toolbar */}
            <div className="w-full max-w-md mt-6 space-y-2">
              
              {/* Quality & Format Pill Bar */}
              <div className="bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 pl-2">
                  Quality:
                </span>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setSelectedQuality(res)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase transition-all ${
                        selectedQuality === res
                          ? 'bg-black text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1 transition-colors"
                  title="Open Export Settings"
                >
                  <Sliders className="w-3 h-3 text-slate-500" />
                  <span>Options</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 bg-white/90 backdrop-blur-md p-2.5 rounded-2xl border border-slate-200 shadow-md">
                <button
                  type="button"
                  onClick={() => handleQuickDownload('png', selectedQuality)}
                  disabled={isExporting}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md shadow-indigo-600/20 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting ? 'Exporting...' : `Export ${selectedQuality.toUpperCase()} PNG`}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickDownload('svg')}
                  disabled={isExporting}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                  title="Export Lossless Vector SVG"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>SVG</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSaveLogo(editedLogo);
                    onOpenMockupTab();
                    onClose();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Mockups</span>
                </button>
              </div>
            </div>

            {downloadSuccess && (
              <div className="absolute top-4 bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-bounce">
                <Check className="w-4 h-4" /> Exported {downloadSuccess} Successfully!
              </div>
            )}
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white flex flex-col overflow-hidden">
            
            {/* Control Category Navigation Tabs */}
            <div className="flex border-b border-slate-200 overflow-x-auto p-1 bg-slate-50/80">
              <button
                onClick={() => setActiveTab('text')}
                className={`flex-1 min-w-[70px] py-2.5 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'text' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                Text
              </button>

              <button
                onClick={() => setActiveTab('icon')}
                className={`flex-1 min-w-[70px] py-2.5 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'icon' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Icon
              </button>

              <button
                onClick={() => setActiveTab('colors')}
                className={`flex-1 min-w-[70px] py-2.5 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'colors' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Colors
              </button>

              <button
                onClick={() => setActiveTab('layout')}
                className={`flex-1 min-w-[70px] py-2.5 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'layout' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layout className="w-3.5 h-3.5" />
                Layout
              </button>

              <button
                onClick={() => setActiveTab('shape')}
                className={`flex-1 min-w-[70px] py-2.5 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'shape' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Badge
              </button>
            </div>

            {/* Tab Controls Content */}
            <div className="p-5 overflow-y-auto flex-1 space-y-6">
              
              {/* TAB 1: TEXT & TYPOGRAPHY */}
              {activeTab === 'text' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={editedLogo.companyName}
                      onChange={(e) => setEditedLogo({ ...editedLogo, companyName: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Slogan / Tagline</label>
                    <input
                      type="text"
                      value={editedLogo.slogan}
                      onChange={(e) => setEditedLogo({ ...editedLogo, slogan: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Font Family</label>
                    <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {AVAILABLE_FONTS.map((font) => (
                        <button
                          key={font.name}
                          onClick={() => setEditedLogo({ ...editedLogo, fontFamily: font.name as FontOption })}
                          className={`p-2.5 text-left rounded-xl border text-xs flex items-center justify-between transition-all ${
                            editedLogo.fontFamily === font.name
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span style={{ fontFamily: font.name }}>{font.label}</span>
                          <span className="text-[10px] text-slate-400 font-normal">{font.style}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>Company Text Size</span>
                      <span>{editedLogo.companyTextSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="16"
                      max="48"
                      value={editedLogo.companyTextSize}
                      onChange={(e) => setEditedLogo({ ...editedLogo, companyTextSize: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>Letter Spacing</span>
                      <span>{editedLogo.letterSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="12"
                      value={editedLogo.letterSpacing}
                      onChange={(e) => setEditedLogo({ ...editedLogo, letterSpacing: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: ICON PICKER & SCALING */}
              {activeTab === 'icon' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Search Icon Library</label>
                    <input
                      type="text"
                      placeholder="Search crown, zap, shield, globe..."
                      value={iconSearch}
                      onChange={(e) => setIconSearch(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                    {filteredIcons.map((ic) => (
                      <button
                        key={ic.name}
                        onClick={() => setEditedLogo({ ...editedLogo, iconName: ic.name })}
                        className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                          editedLogo.iconName === ic.name
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-600 font-bold shadow-sm'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs">{ic.name}</span>
                      </button>
                    ))}
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>Icon Size</span>
                      <span>{editedLogo.iconSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="24"
                      max="80"
                      value={editedLogo.iconSize}
                      onChange={(e) => setEditedLogo({ ...editedLogo, iconSize: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>Icon Rotation</span>
                      <span>{editedLogo.iconPosition || 0}°</span>
                    </div>
                    <input
                      type="range"
                      min="-45"
                      max="45"
                      value={editedLogo.iconPosition || 0}
                      onChange={(e) => setEditedLogo({ ...editedLogo, iconPosition: Number(e.target.value) })}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: COLORS & PALETTES */}
              {activeTab === 'colors' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Preset Color Schemes</label>
                    <div className="grid grid-cols-2 gap-2">
                      {PRESET_PALETTES.map((pal) => (
                        <button
                          key={pal.name}
                          onClick={() =>
                            setEditedLogo({
                              ...editedLogo,
                              primaryColor: pal.primary,
                              secondaryColor: pal.secondary,
                              accentColor: pal.accent,
                              backgroundColor: pal.bg
                            })
                          }
                          className="p-2 rounded-xl border border-slate-200 hover:border-slate-400 flex items-center justify-between text-left transition-colors"
                        >
                          <span className="text-[11px] font-bold text-slate-700 truncate">{pal.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: pal.primary }} />
                            <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: pal.secondary }} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Primary Color</label>
                      <input
                        type="color"
                        value={editedLogo.primaryColor}
                        onChange={(e) => setEditedLogo({ ...editedLogo, primaryColor: e.target.value })}
                        className="w-full h-10 rounded-xl cursor-pointer border border-slate-300 p-1"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Secondary Color</label>
                      <input
                        type="color"
                        value={editedLogo.secondaryColor}
                        onChange={(e) => setEditedLogo({ ...editedLogo, secondaryColor: e.target.value })}
                        className="w-full h-10 rounded-xl cursor-pointer border border-slate-300 p-1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={editedLogo.backgroundColor || '#FFFFFF'}
                        onChange={(e) => setEditedLogo({ ...editedLogo, backgroundColor: e.target.value })}
                        className="w-12 h-10 rounded-xl cursor-pointer border border-slate-300 p-1"
                      />
                      <button
                        onClick={() => setEditedLogo({ ...editedLogo, backgroundColor: '#FFFFFF' })}
                        className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200"
                      >
                        Pure White
                      </button>
                      <button
                        onClick={() => setEditedLogo({ ...editedLogo, backgroundColor: '#0F172A' })}
                        className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                      >
                        Dark Mode
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: LAYOUT & ALIGNMENT */}
              {activeTab === 'layout' && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-slate-700 mb-2">Logo Layout Style</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'horizontal', label: 'Horizontal Side-by-Side', desc: 'Best for website headers' },
                      { id: 'vertical', label: 'Vertical Stacked', desc: 'Best for app icons & signs' },
                      { id: 'badge', label: 'Centered Badge', desc: 'Best for stamps & seals' },
                      { id: 'icon-only', label: 'Icon Mark Only', desc: 'Best for favicons' }
                    ].map((lay) => (
                      <button
                        key={lay.id}
                        onClick={() => setEditedLogo({ ...editedLogo, layout: lay.id as LayoutStyle })}
                        className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                          editedLogo.layout === lay.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs font-bold">{lay.label}</span>
                        <span className="text-[10px] text-slate-500 font-normal mt-1">{lay.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: SHAPE BORDER */}
              {activeTab === 'shape' && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-slate-700 mb-2">Enclosing Shape Frame</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['none', 'circle', 'square', 'shield', 'hexagon', 'pill'].map((sh) => (
                      <button
                        key={sh}
                        onClick={() => setEditedLogo({ ...editedLogo, shapeBorder: sh as any })}
                        className={`p-3 rounded-xl border text-center capitalize text-xs font-bold transition-all ${
                          (editedLogo.shapeBorder || 'none') === sh
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>

                  {editedLogo.shapeBorder && editedLogo.shapeBorder !== 'none' && (
                    <div className="space-y-3 pt-2 border-t border-slate-200">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Border Color</label>
                        <input
                          type="color"
                          value={editedLogo.borderColor || editedLogo.primaryColor}
                          onChange={(e) => setEditedLogo({ ...editedLogo, borderColor: e.target.value })}
                          className="w-full h-10 rounded-xl cursor-pointer border border-slate-300 p-1"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                          <span>Border Width</span>
                          <span>{editedLogo.borderWidth || 2}px</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="8"
                          value={editedLogo.borderWidth || 2}
                          onChange={(e) => setEditedLogo({ ...editedLogo, borderWidth: Number(e.target.value) })}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Save & Apply Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  onSaveLogo(editedLogo);
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Logo Changes</span>
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* High-Resolution Export Studio Modal (2K / 4K / 8K / SVG) */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        logo={editedLogo}
        targetElementId={`logo-canvas-${editedLogo.id}`}
      />
    </div>
  );
};
