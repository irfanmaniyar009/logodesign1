import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Download,
  Eye,
  Layout,
  Lock,
  Maximize2,
  Minus,
  Move,
  Palette,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
  Stamp,
  Type,
  Wand2,
  AlertTriangle,
  X
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import {
  FontOption,
  InkColorId,
  LayoutStyle,
  LogoData,
  StampBorderStyle,
  StampOrder,
  StampShape
} from '../types';
import {
  AVAILABLE_FONTS,
  AVAILABLE_ICONS,
  DIGITAL_PACK_PRICE_INR,
  getInkColorOption,
  getStampPriceInr,
  INK_COLORS,
  STAMP_SIZE_PRESETS
} from '../data/iconsAndFonts';
import { DraggableElement, LogoRenderer } from './LogoRenderer';
import { exportLogoImage, getExportPixelDimensions, PngResolution } from '../utils/exportLogo';
import { ExportModal } from './ExportModal';
import { OrderStampModal } from './OrderStampModal';
import confetti from 'canvas-confetti';

interface StampStudioProps {
  logo: LogoData;
  onSaveLogo: (updated: LogoData) => void;
  onAiGenerateForStamp: (stamp: LogoData) => Promise<void>;
  onOpenPaperPreviews?: () => void;
  unlockedLogoIds?: string[];
  onOrderComplete?: (order: StampOrder, unlockFiles: boolean) => void;
  onGoToOrderTracker?: (order: StampOrder) => void;
  canvasId?: string;
  isModal?: boolean;
  onClose?: () => void;
}

