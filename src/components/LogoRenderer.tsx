import React, { useRef, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { LogoData } from '../types';
import { getInkColorOption } from '../data/iconsAndFonts';

export type DraggableElement = 'icon' | 'text' | null;

type ResizeCorner = 'nw' | 'ne' | 'sw' | 'se';

export type CanvasPatch = Partial<
  Pick<
    LogoData,
    'iconOffsetX' | 'iconOffsetY' | 'textOffsetX' | 'textOffsetY' | 'iconScale' | 'textScale'
  >
>;

interface LogoRendererProps {
  logo: LogoData;
  idOverride?: string;
  className?: string;
  showBackground?: boolean;
  flashMaskMode?: boolean;
  respectAspectRatio?: boolean;
  scale?: number;
  draggable?: boolean;
  activeElement?: DraggableElement;
  onSelectElement?: (el: DraggableElement) => void;
  onOffsetChange?: (patch: CanvasPatch) => void;
  onRequestQuickEdit?: (target: 'icon' | 'text') => void;
  onClick?: () => void;
}

function estimateTextWidth(text: string, fontSize: number, letterSpacing: number): number {
  if (!text) return 0;
  const isAllUpper = text === text.toUpperCase() && text !== text.toLowerCase();
  const charFactor = isAllUpper ? 0.68 : 0.59;
  return text.length * fontSize * charFactor + Math.max(0, text.length - 1) * Math.max(0, letterSpacing);
}

export const LogoRenderer: React.FC<LogoRendererProps> = ({
  logo,
  idOverride,
  className = '',
  showBackground = true,
  flashMaskMode = false,
  respectAspectRatio = false,
  scale = 1,
  draggable = false,
  activeElement = null,
  onSelectElement,
  onOffsetChange,
  onRequestQuickEdit,
  onClick
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStateRef = useRef<{
    target: 'icon' | 'text';
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
    pointerId: number;
  } | null>(null);

  const resizeStateRef = useRef<{
    target: 'icon' | 'text';
    centerClientX: number;
    centerClientY: number;
    startDistance: number;
    startScale: number;
    pointerId: number;
  } | null>(null);

  const lastTapRef = useRef<{ target: 'icon' | 'text'; time: number } | null>(null);

  const [draggingTarget, setDraggingTarget] = useState<DraggableElement>(null);
  const [resizingTarget, setResizingTarget] = useState<DraggableElement>(null);
  const [snapGuide, setSnapGuide] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });

  const inkOption = getInkColorOption(logo.inkColorId || logo.primaryColor);
  const inkColor = flashMaskMode ? '#000000' : inkOption.hex;
  const surfaceColor = flashMaskMode ? '#FFFFFF' : inkOption.surfaceHex;

  const hasIcon =
    Boolean(logo.iconName) &&
    logo.iconName !== 'None' &&
    logo.layout !== 'text-only';
  const IconComponent = hasIcon
    ? (LucideIcons as any)[logo.iconName] || LucideIcons.Stamp
    : null;

  const wCm = Math.max(0.5, logo.widthCm || 3);
  const hCm = Math.max(0.5, logo.heightCm || 1);
  const svgW = Math.round(wCm * 120);
  const svgH = Math.round(hCm * 120);

  const hasBorder = logo.borderStyle && logo.borderStyle !== 'none';
  const bw = Math.max(1.5, (logo.borderWidth || 2) * 1.35);
  const outerMargin = 6;
  const isDouble = logo.borderStyle === 'double';
  const doubleGap = Math.max(4, bw * 2.2);
  const borderInset = hasBorder
    ? outerMargin + bw + (isDouble ? doubleGap + bw * 0.6 : 0)
    : outerMargin;
  const safePad = 10;

  // Compute safe inscribed rectangular box inside any stamp shape
  let safeW = svgW - (borderInset + safePad) * 2;
  let safeH = svgH - (borderInset + safePad) * 2;

  if (logo.stampShape === 'circle') {
    const r = Math.min(svgW, svgH) / 2 - borderInset;
    safeW = Math.max(40, r * 1.48);
    safeH = Math.max(40, r * 1.36);
  } else if (logo.stampShape === 'oval') {
    const rx = svgW / 2 - borderInset;
    const ry = svgH / 2 - borderInset;
    safeW = Math.max(40, rx * 1.50);
    safeH = Math.max(36, ry * 1.38);
  }

  const companyDisplay = logo.uppercaseText
    ? (logo.companyName || 'SIGNLOGO').toUpperCase()
    : logo.companyName || 'SIGNLOGO';
  const sloganDisplay = logo.uppercaseText
    ? (logo.slogan || '').toUpperCase()
    : logo.slogan || '';
  const footerDisplay = logo.uppercaseText
    ? (logo.footerText || '').toUpperCase()
    : logo.footerText || '';

  const showText = logo.layout !== 'icon-only';
  const showIcon = Boolean(IconComponent);
  const isHorizontal = logo.layout === 'horizontal' && showIcon && showText;
  const isIconOnly = logo.layout === 'icon-only' && showIcon;

  const fontFamily = `"${logo.fontFamily || 'Plus Jakarta Sans'}", sans-serif`;
  const letterSpacing = logo.letterSpacing ?? 1;
  const subSpacing = letterSpacing + 0.5;
  const rotDeg = logo.iconPosition || 0;

  const iconOffsetX = Number(logo.iconOffsetX) || 0;
  const iconOffsetY = Number(logo.iconOffsetY) || 0;
  const textOffsetX = Number(logo.textOffsetX) || 0;
  const textOffsetY = Number(logo.textOffsetY) || 0;
  const iconScale = Math.max(0.35, Math.min(2.5, Number(logo.iconScale) || 1));
  const textScale = Math.max(0.45, Math.min(2.4, Number(logo.textScale) || 1));

  // Auto-fit layout measurements
  const hasSub = Boolean(sloganDisplay.trim());
  const hasFoot = Boolean(footerDisplay.trim());

  let iconBox = 0;
  let iconX = 0;
  let iconY = 0;
  let mainSize = 20;
  let subSize = 10;
  let footSize = 9;
  let textAnchor: 'start' | 'middle' = 'middle';
  let textX = svgW / 2;
  let mainY = svgH / 2;
  let subY = svgH / 2;
  let footY = svgH / 2;
  let textBlockBounds = { x: svgW / 4, y: svgH / 4, w: svgW / 2, h: svgH / 2 };

  if (isIconOnly) {
    iconBox = Math.min(safeW, safeH) * 0.76 * scale;
    iconX = (svgW - iconBox) / 2;
    iconY = (svgH - iconBox) / 2;
  } else if (isHorizontal) {
    iconBox = Math.min(safeH * 0.74, safeW * 0.24, Math.max(20, (logo.iconSize || 30) * 1.3));
    const gap = Math.max(8, Math.round(iconBox * 0.28));
    const availTextW = Math.max(40, safeW - iconBox - gap);

    mainSize = Math.min(safeH * 0.48, Math.max(14, (logo.companyTextSize || 22) * 1.25));
    while (mainSize > 8 && estimateTextWidth(companyDisplay, mainSize, letterSpacing) > availTextW) {
      mainSize -= 0.5;
    }

    subSize = Math.min(mainSize * 0.54, Math.max(8, (logo.sloganTextSize || 10) * 1.15));
    while (hasSub && subSize > 6.5 && estimateTextWidth(sloganDisplay, subSize, subSpacing) > availTextW) {
      subSize -= 0.5;
    }

    footSize = Math.min(subSize * 0.92, 11);
    while (hasFoot && footSize > 6 && estimateTextWidth(footerDisplay, footSize, subSpacing) > availTextW) {
      footSize -= 0.5;
    }

    let lineGap1 = hasSub ? Math.max(3, Math.round(mainSize * 0.22)) : 0;
    let lineGap2 = hasFoot ? Math.max(2, Math.round(subSize * 0.22)) : 0;
    let totalLinesH = mainSize + (hasSub ? lineGap1 + subSize : 0) + (hasFoot ? lineGap2 + footSize : 0);

    if (totalLinesH > safeH) {
      const k = safeH / totalLinesH;
      mainSize = Math.max(7, mainSize * k);
      subSize = Math.max(6, subSize * k);
      footSize = Math.max(5.5, footSize * k);
      lineGap1 *= k;
      lineGap2 *= k;
      totalLinesH = safeH;
    }

    const actualTextW = Math.min(
      availTextW,
      Math.max(
        estimateTextWidth(companyDisplay, mainSize, letterSpacing),
        hasSub ? estimateTextWidth(sloganDisplay, subSize, subSpacing) : 0,
        hasFoot ? estimateTextWidth(footerDisplay, footSize, subSpacing) : 0
      )
    );

    const groupW = iconBox + gap + actualTextW;
    const startX = (svgW - groupW) / 2;
    iconX = startX;
    iconY = (svgH - iconBox) / 2;

    textAnchor = 'start';
    textX = startX + iconBox + gap;

    const topY = (svgH - totalLinesH) / 2;
    mainY = topY + mainSize * 0.84;
    subY = mainY + lineGap1 + subSize * 0.84;
    footY = subY + lineGap2 + footSize * 0.84;
    textBlockBounds = { x: textX - 4, y: topY - 4, w: actualTextW + 8, h: totalLinesH + 8 };
  } else {
    // Centered vertical, badge, or text-only
    iconBox = showIcon
      ? Math.min(safeH * 0.36, safeW * 0.34, Math.max(18, (logo.iconSize || 32) * 1.2))
      : 0;
    const iconGap = showIcon ? Math.max(4, Math.round(safeH * 0.06)) : 0;
    const availTextH = Math.max(18, safeH - iconBox - iconGap);
    const availTextW = Math.max(40, safeW);

    mainSize = Math.min(availTextH * 0.56, Math.max(14, (logo.companyTextSize || 22) * 1.25));
    while (mainSize > 8 && estimateTextWidth(companyDisplay, mainSize, letterSpacing) > availTextW) {
      mainSize -= 0.5;
    }

    subSize = Math.min(mainSize * 0.54, Math.max(8, (logo.sloganTextSize || 10) * 1.15));
    while (hasSub && subSize > 6.5 && estimateTextWidth(sloganDisplay, subSize, subSpacing) > availTextW) {
      subSize -= 0.5;
    }

    footSize = Math.min(subSize * 0.92, 11);
    while (hasFoot && footSize > 6 && estimateTextWidth(footerDisplay, footSize, subSpacing) > availTextW) {
      footSize -= 0.5;
    }

    let lineGap1 = hasSub ? Math.max(3, Math.round(mainSize * 0.22)) : 0;
    let lineGap2 = hasFoot ? Math.max(2, Math.round(subSize * 0.22)) : 0;
    let linesH = mainSize + (hasSub ? lineGap1 + subSize : 0) + (hasFoot ? lineGap2 + footSize : 0);

    if (linesH > availTextH) {
      const k = availTextH / linesH;
      mainSize = Math.max(6.5, mainSize * k);
      subSize = Math.max(5.5, subSize * k);
      footSize = Math.max(5, footSize * k);
      lineGap1 *= k;
      lineGap2 *= k;
      linesH = availTextH;
    }

    const totalBlockH = (showIcon ? iconBox + iconGap : 0) + linesH;
    let cursorY = (svgH - totalBlockH) / 2;

    if (showIcon) {
      iconX = (svgW - iconBox) / 2;
      iconY = cursorY;
      cursorY += iconBox + iconGap;
    }

    const textTopY = cursorY;
    textAnchor = 'middle';
    textX = svgW / 2;
    mainY = cursorY + mainSize * 0.84;
    subY = mainY + lineGap1 + subSize * 0.84;
    footY = subY + lineGap2 + footSize * 0.84;

    const estW = Math.min(
      availTextW,
      Math.max(
        estimateTextWidth(companyDisplay, mainSize, letterSpacing),
        hasSub ? estimateTextWidth(sloganDisplay, subSize, subSpacing) : 0,
        hasFoot ? estimateTextWidth(footerDisplay, footSize, subSpacing) : 0
      )
    );
    textBlockBounds = {
      x: svgW / 2 - estW / 2 - 4,
      y: textTopY - 4,
      w: estW + 8,
      h: linesH + 8
    };
  }

  // Scaled centers for intuitive corner-handle resizing
  const iconCenterX = iconX + iconBox / 2 + iconOffsetX;
  const iconCenterY = iconY + iconBox / 2 + iconOffsetY;
  const scaledIconW = iconBox * iconScale;
  const scaledIconH = iconBox * iconScale;
  const iconSelRect = {
    x: iconCenterX - scaledIconW / 2 - 6,
    y: iconCenterY - scaledIconH / 2 - 6,
    w: scaledIconW + 12,
    h: scaledIconH + 12
  };

  const textBaseCenterX = textBlockBounds.x + textBlockBounds.w / 2;
  const textBaseCenterY = textBlockBounds.y + textBlockBounds.h / 2;
  const textCenterX = textBaseCenterX + textOffsetX;
  const textCenterY = textBaseCenterY + textOffsetY;
  const scaledTextW = Math.max(24, textBlockBounds.w * textScale);
  const scaledTextH = Math.max(18, textBlockBounds.h * textScale);
  const textSelRect = {
    x: textCenterX - scaledTextW / 2 - 4,
    y: textCenterY - scaledTextH / 2 - 4,
    w: scaledTextW + 8,
    h: scaledTextH + 8
  };

  // Visual handle sizing calibrated to viewBox width so handles stay comfortably tappable
  const unitRatio = Math.max(0.75, Math.min(2.2, svgW / 360));
  const handleR = 4.8 * unitRatio;
  const handleHitR = 14 * unitRatio;

  const clientFromSvg = (sx: number, sy: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
    return {
      x: rect.left + (sx / svgW) * rect.width,
      y: rect.top + (sy / svgH) * rect.height
    };
  };

  const handleDragStart = (target: 'icon' | 'text') => (e: React.PointerEvent<SVGGElement>) => {
    if (!draggable || !onOffsetChange || !svgRef.current) return;
    e.stopPropagation();

    // Detect quick double-tap / double-click on mobile & desktop for instant edit / symbol replace
    const now = Date.now();
    if (lastTapRef.current && lastTapRef.current.target === target && now - lastTapRef.current.time < 320) {
      lastTapRef.current = null;
      onSelectElement?.(target);
      onRequestQuickEdit?.(target);
      return;
    }
    lastTapRef.current = { target, time: now };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    onSelectElement?.(target);
    setDraggingTarget(target);
    dragStateRef.current = {
      target,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startOffsetX: target === 'icon' ? iconOffsetX : textOffsetX,
      startOffsetY: target === 'icon' ? iconOffsetY : textOffsetY,
      pointerId: e.pointerId
    };
  };

  const handleDragMove = (e: React.PointerEvent<SVGGElement>) => {
    const state = dragStateRef.current;
    if (!state || !svgRef.current || !onOffsetChange) return;
    e.stopPropagation();

    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawDx = (e.clientX - state.startClientX) * (svgW / rect.width);
    const rawDy = (e.clientY - state.startClientY) * (svgH / rect.height);

    const maxX = Math.max(40, svgW * 0.45);
    const maxY = Math.max(30, svgH * 0.45);

    let nextX = Math.max(-maxX, Math.min(maxX, state.startOffsetX + rawDx));
    let nextY = Math.max(-maxY, Math.min(maxY, state.startOffsetY + rawDy));

    const snapThreshold = 4.5;
    const snapX = Math.abs(nextX) <= snapThreshold;
    const snapY = Math.abs(nextY) <= snapThreshold;
    if (snapX) nextX = 0;
    if (snapY) nextY = 0;

    setSnapGuide({ x: snapX, y: snapY });

    const round1 = (v: number) => Math.round(v * 10) / 10;
    if (state.target === 'icon') {
      onOffsetChange({ iconOffsetX: round1(nextX), iconOffsetY: round1(nextY) });
    } else {
      onOffsetChange({ textOffsetX: round1(nextX), textOffsetY: round1(nextY) });
    }
  };

  const handleDragEnd = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragStateRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(dragStateRef.current.pointerId);
    } catch {
      // ignore
    }
    dragStateRef.current = null;
    setDraggingTarget(null);
    setSnapGuide({ x: false, y: false });
  };

  const handleResizeStart = (target: 'icon' | 'text', cxSvg: number, cySvg: number) => (
    e: React.PointerEvent<SVGGElement>
  ) => {
    if (!draggable || !onOffsetChange || !svgRef.current) return;
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    onSelectElement?.(target);
    const center = clientFromSvg(cxSvg, cySvg);
    const startDist = Math.max(
      14,
      Math.hypot(e.clientX - center.x, e.clientY - center.y)
    );
    setResizingTarget(target);
    resizeStateRef.current = {
      target,
      centerClientX: center.x,
      centerClientY: center.y,
      startDistance: startDist,
      startScale: target === 'icon' ? iconScale : textScale,
      pointerId: e.pointerId
    };
  };

  const handleResizeMove = (e: React.PointerEvent<SVGGElement>) => {
    const state = resizeStateRef.current;
    if (!state || !onOffsetChange) return;
    e.stopPropagation();

    const currentDist = Math.max(
      6,
      Math.hypot(e.clientX - state.centerClientX, e.clientY - state.centerClientY)
    );
    const rawScale = (currentDist / state.startDistance) * state.startScale;
    const minS = state.target === 'icon' ? 0.35 : 0.45;
    const maxS = state.target === 'icon' ? 2.5 : 2.4;
    const clamped = Math.max(minS, Math.min(maxS, Math.round(rawScale * 100) / 100));

    if (state.target === 'icon') {
      onOffsetChange({ iconScale: clamped });
    } else {
      onOffsetChange({ textScale: clamped });
    }
  };

  const handleResizeEnd = (e: React.PointerEvent<SVGGElement>) => {
    if (!resizeStateRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(resizeStateRef.current.pointerId);
    } catch {
      // ignore
    }
    resizeStateRef.current = null;
    setResizingTarget(null);
  };

  const dashArray = logo.borderStyle === 'dashed' ? `${bw * 3} ${bw * 2}` : undefined;
  const aspectStyle: React.CSSProperties = respectAspectRatio
    ? { aspectRatio: `${wCm} / ${hCm}` }
    : {};
  const guideColor = inkOption.id === 'white' ? '#60A5FA' : '#2563EB';

  const renderResizeHandles = (
    target: 'icon' | 'text',
    box: { x: number; y: number; w: number; h: number },
    cx: number,
    cy: number
  ) => {
    const corners: { id: ResizeCorner; x: number; y: number; cursor: string }[] = [
      { id: 'nw', x: box.x, y: box.y, cursor: 'nwse-resize' },
      { id: 'ne', x: box.x + box.w, y: box.y, cursor: 'nesw-resize' },
      { id: 'sw', x: box.x, y: box.y + box.h, cursor: 'nesw-resize' },
      { id: 'se', x: box.x + box.w, y: box.y + box.h, cursor: 'nwse-resize' }
    ];

    return (
      <g>
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          fill="none"
          stroke={guideColor}
          strokeWidth={1.3 * Math.max(0.9, unitRatio * 0.85)}
          strokeDasharray={`${3.5 * unitRatio} ${2.5 * unitRatio}`}
          rx={3 * unitRatio}
          pointerEvents="none"
        />
        {corners.map((corner) => (
          <g
            key={corner.id}
            onPointerDown={handleResizeStart(target, cx, cy)}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeEnd}
            onPointerCancel={handleResizeEnd}
            onClick={(e) => e.stopPropagation()}
            style={{ cursor: corner.cursor, touchAction: 'none' }}
          >
            {/* Large invisible hitbox for effortless thumb dragging */}
            <circle cx={corner.x} cy={corner.y} r={handleHitR} fill="transparent" />
            {/* Crisp visible corner handle */}
            <circle
              cx={corner.x}
              cy={corner.y}
              r={handleR}
              fill="#FFFFFF"
              stroke={guideColor}
              strokeWidth={1.9 * Math.max(0.85, unitRatio * 0.8)}
            />
          </g>
        ))}
      </g>
    );
  };

  return (
    <div
      id={idOverride || `logo-canvas-${logo.id}`}
      onClick={() => {
        if (draggable) onSelectElement?.(null);
        onClick?.();
      }}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        backgroundColor: showBackground ? surfaceColor : 'transparent',
        touchAction: draggable ? 'none' : undefined,
        ...aspectStyle
      }}
      className={`relative flex items-center justify-center overflow-hidden border border-zinc-200 transition-colors select-none p-2 sm:p-3 ${
        onClick && !draggable ? 'cursor-pointer hover:border-zinc-400' : ''
      } ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${svgW} ${svgH}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ touchAction: draggable ? 'none' : undefined }}
        className={`w-full h-full block ${draggable ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        {/* Smart Center Alignment Snap Guides */}
        {draggable && (draggingTarget || resizingTarget) && snapGuide.x && (
          <line
            x1={svgW / 2}
            y1={0}
            x2={svgW / 2}
            y2={svgH}
            stroke={guideColor}
            strokeWidth={1.2}
            strokeDasharray="4 3"
            opacity={0.75}
            pointerEvents="none"
          />
        )}
        {draggable && (draggingTarget || resizingTarget) && snapGuide.y && (
          <line
            x1={0}
            y1={svgH / 2}
            x2={svgW}
            y2={svgH / 2}
            stroke={guideColor}
            strokeWidth={1.2}
            strokeDasharray="4 3"
            opacity={0.75}
            pointerEvents="none"
          />
        )}

        {/* Crisp Flat Single-Color Border */}
        {hasBorder && logo.stampShape === 'circle' && (
          <>
            <circle
              cx={svgW / 2}
              cy={svgH / 2}
              r={Math.max(10, Math.min(svgW, svgH) / 2 - outerMargin - bw / 2)}
              fill="none"
              stroke={inkColor}
              strokeWidth={bw}
              strokeDasharray={dashArray}
              pointerEvents="none"
            />
            {isDouble && (
              <circle
                cx={svgW / 2}
                cy={svgH / 2}
                r={Math.max(6, Math.min(svgW, svgH) / 2 - outerMargin - bw / 2 - doubleGap)}
                fill="none"
                stroke={inkColor}
                strokeWidth={Math.max(1, bw * 0.6)}
                pointerEvents="none"
              />
            )}
          </>
        )}

        {hasBorder && logo.stampShape === 'oval' && (
          <>
            <ellipse
              cx={svgW / 2}
              cy={svgH / 2}
              rx={Math.max(12, svgW / 2 - outerMargin - bw / 2)}
              ry={Math.max(10, svgH / 2 - outerMargin - bw / 2)}
              fill="none"
              stroke={inkColor}
              strokeWidth={bw}
              strokeDasharray={dashArray}
              pointerEvents="none"
            />
            {isDouble && (
              <ellipse
                cx={svgW / 2}
                cy={svgH / 2}
                rx={Math.max(8, svgW / 2 - outerMargin - bw / 2 - doubleGap)}
                ry={Math.max(6, svgH / 2 - outerMargin - bw / 2 - doubleGap)}
                fill="none"
                stroke={inkColor}
                strokeWidth={Math.max(1, bw * 0.6)}
                pointerEvents="none"
              />
            )}
          </>
        )}

        {hasBorder && (logo.stampShape === 'rect' || logo.stampShape === 'square') && (
          <>
            <rect
              x={outerMargin + bw / 2}
              y={outerMargin + bw / 2}
              width={Math.max(20, svgW - (outerMargin + bw / 2) * 2)}
              height={Math.max(20, svgH - (outerMargin + bw / 2) * 2)}
              rx={logo.stampShape === 'square' ? 14 : 10}
              fill="none"
              stroke={inkColor}
              strokeWidth={bw}
              strokeDasharray={dashArray}
              pointerEvents="none"
            />
            {isDouble && (
              <rect
                x={outerMargin + bw / 2 + doubleGap}
                y={outerMargin + bw / 2 + doubleGap}
                width={Math.max(12, svgW - (outerMargin + bw / 2 + doubleGap) * 2)}
                height={Math.max(12, svgH - (outerMargin + bw / 2 + doubleGap) * 2)}
                rx={logo.stampShape === 'square' ? 8 : 5}
                fill="none"
                stroke={inkColor}
                strokeWidth={Math.max(1, bw * 0.6)}
                pointerEvents="none"
              />
            )}
          </>
        )}

        {/* Crisp Flat Single-Color Vector Icon (Drag + Scale around Center) */}
        {showIcon && IconComponent && (
          <g
            transform={`translate(${iconCenterX}, ${iconCenterY}) rotate(${rotDeg}) scale(${iconScale}) translate(${-iconBox / 2}, ${-iconBox / 2})`}
            onPointerDown={handleDragStart('icon')}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onClick={(e) => draggable && e.stopPropagation()}
            style={{
              cursor: draggable ? (draggingTarget === 'icon' ? 'grabbing' : 'grab') : 'default',
              touchAction: draggable ? 'none' : undefined
            }}
          >
            {draggable && (
              <rect
                x={-8}
                y={-8}
                width={iconBox + 16}
                height={iconBox + 16}
                fill="transparent"
              />
            )}
            <IconComponent
              data-stamp-icon="true"
              data-icon-name={logo.iconName}
              width={iconBox}
              height={iconBox}
              strokeWidth={2.2}
              style={{ color: inkColor }}
            />
          </g>
        )}

        {/* Crisp Flat Auto-Fitted Text Block (Drag + Scale around Center) */}
        {showText && (
          <g
            transform={`translate(${textCenterX}, ${textCenterY}) scale(${textScale}) translate(${-textBaseCenterX}, ${-textBaseCenterY})`}
            onPointerDown={handleDragStart('text')}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onClick={(e) => draggable && e.stopPropagation()}
            style={{
              cursor: draggable ? (draggingTarget === 'text' ? 'grabbing' : 'grab') : 'default',
              touchAction: draggable ? 'none' : undefined
            }}
          >
            {draggable && (
              <rect
                x={textBlockBounds.x - 4}
                y={textBlockBounds.y - 4}
                width={Math.max(24, textBlockBounds.w + 8)}
                height={Math.max(18, textBlockBounds.h + 8)}
                fill="transparent"
              />
            )}

            <text
              x={textX}
              y={mainY}
              textAnchor={textAnchor}
              fill={inkColor}
              fontFamily={fontFamily}
              fontSize={mainSize}
              fontWeight={800}
              letterSpacing={letterSpacing}
            >
              {companyDisplay}
            </text>

            {hasSub && (
              <text
                x={textX}
                y={subY}
                textAnchor={textAnchor}
                fill={inkColor}
                fontFamily={fontFamily}
                fontSize={subSize}
                fontWeight={600}
                letterSpacing={subSpacing}
              >
                {sloganDisplay}
              </text>
            )}

            {hasFoot && (
              <text
                x={textX}
                y={footY}
                textAnchor={textAnchor}
                fill={inkColor}
                fontFamily={fontFamily}
                fontSize={footSize}
                fontWeight={600}
                letterSpacing={subSpacing}
              >
                {footerDisplay}
              </text>
            )}
          </g>
        )}

        {/* Active Corner Resize Overlay (Rendered Topmost so handles stay easy to grab) */}
        {draggable && showIcon && (activeElement === 'icon' || draggingTarget === 'icon' || resizingTarget === 'icon') &&
          renderResizeHandles('icon', iconSelRect, iconCenterX, iconCenterY)}

        {draggable && showText && (activeElement === 'text' || draggingTarget === 'text' || resizingTarget === 'text') &&
          renderResizeHandles('text', textSelRect, textCenterX, textCenterY)}
      </svg>
    </div>
  );
};