export const StampStudio: React.FC<StampStudioProps> = ({
  logo,
  onSaveLogo,
  onAiGenerateForStamp,
  onOpenPaperPreviews,
  unlockedLogoIds = [],
  onOrderComplete,
  onGoToOrderTracker,
  canvasId = 'studio-stamp-canvas',
  isModal = false,
  onClose
}) => {
  const [editedLogo, setEditedLogo] = useState<LogoData>({ ...logo });
  const [activeControlTab, setActiveControlTab] = useState<'text' | 'size' | 'ink' | 'icon'>('text');
  const [previewMode, setPreviewMode] = useState<'impression' | 'flash-mask'>('impression');
  const [iconSearch, setIconSearch] = useState('');
  const [selectedQuality, setSelectedQuality] = useState<PngResolution>('4k');
  const [isExporting, setIsExporting] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [orderModalMode, setOrderModalMode] = useState<'physical-stamp' | 'digital-files' | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isArrangeMode, setIsArrangeMode] = useState(true);
  const [selectedCanvasElement, setSelectedCanvasElement] = useState<DraggableElement>('icon');
  const [quickPanel, setQuickPanel] = useState<'none' | 'edit-text' | 'replace-symbol'>('none');
  const [quickSymbolSearch, setQuickSymbolSearch] = useState('');

  const isUnlocked = unlockedLogoIds.includes(editedLogo.id);
  const stampPrice = getStampPriceInr(editedLogo.stampSizeId, editedLogo.widthCm, editedLogo.heightCm);
  const iconScaleVal = Math.max(0.35, Math.min(2.5, Number(editedLogo.iconScale) || 1));
  const textScaleVal = Math.max(0.45, Math.min(2.4, Number(editedLogo.textScale) || 1));
  const hasCustomTransform =
    Boolean(editedLogo.iconOffsetX) ||
    Boolean(editedLogo.iconOffsetY) ||
    Boolean(editedLogo.textOffsetX) ||
    Boolean(editedLogo.textOffsetY) ||
    Math.abs(iconScaleVal - 1) > 0.01 ||
    Math.abs(textScaleVal - 1) > 0.01;

  const adjustScale = (target: 'icon' | 'text', delta: number) => {
    if (target === 'icon') {
      const next = Math.max(0.35, Math.min(2.5, Math.round((iconScaleVal + delta) * 100) / 100));
      updateField({ iconScale: next });
    } else {
      const next = Math.max(0.45, Math.min(2.4, Math.round((textScaleVal + delta) * 100) / 100));
      updateField({ textScale: next });
    }
  };

  const nudgeSelected = (dx: number, dy: number) => {
    const target = selectedCanvasElement || 'icon';
    if (target === 'icon' && editedLogo.iconName !== 'None' && editedLogo.layout !== 'text-only') {
      updateField({
        iconOffsetX: Math.round(((Number(editedLogo.iconOffsetX) || 0) + dx) * 10) / 10,
        iconOffsetY: Math.round(((Number(editedLogo.iconOffsetY) || 0) + dy) * 10) / 10
      });
    } else {
      updateField({
        textOffsetX: Math.round(((Number(editedLogo.textOffsetX) || 0) + dx) * 10) / 10,
        textOffsetY: Math.round(((Number(editedLogo.textOffsetY) || 0) + dy) * 10) / 10
      });
    }
  };

  const resetPositions = () => {
    updateField({
      iconOffsetX: 0,
      iconOffsetY: 0,
      textOffsetX: 0,
      textOffsetY: 0,
      iconScale: 1,
      textScale: 1
    });
  };

  useEffect(() => {
    setEditedLogo({ ...logo });
  }, [logo]);

  const updateField = (patch: Partial<LogoData>) => {
    const next = { ...editedLogo, ...patch };
    setEditedLogo(next);
    if (!isModal) {
      onSaveLogo(next);
    }
  };

  const handleSelectInk = (inkId: InkColorId) => {
    const ink = getInkColorOption(inkId);
    updateField({
      inkColorId: ink.id,
      primaryColor: ink.hex,
      backgroundColor: ink.surfaceHex
    });
  };

  const handleSelectPresetSize = (presetId: string) => {
    const preset = STAMP_SIZE_PRESETS.find((s) => s.id === presetId);
    if (!preset) return;
    const suggestedLayout: LayoutStyle =
      preset.widthCm / preset.heightCm >= 2.2
        ? editedLogo.layout === 'vertical' || editedLogo.layout === 'badge'
          ? 'horizontal'
          : editedLogo.layout
        : editedLogo.layout;

    updateField({
      stampSizeId: preset.id,
      widthCm: preset.widthCm,
      heightCm: preset.heightCm,
      stampShape: preset.shape,
      layout: suggestedLayout,
      iconOffsetX: 0,
      iconOffsetY: 0,
      textOffsetX: 0,
      textOffsetY: 0,
      iconScale: 1,
      textScale: 1
    });
  };

  const handleQuickExport = async (format: 'png' | 'svg') => {
    if (!isUnlocked) {
      setIsExportModalOpen(true);
      return;
    }
    setIsExporting(true);
    const ok = await exportLogoImage({
      logo: editedLogo,
      fileName: `${editedLogo.companyName || 'signlogo'}-stamp`,
      format,
      quality: selectedQuality,
      flashMaskMode: previewMode === 'flash-mask',
      transparent: false,
      watermarkedProof: false,
      sourceElementId: canvasId
    });
    setIsExporting(false);

    if (ok) {
      confetti({ particleCount: 60, spread: 50, origin: { y: 0.65 } });
      setExportSuccess(format === 'png' ? `${selectedQuality.toUpperCase()} PNG` : 'Vector SVG');
      setTimeout(() => setExportSuccess(null), 3000);
    }
  };

  const handleDownloadWatermarkedProof = async () => {
    setIsExporting(true);
    const ok = await exportLogoImage({
      logo: editedLogo,
      fileName: `${editedLogo.companyName || 'signlogo'}-proof`,
      format: 'png',
      quality: '1k',
      watermarkedProof: true,
      sourceElementId: canvasId
    });
    setIsExporting(false);

    if (ok) {
      setExportSuccess('Watermarked Customer Proof');
      setTimeout(() => setExportSuccess(null), 3000);
    }
  };

  const handleAiReimagine = async () => {
    setIsAiLoading(true);
    await onAiGenerateForStamp(editedLogo);
    setIsAiLoading(false);
  };

  const activeInk = getInkColorOption(editedLogo.inkColorId || editedLogo.primaryColor);
  const pixelDims = getExportPixelDimensions(editedLogo, selectedQuality);

  // Flash Stamp Machine Readability Check
  const isTinyPenStamp = (editedLogo.widthCm || 3) <= 3.5 && (editedLogo.heightCm || 1) <= 1.5;
  const lineCount =
    (editedLogo.companyName.trim() ? 1 : 0) +
    (editedLogo.slogan.trim() ? 1 : 0) +
    (editedLogo.footerText?.trim() ? 1 : 0);
  const denseWarning =
    isTinyPenStamp && (lineCount > 2 || editedLogo.companyName.length > 22 || (editedLogo.slogan?.length || 0) > 26);

  const filteredIcons = AVAILABLE_ICONS.filter(
    (i) =>
      i.name.toLowerCase().includes(iconSearch.toLowerCase()) ||
      i.category.toLowerCase().includes(iconSearch.toLowerCase()) ||
      i.tags.some((t) => t.toLowerCase().includes(iconSearch.toLowerCase()))
  );

  const quickFilteredIcons = AVAILABLE_ICONS.filter(
    (i) =>
      i.name.toLowerCase().includes(quickSymbolSearch.toLowerCase()) ||
      i.category.toLowerCase().includes(quickSymbolSearch.toLowerCase()) ||
      i.tags.some((t) => t.toLowerCase().includes(quickSymbolSearch.toLowerCase()))
  );

  // Compute physical aspect preview container sizing cleanly
  const ratio = (editedLogo.widthCm || 3) / Math.max(0.5, editedLogo.heightCm || 1);
  const maxPreviewWidthClass =
    ratio >= 2.2 ? 'max-w-[460px]' : ratio >= 1.3 ? 'max-w-[400px]' : ratio >= 0.8 ? 'max-w-[300px]' : 'max-w-[200px]';

  return (
    <div className={isModal ? 'flex flex-col flex-1 overflow-y-auto lg:overflow-hidden' : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6'}>
      {/* Studio Top Bar (Page Mode) */}
      {!isModal && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
              SIGNLOGO.IN · SELF-DESIGN FLASH STAMP WORKSPACE
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">
              Flash Stamp &amp; Flat Logo Studio
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleAiReimagine}
              disabled={isAiLoading}
              className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Wand2 className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
              <span>{isAiLoading ? 'Generating...' : 'AI Suggest Variations'}</span>
            </button>

            {onOpenPaperPreviews && (
              <button
                type="button"
                onClick={onOpenPaperPreviews}
                className="px-3.5 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View on Paper &amp; Boxes</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 ${isModal ? 'lg:flex-1 lg:overflow-hidden' : 'border border-zinc-200 rounded-2xl overflow-hidden bg-white'}`}>
        {/* Left: True-Ratio Flash Stamp Canvas */}
        <div className="lg:col-span-7 bg-zinc-50 p-3.5 sm:p-8 flex flex-col justify-between gap-4 sm:gap-6">
          {/* Top Canvas Controls: Mode Toggle + Dimensions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex bg-white p-1 rounded-lg border border-zinc-200">
              <button
                type="button"
                onClick={() => setPreviewMode('impression')}
                className={`px-3 min-h-[38px] rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  previewMode === 'impression'
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                <span>{activeInk.name} Ink</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('flash-mask')}
                className={`px-3 min-h-[38px] rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  previewMode === 'flash-mask'
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Flash Film</span>
              </button>
            </div>

            <div className="text-xs font-mono font-semibold text-zinc-600 bg-white px-3 min-h-[38px] flex items-center rounded-lg border border-zinc-200 tabular-nums">
              {editedLogo.widthCm || 3} × {editedLogo.heightCm || 1} cm
            </div>
          </div>

          {/* True Physical Aspect Canvas Stage */}
          <div className="flex-1 flex flex-col items-center justify-center py-2 sm:py-6">
            <div className={`w-full ${maxPreviewWidthClass} mx-auto space-y-2`}>
              {/* Top width ruler line */}
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 px-1 tabular-nums">
                <span>0 cm</span>
                <span className="text-zinc-600 font-semibold">{editedLogo.widthCm} cm width</span>
                <span>{editedLogo.widthCm} cm</span>
              </div>

              <div className={`p-2 bg-white rounded-xl border ${isArrangeMode ? 'border-blue-400 ring-2 ring-blue-100' : 'border-zinc-200'} transition-colors`}>
                <LogoRenderer
                  logo={editedLogo}
                  idOverride={canvasId}
                  flashMaskMode={previewMode === 'flash-mask'}
                  respectAspectRatio={true}
                  draggable={isArrangeMode}
                  activeElement={selectedCanvasElement}
                  onSelectElement={(el) => setSelectedCanvasElement(el)}
                  onOffsetChange={(patch) => updateField(patch)}
                  onRequestQuickEdit={(target) => {
                    setSelectedCanvasElement(target);
                    setQuickPanel(target === 'text' ? 'edit-text' : 'replace-symbol');
                  }}
                  className="w-full rounded-lg border-zinc-200"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1 tabular-nums">
                <span>
                  {isArrangeMode
                    ? 'Drag to move · Pull any corner dot to resize · Double-tap to edit'
                    : previewMode === 'flash-mask'
                    ? 'Flash Machine Mask: Solid black = ink exposed area'
                    : `Single Ink: ${activeInk.name} (${activeInk.hex}) · Flat 0% Shading`}
                </span>
                <span className="font-mono shrink-0 ml-2">{editedLogo.heightCm} cm H</span>
              </div>
            </div>

            {/* Mobile-Friendly Drag, Corner Resize, Quick Edit Text & Replace Symbol Toolbar */}
            <div className="mt-3 w-full max-w-lg bg-white border border-zinc-200 rounded-xl p-2.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsArrangeMode((prev) => !prev)}
                    className={`px-3 min-h-[38px] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                      isArrangeMode
                        ? 'bg-zinc-950 text-white border-zinc-950'
                        : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                    }`}
                  >
                    {isArrangeMode ? <Move className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{isArrangeMode ? 'Drag & Resize' : 'Locked'}</span>
                  </button>

                  {editedLogo.layout !== 'text-only' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCanvasElement('icon');
                        setQuickPanel((p) => (p === 'replace-symbol' ? 'none' : 'replace-symbol'));
                      }}
                      className={`px-3 min-h-[38px] rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                        quickPanel === 'replace-symbol'
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{editedLogo.iconName === 'None' ? 'Add Symbol' : 'Replace Symbol'}</span>
                    </button>
                  )}

                  {editedLogo.layout !== 'icon-only' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCanvasElement('text');
                        setQuickPanel((p) => (p === 'edit-text' ? 'none' : 'edit-text'));
                      }}
                      className={`px-3 min-h-[38px] rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                        quickPanel === 'edit-text'
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50'
                      }`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit Text</span>
                    </button>
                  )}
                </div>

                {hasCustomTransform && (
                  <button
                    type="button"
                    onClick={resetPositions}
                    className="min-h-[36px] px-2.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-[11px] font-semibold text-zinc-700 flex items-center gap-1"
                    title="Reset position & corner size"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Active Element Quick Scale + Fine Nudge Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                <div className="flex items-center gap-1.5">
                  {editedLogo.iconName !== 'None' && editedLogo.layout !== 'text-only' && (
                    <div className="inline-flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
                      <button
                        type="button"
                        onClick={() => setSelectedCanvasElement('icon')}
                        className={`px-2.5 min-h-[32px] rounded-md text-[11px] font-semibold transition-colors ${
                          selectedCanvasElement === 'icon'
                            ? 'bg-white text-zinc-950'
                            : 'text-zinc-500'
                        }`}
                      >
                        Symbol
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedCanvasElement('text')}
                        className={`px-2.5 min-h-[32px] rounded-md text-[11px] font-semibold transition-colors ${
                          selectedCanvasElement === 'text'
                            ? 'bg-white text-zinc-950'
                            : 'text-zinc-500'
                        }`}
                      >
                        Text
                      </button>
                    </div>
                  )}

                  {/* Quick Corner Size - / + Stepper */}
                  {(() => {
                    const activeTarget: 'icon' | 'text' =
                      selectedCanvasElement === 'text' || editedLogo.iconName === 'None' || editedLogo.layout === 'text-only'
                        ? 'text'
                        : 'icon';
                    const pct = Math.round((activeTarget === 'icon' ? iconScaleVal : textScaleVal) * 100);
                    return (
                      <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50">
                        <button
                          type="button"
                          onClick={() => adjustScale(activeTarget, -0.1)}
                          className="min-w-[32px] min-h-[32px] flex items-center justify-center text-zinc-700 active:bg-zinc-200 rounded-l-lg"
                          title="Shrink"
                          aria-label="Shrink selected element"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-[11px] font-mono font-bold text-zinc-800 tabular-nums">
                          {pct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustScale(activeTarget, 0.1)}
                          className="min-w-[32px] min-h-[32px] flex items-center justify-center text-zinc-700 active:bg-zinc-200 rounded-r-lg"
                          title="Enlarge"
                          aria-label="Enlarge selected element"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => nudgeSelected(-4, 0)}
                    className="min-w-[34px] min-h-[34px] rounded-lg border border-zinc-200 bg-zinc-50 active:bg-zinc-200 flex items-center justify-center text-zinc-700"
                    title="Move Left"
                    aria-label="Move Left"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelected(0, -4)}
                    className="min-w-[34px] min-h-[34px] rounded-lg border border-zinc-200 bg-zinc-50 active:bg-zinc-200 flex items-center justify-center text-zinc-700"
                    title="Move Up"
                    aria-label="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelected(0, 4)}
                    className="min-w-[34px] min-h-[34px] rounded-lg border border-zinc-200 bg-zinc-50 active:bg-zinc-200 flex items-center justify-center text-zinc-700"
                    title="Move Down"
                    aria-label="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => nudgeSelected(4, 0)}
                    className="min-w-[34px] min-h-[34px] rounded-lg border border-zinc-200 bg-zinc-50 active:bg-zinc-200 flex items-center justify-center text-zinc-700"
                    title="Move Right"
                    aria-label="Move Right"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Inline Quick Edit Text Panel (Right Under the Canvas) */}
              {quickPanel === 'edit-text' && (
                <div className="pt-3 border-t border-zinc-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-950">Quick Edit Stamp Text</span>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editedLogo.uppercaseText)}
                          onChange={(e) => updateField({ uppercaseText: e.target.checked })}
                          className="accent-zinc-950"
                        />
                        <span>UPPER</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setQuickPanel('none')}
                        className="px-2.5 py-1 rounded-md bg-zinc-950 text-white text-[11px] font-semibold"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={editedLogo.companyName}
                    onChange={(e) => updateField({ companyName: e.target.value })}
                    placeholder="Main Stamp Line"
                    autoFocus
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm font-semibold border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editedLogo.slogan}
                      onChange={(e) => updateField({ slogan: e.target.value })}
                      placeholder="Line 2 (Designation / Phone)"
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                    <input
                      type="text"
                      value={editedLogo.footerText || ''}
                      onChange={(e) => updateField({ footerText: e.target.value })}
                      placeholder="Line 3 (Optional City / GST)"
                      className="w-full min-h-[38px] px-3 py-1.5 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>
              )}

              {/* Inline Simple Symbol Replace Panel (Right Under the Canvas) */}
              {quickPanel === 'replace-symbol' && (
                <div className="pt-3 border-t border-zinc-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-zinc-950">
                      Simple Symbol Replace ({editedLogo.iconName})
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuickPanel('none')}
                      className="px-2.5 py-1 rounded-md bg-zinc-950 text-white text-[11px] font-semibold"
                    >
                      Done
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={quickSymbolSearch}
                      onChange={(e) => setQuickSymbolSearch(e.target.value)}
                      placeholder="Search symbol: doctor, optical, ca, cafe, pet, travel..."
                      className="w-full min-h-[38px] px-3 pr-8 py-1.5 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                    {quickSymbolSearch && (
                      <button
                        type="button"
                        onClick={() => setQuickSymbolSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {['All', 'Office', 'Doctor', 'Advocate', 'CA', 'Shop', 'Cafe', 'School', 'Salon', 'Jewelry', 'Auto', 'Tech', 'Organic', 'Pets', 'Travel'].map((catTag) => (
                      <button
                        key={catTag}
                        type="button"
                        onClick={() => setQuickSymbolSearch(catTag === 'All' ? '' : catTag)}
                        className={`px-2.5 min-h-[30px] rounded-md text-[10px] font-semibold shrink-0 border ${
                          (catTag === 'All' && !quickSymbolSearch) || quickSymbolSearch.toLowerCase() === catTag.toLowerCase()
                            ? 'bg-zinc-950 text-white border-zinc-950'
                            : 'bg-zinc-50 text-zinc-600 border-zinc-200'
                        }`}
                      >
                        {catTag}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                    {quickFilteredIcons.map((ic) => {
                      const IcComp = ic.name === 'None' ? null : (LucideIcons as any)[ic.name];
                      const active = editedLogo.iconName === ic.name;
                      return (
                        <button
                          key={ic.name}
                          type="button"
                          onClick={() => {
                            updateField({
                              iconName: ic.name,
                              layout:
                                ic.name !== 'None' && editedLogo.layout === 'text-only'
                                  ? 'horizontal'
                                  : editedLogo.layout
                            });
                            setSelectedCanvasElement(ic.name === 'None' ? 'text' : 'icon');
                          }}
                          className={`min-h-[50px] p-1.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
                            active
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                          }`}
                          title={ic.name}
                        >
                          {IcComp ? <IcComp className="w-4 h-4" /> : <span className="text-[9px] font-bold">NONE</span>}
                          <span className="text-[9px] truncate w-full text-center leading-tight">{ic.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {denseWarning && (
              <div className="mt-3 max-w-md w-full bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Pen / Small Stamp Tip:</strong> For crisp exposure on a {editedLogo.widthCm} × {editedLogo.heightCm} cm stamp, keep to 1–2 concise lines and avoid overly long text.
                </span>
              </div>
            )}
          </div>

          {/* Bottom Quick Export Bar */}
          <div className="space-y-2.5">
            <div className="bg-white p-2 rounded-xl border border-zinc-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 pl-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  PNG Quality
                </span>
                <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg">
                  {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setSelectedQuality(q)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                        selectedQuality === q
                          ? 'bg-zinc-950 text-white'
                          : 'text-zinc-600 hover:text-zinc-950'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pr-1">
                <span className="text-[11px] font-mono text-zinc-500 tabular-nums hidden sm:inline">
                  {pixelDims.width} × {pixelDims.height} px
                </span>
                <button
                  type="button"
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold flex items-center gap-1"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>All Export Options</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOrderModalMode('physical-stamp')}
                className="flex-1 min-w-[190px] py-2.5 px-4 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors tabular-nums"
              >
                <Stamp className="w-4 h-4" />
                <span>Order Flash Stamp · ₹{stampPrice} (Free 4K + SVG)</span>
              </button>

              {isUnlocked ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleQuickExport('png')}
                    disabled={isExporting}
                    className="py-2.5 px-3.5 rounded-lg border border-zinc-950 bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>{selectedQuality.toUpperCase()} PNG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickExport('svg')}
                    disabled={isExporting}
                    className="py-2.5 px-3.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>SVG</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOrderModalMode('digital-files')}
                    className="py-2.5 px-3.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors tabular-nums"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Buy Original 4K &amp; SVG · ₹{DIGITAL_PACK_PRICE_INR}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadWatermarkedProof}
                    disabled={isExporting}
                    className="py-2.5 px-3 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-semibold text-xs transition-colors disabled:opacity-50"
                    title="Download watermarked preview proof"
                  >
                    Free Proof
                  </button>
                </>
              )}
            </div>

            {exportSuccess && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Downloaded {exportSuccess} for {editedLogo.widthCm} × {editedLogo.heightCm} cm stamp.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Stamp Customization Controls */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-zinc-200 bg-white flex flex-col overflow-hidden">
          {/* Control Tabs */}
          <div className="grid grid-cols-4 border-b border-zinc-200 bg-zinc-50 p-1 gap-1 shrink-0">
            {[
              { id: 'text', label: 'Text', Icon: Type },
              { id: 'size', label: 'Size', Icon: Maximize2 },
              { id: 'ink', label: 'Ink (6)', Icon: Palette },
              { id: 'icon', label: 'Symbols', Icon: Layout }
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveControlTab(id as any)}
                className={`min-h-[44px] px-2 rounded-lg text-xs font-semibold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 ${
                  activeControlTab === id
                    ? 'bg-white text-zinc-950 border border-zinc-200'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {/* Controls Scroll Area */}
          <div className="p-4 sm:p-5 lg:overflow-y-auto flex-1 space-y-5">
            {/* TAB 1: TEXT & FONT */}
            {activeControlTab === 'text' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-zinc-700">Main Stamp Line</label>
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editedLogo.uppercaseText)}
                        onChange={(e) => updateField({ uppercaseText: e.target.checked })}
                        className="accent-zinc-950"
                      />
                      <span>UPPERCASE</span>
                    </label>
                  </div>
                  <input
                    type="text"
                    value={editedLogo.companyName}
                    onChange={(e) => updateField({ companyName: e.target.value })}
                    placeholder="e.g. SIGNLOGO STUDIO"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg font-semibold focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Second Line (Designation / Tagline / Phone)</label>
                  <input
                    type="text"
                    value={editedLogo.slogan}
                    onChange={(e) => updateField({ slogan: e.target.value })}
                    placeholder="e.g. WWW.SIGNLOGO.IN"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Third Line (Optional City / GST / Reg No.)</label>
                  <input
                    type="text"
                    value={editedLogo.footerText || ''}
                    onChange={(e) => updateField({ footerText: e.target.value })}
                    placeholder="Optional for 5×2 cm, 3×3 cm, or 4×4 cm stamps"
                    className="w-full px-3 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Stamp Font</label>
                  <div className="grid grid-cols-1 gap-1.5 max-h-44 overflow-y-auto pr-1">
                    {AVAILABLE_FONTS.map((font) => (
                      <button
                        key={font.name}
                        type="button"
                        onClick={() => updateField({ fontFamily: font.name as FontOption })}
                        className={`px-3 py-2 text-left rounded-lg border text-xs flex items-center justify-between transition-colors ${
                          editedLogo.fontFamily === font.name
                            ? 'border-zinc-950 bg-zinc-950 text-white font-semibold'
                            : 'border-zinc-200 text-zinc-800 hover:bg-zinc-50'
                        }`}
                      >
                        <span style={{ fontFamily: font.name }}>{font.label}</span>
                        <span className={`text-[10px] ${editedLogo.fontFamily === font.name ? 'text-zinc-300' : 'text-zinc-400'}`}>
                          {font.style}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1 tabular-nums">
                      <span>Main Size</span>
                      <span>{editedLogo.companyTextSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="14"
                      max="40"
                      value={editedLogo.companyTextSize}
                      onChange={(e) => updateField({ companyTextSize: Number(e.target.value) })}
                      className="w-full accent-zinc-950"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1 tabular-nums">
                      <span>Spacing</span>
                      <span>{editedLogo.letterSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      value={editedLogo.letterSpacing}
                      onChange={(e) => updateField({ letterSpacing: Number(e.target.value) })}
                      className="w-full accent-zinc-950"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STAMP SIZE & BORDER FRAME */}
            {activeControlTab === 'size' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    SignLogo Standard Stamp Sizes
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {STAMP_SIZE_PRESETS.map((preset) => {
                      const active = editedLogo.stampSizeId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPresetSize(preset.id)}
                          className={`p-2.5 rounded-lg border text-left transition-colors ${
                            active
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 hover:border-zinc-400 text-zinc-800'
                          }`}
                        >
                          <div className="text-xs font-bold font-mono tabular-nums">{preset.shortLabel}</div>
                          <div className={`text-[10px] truncate mt-0.5 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            {preset.label.replace(preset.shortLabel, '').trim() || preset.shape}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom W x H cm */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-100">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Custom Width (cm)</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      step="0.5"
                      value={editedLogo.widthCm}
                      onChange={(e) =>
                        updateField({
                          stampSizeId: 'custom',
                          widthCm: Math.max(1, Math.min(12, Number(e.target.value) || 1))
                        })
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Custom Height (cm)</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      step="0.5"
                      value={editedLogo.heightCm}
                      onChange={(e) =>
                        updateField({
                          stampSizeId: 'custom',
                          heightCm: Math.max(1, Math.min(12, Number(e.target.value) || 1))
                        })
                      }
                      className="w-full px-3 py-1.5 text-xs font-mono border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                </div>

                {/* Shape & Border Style */}
                <div className="pt-2 border-t border-zinc-100 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Stamp Shape</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['rect', 'square', 'circle', 'oval'] as StampShape[]).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => updateField({ stampShape: sh })}
                          className={`py-2 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                            editedLogo.stampShape === sh
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                          }`}
                        >
                          {sh}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Outer Frame Border</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['none', 'single', 'double', 'dashed'] as StampBorderStyle[]).map((bs) => (
                        <button
                          key={bs}
                          type="button"
                          onClick={() => updateField({ borderStyle: bs })}
                          className={`py-2 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                            editedLogo.borderStyle === bs
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                          }`}
                        >
                          {bs}
                        </button>
                      ))}
                    </div>
                  </div>

                  {editedLogo.borderStyle !== 'none' && (
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1 tabular-nums">
                        <span>Border Line Thickness</span>
                        <span>{editedLogo.borderWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={editedLogo.borderWidth}
                        onChange={(e) => updateField({ borderWidth: Number(e.target.value) })}
                        className="w-full accent-zinc-950"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: STRICT 6 FLASH INK COLORS */}
            {activeControlTab === 'ink' && (
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-600 leading-relaxed">
                  Flash stamp machines expose selected artwork in <strong>one solid ink color</strong> with zero shading or gradients. Only these 6 SignLogo ink colors are supported:
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {INK_COLORS.map((ink) => {
                    const selected = activeInk.id === ink.id;
                    return (
                      <button
                        key={ink.id}
                        type="button"
                        onClick={() => handleSelectInk(ink.id)}
                        className={`p-3 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                          selected
                            ? 'border-zinc-950 bg-zinc-50 ring-1 ring-zinc-950'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-zinc-300 shrink-0 mt-0.5"
                          style={{ backgroundColor: ink.hex }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-zinc-950 flex items-center gap-1.5">
                            <span>{ink.name}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-zinc-950" />}
                          </div>
                          <div className="text-[10px] text-zinc-500 mt-0.5 leading-snug">
                            {ink.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: ICON & LAYOUT */}
            {activeControlTab === 'icon' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Stamp Layout</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'horizontal', label: 'Horizontal (Pen / Rect)' },
                      { id: 'vertical', label: 'Vertical Stacked' },
                      { id: 'badge', label: 'Seal / Center Badge' },
                      { id: 'text-only', label: 'Text Only (No Icon)' },
                      { id: 'icon-only', label: 'Icon Mark Only' }
                    ].map((lay) => (
                      <button
                        key={lay.id}
                        type="button"
                        onClick={() =>
                          updateField({
                            layout: lay.id as LayoutStyle,
                            iconOffsetX: 0,
                            iconOffsetY: 0,
                            textOffsetX: 0,
                            textOffsetY: 0
                          })
                        }
                        className={`min-h-[44px] p-2.5 rounded-lg border text-left text-xs font-semibold transition-colors ${
                          editedLogo.layout === lay.id
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        {lay.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-zinc-700">
                      Flat Vector Symbols ({filteredIcons.length} / {AVAILABLE_ICONS.length - 1})
                    </label>
                    {iconSearch && (
                      <button
                        type="button"
                        onClick={() => setIconSearch('')}
                        className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-950 flex items-center gap-0.5"
                      >
                        <X className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                  <div className="relative mb-2">
                    <input
                      type="text"
                      placeholder="Search doctor, optical, dental, upi, rupee, pet, hotel, music..."
                      value={iconSearch}
                      onChange={(e) => setIconSearch(e.target.value)}
                      className="w-full min-h-[42px] px-3 pr-9 py-2 text-xs border border-zinc-300 rounded-lg focus:outline-none focus:border-zinc-950"
                    />
                    {iconSearch && (
                      <button
                        type="button"
                        onClick={() => setIconSearch('')}
                        aria-label="Clear symbol search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-900"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2">
                    {['All', 'Office', 'Doctor', 'Advocate', 'CA', 'Pharmacy', 'Shop', 'Cafe', 'School', 'Real Estate', 'Logistics', 'Salon', 'Jewelry', 'Auto', 'Fitness', 'Photo', 'Tech', 'Organic', 'Pets', 'Travel', 'Music'].map((catTag) => (
                      <button
                        key={catTag}
                        type="button"
                        onClick={() => setIconSearch(catTag === 'All' ? '' : catTag)}
                        className={`px-3 min-h-[34px] rounded-md text-[11px] font-semibold shrink-0 border transition-colors ${
                          (catTag === 'All' && !iconSearch) || iconSearch.toLowerCase() === catTag.toLowerCase()
                            ? 'bg-zinc-950 text-white border-zinc-950'
                            : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        {catTag}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
                    {filteredIcons.map((ic) => {
                      const IcComp = ic.name === 'None' ? null : (LucideIcons as any)[ic.name];
                      const active = editedLogo.iconName === ic.name;
                      return (
                        <button
                          key={ic.name}
                          type="button"
                          onClick={() => {
                            updateField({ iconName: ic.name });
                            setSelectedCanvasElement('icon');
                          }}
                          className={`min-h-[60px] p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${
                            active
                              ? 'border-zinc-950 bg-zinc-950 text-white'
                              : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                          }`}
                        >
                          {IcComp ? <IcComp className="w-5 h-5" /> : <span className="text-[10px] font-bold">NONE</span>}
                          <span className="text-[10px] truncate w-full text-center">{ic.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {editedLogo.iconName !== 'None' && editedLogo.layout !== 'text-only' && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1 tabular-nums">
                        <span>Icon Size</span>
                        <span>{editedLogo.iconSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="16"
                        max="64"
                        value={editedLogo.iconSize}
                        onChange={(e) => updateField({ iconSize: Number(e.target.value) })}
                        className="w-full accent-zinc-950"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold text-zinc-700 mb-1 tabular-nums">
                        <span>Rotation</span>
                        <span>{editedLogo.iconPosition || 0}°</span>
                      </div>
                      <input
                        type="range"
                        min="-45"
                        max="45"
                        value={editedLogo.iconPosition || 0}
                        onChange={(e) => updateField({ iconPosition: Number(e.target.value) })}
                        className="w-full accent-zinc-950"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          {isModal && (
            <div className="p-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-600 hover:bg-zinc-200/70"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveLogo(editedLogo);
                  onClose?.();
                }}
                className="px-5 py-2 rounded-lg text-xs font-semibold bg-zinc-950 hover:bg-zinc-800 text-white flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Apply to Stamp Studio</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Export Options Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        logo={editedLogo}
        isUnlocked={isUnlocked}
        onOpenOrderModal={(mode) => {
          setIsExportModalOpen(false);
          setOrderModalMode(mode);
        }}
        sourceElementId={canvasId}
      />

      {/* Order Physical Stamp / Buy Original Files Modal */}
      <OrderStampModal
        isOpen={orderModalMode !== null}
        onClose={() => setOrderModalMode(null)}
        logo={editedLogo}
        initialMode={orderModalMode || 'physical-stamp'}
        onOrderComplete={(order, unlockFiles) => {
          onOrderComplete?.(order, unlockFiles);
        }}
        onGoToOrderTracker={(order) => {
          setOrderModalMode(null);
          if (isModal) onClose?.();
          onGoToOrderTracker?.(order);
        }}
        sourceElementId={canvasId}
      />
    </div>
  );
};
