import { LogoData } from '../types';
import { getInkColorOption } from '../data/iconsAndFonts';

export type PngResolution = '1k' | '2k' | '4k' | '8k';

export interface ResolutionConfig {
  label: string;
  sublabel: string;
  longSidePx: number;
  useCase: string;
  badge?: string;
}

export const RESOLUTION_PRESETS: Record<PngResolution, ResolutionConfig> = {
  '1k': {
    label: '1K Web Preview',
    sublabel: 'Digital Proof',
    longSidePx: 1080,
    useCase: 'WhatsApp proofs, email approvals, quick customer preview'
  },
  '2k': {
    label: '2K High Definition',
    sublabel: 'Sharp Digital & Small Stamps',
    longSidePx: 2048,
    useCase: '3 × 1 cm pen stamps, digital letterhead & invoice proofs',
    badge: 'Popular'
  },
  '4k': {
    label: '4K Ultra HD',
    sublabel: 'Flash Machine Print Ready',
    longSidePx: 3840,
    useCase: 'Flash stamp film printing, 300+ DPI crisp stencil edges',
    badge: 'Recommended'
  },
  '8k': {
    label: '8K Master Ultra',
    sublabel: 'Maximum Micro-Detail',
    longSidePx: 7680,
    useCase: 'Large multi-line seals, fine micro-type & master archives'
  }
};

export interface ExportOptions {
  logo: LogoData;
  fileName?: string;
  format: 'png' | 'svg';
  quality?: PngResolution;
  transparent?: boolean;
  flashMaskMode?: boolean;
  watermarkedProof?: boolean;
  sourceElementId?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getExportPixelDimensions(logo: LogoData, quality: PngResolution): { width: number; height: number } {
  const preset = RESOLUTION_PRESETS[quality] || RESOLUTION_PRESETS['4k'];
  const wCm = Math.max(0.5, logo.widthCm || 3);
  const hCm = Math.max(0.5, logo.heightCm || 1);
  const ratio = wCm / hCm;

  if (ratio >= 1) {
    const width = preset.longSidePx;
    const height = Math.max(120, Math.round(preset.longSidePx / ratio));
    return { width, height };
  }
  const height = preset.longSidePx;
  const width = Math.max(120, Math.round(preset.longSidePx * ratio));
  return { width, height };
}

/**
 * Extracts pure vector inner primitives from the rendered Lucide SVG icon in the DOM
 * so there is zero external dependency and zero html-to-image CORS cssRules crash.
 */
function extractIconPrimitives(logo: LogoData, sourceElementId?: string): { viewBox: string; innerMarkup: string } | null {
  if (!logo.iconName || logo.iconName === 'None' || logo.layout === 'text-only') {
    return null;
  }
  const candidateIds = [
    sourceElementId,
    `logo-canvas-${logo.id}`,
    `studio-stamp-canvas`,
    `modal-stamp-canvas`
  ].filter(Boolean) as string[];

  for (const id of candidateIds) {
    const container = document.getElementById(id);
    const svgEl = container?.querySelector('svg[data-stamp-icon="true"]');
    if (svgEl) {
      return {
        viewBox: svgEl.getAttribute('viewBox') || '0 0 24 24',
        innerMarkup: svgEl.innerHTML
      };
    }
  }

  // Fallback: query any rendered stamp icon matching the icon name anywhere in DOM
  const fallbackSvg = document.querySelector(`svg[data-stamp-icon="true"][data-icon-name="${logo.iconName}"]`);
  if (fallbackSvg) {
    return {
      viewBox: fallbackSvg.getAttribute('viewBox') || '0 0 24 24',
      innerMarkup: fallbackSvg.innerHTML
    };
  }

  return null;
}

/**
 * Builds a pure standalone flat single-color SVG document matching exact cm proportions.
 * Zero shading, zero gradients, zero 3D effects, zero foreignObject.
 */
export function buildStandaloneStampSvg(
  logo: LogoData,
  options: { transparent?: boolean; flashMaskMode?: boolean; sourceElementId?: string } = {}
): { svgString: string; width: number; height: number } {
  const { transparent = false, flashMaskMode = false, sourceElementId } = options;

  const inkOption = getInkColorOption(logo.inkColorId || logo.primaryColor);
  const inkColor = flashMaskMode ? '#000000' : inkOption.hex;
  const bgColor = flashMaskMode ? '#FFFFFF' : inkOption.surfaceHex;

  // Base vector coordinate grid: 100 units per cm for exact physical aspect ratio
  const wCm = Math.max(1, logo.widthCm || 3);
  const hCm = Math.max(1, logo.heightCm || 1);
  const svgW = Math.round(wCm * 120);
  const svgH = Math.round(hCm * 120);

  const borderW = Math.max(1.5, (logo.borderWidth || 2) * 1.4);
  const pad = borderW * 2 + 8;

  // Shape border markup
  let borderMarkup = '';
  const hasBorder = logo.borderStyle && logo.borderStyle !== 'none';
  const dashAttr = logo.borderStyle === 'dashed' ? ` stroke-dasharray="${borderW * 3} ${borderW * 2}"` : '';

  if (hasBorder) {
    if (logo.stampShape === 'circle') {
      const r = Math.min(svgW, svgH) / 2 - borderW - 4;
      const cx = svgW / 2;
      const cy = svgH / 2;
      borderMarkup += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${inkColor}" stroke-width="${borderW}"${dashAttr} />`;
      if (logo.borderStyle === 'double') {
        borderMarkup += `<circle cx="${cx}" cy="${cy}" r="${Math.max(4, r - borderW * 2.2)}" fill="none" stroke="${inkColor}" stroke-width="${Math.max(1, borderW * 0.6)}" />`;
      }
    } else if (logo.stampShape === 'oval') {
      const rx = svgW / 2 - borderW - 4;
      const ry = svgH / 2 - borderW - 4;
      const cx = svgW / 2;
      const cy = svgH / 2;
      borderMarkup += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${inkColor}" stroke-width="${borderW}"${dashAttr} />`;
      if (logo.borderStyle === 'double') {
        borderMarkup += `<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(4, rx - borderW * 2.2)}" ry="${Math.max(4, ry - borderW * 2.2)}" fill="none" stroke="${inkColor}" stroke-width="${Math.max(1, borderW * 0.6)}" />`;
      }
    } else {
      const rx = logo.stampShape === 'square' ? 14 : 10;
      const x = borderW + 4;
      const y = borderW + 4;
      const rw = svgW - (borderW + 4) * 2;
      const rh = svgH - (borderW + 4) * 2;
      borderMarkup += `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="${rx}" fill="none" stroke="${inkColor}" stroke-width="${borderW}"${dashAttr} />`;
      if (logo.borderStyle === 'double') {
        const inset = borderW * 2.2;
        borderMarkup += `<rect x="${x + inset}" y="${y + inset}" width="${Math.max(10, rw - inset * 2)}" height="${Math.max(10, rh - inset * 2)}" rx="${Math.max(4, rx - inset * 0.5)}" fill="none" stroke="${inkColor}" stroke-width="${Math.max(1, borderW * 0.6)}" />`;
      }
    }
  }

  const iconPrimitives = extractIconPrimitives(logo, sourceElementId);
  const showIcon = Boolean(iconPrimitives) && logo.layout !== 'text-only';
  const showText = logo.layout !== 'icon-only';

  const companyRaw = logo.companyName || 'SIGNLOGO';
  const sloganRaw = logo.slogan || '';
  const footerRaw = logo.footerText || '';

  const companyText = logo.uppercaseText ? companyRaw.toUpperCase() : companyRaw;
  const sloganText = logo.uppercaseText ? sloganRaw.toUpperCase() : sloganRaw;
  const footerText = logo.uppercaseText ? footerRaw.toUpperCase() : footerRaw;

  const isHorizontal = logo.layout === 'horizontal';
  const innerW = svgW - pad * 2;
  const innerH = svgH - pad * 2;

  // Dynamic proportional font sizing calibrated to SVG box
  const scaleFactor = Math.min(innerW / 240, innerH / 100);
  const baseIconPx = Math.min(
    innerH * (isHorizontal ? 0.62 : 0.36),
    Math.max(24, (logo.iconSize || 34) * 1.45 * Math.max(0.75, Math.min(1.4, scaleFactor + 0.35)))
  );

  let mainFontSize = Math.max(16, (logo.companyTextSize || 24) * 1.35 * Math.max(0.72, Math.min(1.3, scaleFactor + 0.28)));
  const maxMainWidth = isHorizontal && showIcon ? innerW - baseIconPx - 28 : innerW - 16;
  const approxCharRatio = 0.62;
  if (companyText.length * mainFontSize * approxCharRatio > maxMainWidth) {
    mainFontSize = Math.max(12, maxMainWidth / (Math.max(1, companyText.length) * approxCharRatio));
  }

  let subFontSize = Math.max(9, Math.min(mainFontSize * 0.52, (logo.sloganTextSize || 10) * 1.25));
  const subMaxWidth = maxMainWidth;
  if (sloganText && sloganText.length * subFontSize * 0.6 > subMaxWidth) {
    subFontSize = Math.max(8, subMaxWidth / (sloganText.length * 0.6));
  }

  const fontFamily = `${logo.fontFamily || 'Plus Jakarta Sans'}, sans-serif`;
  const letterSpacing = logo.letterSpacing || 1;
  const iconOx = Number(logo.iconOffsetX) || 0;
  const iconOy = Number(logo.iconOffsetY) || 0;
  const textOx = Number(logo.textOffsetX) || 0;
  const textOy = Number(logo.textOffsetY) || 0;
  const iconScale = Math.max(0.35, Math.min(2.5, Number(logo.iconScale) || 1));
  const textScale = Math.max(0.45, Math.min(2.4, Number(logo.textScale) || 1));

  let contentMarkup = '';

  if (logo.layout === 'icon-only' && showIcon && iconPrimitives) {
    const iconBox = Math.min(innerW, innerH) * 0.65;
    const cx = svgW / 2 + iconOx;
    const cy = svgH / 2 + iconOy;
    const rot = logo.iconPosition || 0;
    contentMarkup += `<g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${iconScale}) translate(${-iconBox / 2}, ${-iconBox / 2})">
      <svg viewBox="${iconPrimitives.viewBox}" width="${iconBox}" height="${iconBox}" fill="none" stroke="${inkColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPrimitives.innerMarkup}</svg>
    </g>`;
  } else if (isHorizontal && showIcon && iconPrimitives && showText) {
    const gap = 16;
    const textBlockApproxW = Math.min(maxMainWidth, Math.max(companyText.length * mainFontSize * 0.58, sloganText.length * subFontSize * 0.56));
    const totalW = Math.min(innerW, baseIconPx + gap + textBlockApproxW);
    const startX = (svgW - totalW) / 2;
    const cx = startX + baseIconPx / 2 + iconOx;
    const cy = svgH / 2 + iconOy;
    const rot = logo.iconPosition || 0;

    contentMarkup += `<g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${iconScale}) translate(${-baseIconPx / 2}, ${-baseIconPx / 2})">
      <svg viewBox="${iconPrimitives.viewBox}" width="${baseIconPx}" height="${baseIconPx}" fill="none" stroke="${inkColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPrimitives.innerMarkup}</svg>
    </g>`;

    const textX = startX + baseIconPx + gap;
    const hasSub = Boolean(sloganText.trim());
    const hasFoot = Boolean(footerText.trim());
    const totalLinesH = mainFontSize + (hasSub ? subFontSize + 6 : 0) + (hasFoot ? subFontSize + 5 : 0);
    let cursorY = (svgH - totalLinesH) / 2 + mainFontSize * 0.85;
    const textCx = textX + textBlockApproxW / 2;
    const textCy = svgH / 2;

    contentMarkup += `<g transform="translate(${textCx + textOx}, ${textCy + textOy}) scale(${textScale}) translate(${-textCx}, ${-textCy})">`;
    contentMarkup += `<text x="${textX}" y="${cursorY}" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${mainFontSize}" font-weight="800" letter-spacing="${letterSpacing}">${escapeXml(companyText)}</text>`;
    if (hasSub) {
      cursorY += subFontSize + 8;
      contentMarkup += `<text x="${textX}" y="${cursorY}" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${subFontSize}" font-weight="600" letter-spacing="${letterSpacing + 0.5}">${escapeXml(sloganText)}</text>`;
    }
    if (hasFoot) {
      cursorY += subFontSize + 6;
      contentMarkup += `<text x="${textX}" y="${cursorY}" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${Math.max(8, subFontSize * 0.9)}" font-weight="600" letter-spacing="${letterSpacing + 0.5}">${escapeXml(footerText)}</text>`;
    }
    contentMarkup += `</g>`;
  } else {
    // Centered vertical / badge / text-only layout
    const hasSub = Boolean(sloganText.trim());
    const hasFoot = Boolean(footerText.trim());
    const iconH = showIcon && iconPrimitives ? baseIconPx : 0;
    const iconGap = showIcon && iconPrimitives ? 10 : 0;
    const totalLinesH = mainFontSize + (hasSub ? subFontSize + 7 : 0) + (hasFoot ? subFontSize + 6 : 0);
    const totalH = iconH + iconGap + totalLinesH;
    let cursorY = (svgH - totalH) / 2;

    if (showIcon && iconPrimitives) {
      const cx = svgW / 2 + iconOx;
      const cy = cursorY + baseIconPx / 2 + iconOy;
      const rot = logo.iconPosition || 0;
      contentMarkup += `<g transform="translate(${cx}, ${cy}) rotate(${rot}) scale(${iconScale}) translate(${-baseIconPx / 2}, ${-baseIconPx / 2})">
        <svg viewBox="${iconPrimitives.viewBox}" width="${baseIconPx}" height="${baseIconPx}" fill="none" stroke="${inkColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPrimitives.innerMarkup}</svg>
      </g>`;
      cursorY += iconH + iconGap;
    }

    if (showText) {
      const textCy = cursorY + totalLinesH / 2;
      contentMarkup += `<g transform="translate(${svgW / 2 + textOx}, ${textCy + textOy}) scale(${textScale}) translate(${-svgW / 2}, ${-textCy})">`;
      cursorY += mainFontSize * 0.85;
      contentMarkup += `<text x="${svgW / 2}" y="${cursorY}" text-anchor="middle" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${mainFontSize}" font-weight="800" letter-spacing="${letterSpacing}">${escapeXml(companyText)}</text>`;
      if (hasSub) {
        cursorY += subFontSize + 8;
        contentMarkup += `<text x="${svgW / 2}" y="${cursorY}" text-anchor="middle" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${subFontSize}" font-weight="600" letter-spacing="${letterSpacing + 0.5}">${escapeXml(sloganText)}</text>`;
      }
      if (hasFoot) {
        cursorY += subFontSize + 6;
        contentMarkup += `<text x="${svgW / 2}" y="${cursorY}" text-anchor="middle" fill="${inkColor}" font-family="${escapeXml(fontFamily)}" font-size="${Math.max(8, subFontSize * 0.9)}" font-weight="600" letter-spacing="${letterSpacing + 0.5}">${escapeXml(footerText)}</text>`;
      }
      contentMarkup += `</g>`;
    }
  }

  const bgRect = transparent
    ? ''
    : `<rect x="0" y="0" width="${svgW}" height="${svgH}" fill="${bgColor}" />`;

  const svgString = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">
  ${bgRect}
  ${borderMarkup}
  ${contentMarkup}
</svg>`;

  return { svgString, width: svgW, height: svgH };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Reliable, high-DPI Stamp Export (PNG 1K/2K/4K/8K via native Canvas + Vector SVG).
 * Never crashes on Google Fonts cross-origin stylesheet rules.
 */
export async function exportLogoImage({
  logo,
  fileName,
  format,
  quality = '4k',
  transparent = false,
  flashMaskMode = false,
  watermarkedProof = false,
  sourceElementId
}: ExportOptions): Promise<boolean> {
  try {
    const baseName = (fileName || logo.companyName || 'signlogo-stamp')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-|-$/g, '') || 'signlogo-stamp';

    const sizeTag = `${logo.widthCm || 3}x${logo.heightCm || 1}cm`;

    if (format === 'svg' && !watermarkedProof) {
      const { svgString } = buildStandaloneStampSvg(logo, {
        transparent,
        flashMaskMode,
        sourceElementId
      });
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const suffix = flashMaskMode ? '-flash-mask' : transparent ? '-transparent' : '';
      triggerBlobDownload(blob, `${baseName}-${sizeTag}${suffix}.svg`);
      return true;
    }

    // PNG Export via Native Canvas 2D + Font Readiness (crisp 1K / 2K / 4K / 8K, or 720px proof)
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const rawDims = getExportPixelDimensions(logo, quality);
    const targetW = watermarkedProof
      ? Math.min(720, rawDims.width)
      : rawDims.width;
    const targetH = watermarkedProof
      ? Math.max(120, Math.round((targetW / rawDims.width) * rawDims.height))
      : rawDims.height;

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const inkOption = getInkColorOption(logo.inkColorId || logo.primaryColor);
    const inkColor = flashMaskMode ? '#000000' : inkOption.hex;
    const bgColor = flashMaskMode ? '#FFFFFF' : inkOption.surfaceHex;

    if (!transparent) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    const wCm = Math.max(1, logo.widthCm || 3);
    const hCm = Math.max(1, logo.heightCm || 1);
    const svgW = Math.round(wCm * 120);
    const scale = targetW / svgW;

    ctx.save();
    ctx.scale(scale, scale);

    const svgH = targetH / scale;
    const borderW = Math.max(1.5, (logo.borderWidth || 2) * 1.4);
    const pad = borderW * 2 + 8;

    // 1. Draw flat crisp border directly on Canvas
    if (logo.borderStyle && logo.borderStyle !== 'none') {
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = borderW;
      ctx.setLineDash(logo.borderStyle === 'dashed' ? [borderW * 3, borderW * 2] : []);

      if (logo.stampShape === 'circle') {
        const r = Math.min(svgW, svgH) / 2 - borderW - 4;
        ctx.beginPath();
        ctx.arc(svgW / 2, svgH / 2, r, 0, Math.PI * 2);
        ctx.stroke();

        if (logo.borderStyle === 'double') {
          ctx.setLineDash([]);
          ctx.lineWidth = Math.max(1, borderW * 0.6);
          ctx.beginPath();
          ctx.arc(svgW / 2, svgH / 2, Math.max(4, r - borderW * 2.2), 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (logo.stampShape === 'oval') {
        const rx = svgW / 2 - borderW - 4;
        const ry = svgH / 2 - borderW - 4;
        ctx.beginPath();
        ctx.ellipse(svgW / 2, svgH / 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (logo.borderStyle === 'double') {
          ctx.setLineDash([]);
          ctx.lineWidth = Math.max(1, borderW * 0.6);
          ctx.beginPath();
          ctx.ellipse(svgW / 2, svgH / 2, Math.max(4, rx - borderW * 2.2), Math.max(4, ry - borderW * 2.2), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        const radius = logo.stampShape === 'square' ? 14 : 10;
        const x = borderW + 4;
        const y = borderW + 4;
        const rw = svgW - (borderW + 4) * 2;
        const rh = svgH - (borderW + 4) * 2;
        ctx.beginPath();
        ctx.roundRect(x, y, rw, rh, radius);
        ctx.stroke();

        if (logo.borderStyle === 'double') {
          const inset = borderW * 2.2;
          ctx.setLineDash([]);
          ctx.lineWidth = Math.max(1, borderW * 0.6);
          ctx.beginPath();
          ctx.roundRect(
            x + inset,
            y + inset,
            Math.max(10, rw - inset * 2),
            Math.max(10, rh - inset * 2),
            Math.max(4, radius - inset * 0.5)
          );
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
    }

    // 2. Rasterize Icon SVG primitives onto Canvas if present
    const iconPrimitives = extractIconPrimitives(logo, sourceElementId);
    const showIcon = Boolean(iconPrimitives) && logo.layout !== 'text-only';
    const showText = logo.layout !== 'icon-only';

    const companyRaw = logo.companyName || 'SIGNLOGO';
    const sloganRaw = logo.slogan || '';
    const footerRaw = logo.footerText || '';

    const companyText = logo.uppercaseText ? companyRaw.toUpperCase() : companyRaw;
    const sloganText = logo.uppercaseText ? sloganRaw.toUpperCase() : sloganRaw;
    const footerText = logo.uppercaseText ? footerRaw.toUpperCase() : footerRaw;

    const isHorizontal = logo.layout === 'horizontal';
    const innerW = svgW - pad * 2;
    const innerH = svgH - pad * 2;

    const scaleFactor = Math.min(innerW / 240, innerH / 100);
    const baseIconPx = Math.min(
      innerH * (isHorizontal ? 0.62 : 0.36),
      Math.max(24, (logo.iconSize || 34) * 1.45 * Math.max(0.75, Math.min(1.4, scaleFactor + 0.35)))
    );

    const fontName = logo.fontFamily || 'Plus Jakarta Sans';
    let mainFontSize = Math.max(16, (logo.companyTextSize || 24) * 1.35 * Math.max(0.72, Math.min(1.3, scaleFactor + 0.28)));
    const maxMainWidth = isHorizontal && showIcon ? innerW - baseIconPx - 28 : innerW - 16;

    const measureWithSpacing = (txt: string, fSize: number, weight: number, spacing: number) => {
      ctx.font = `${weight} ${fSize}px "${fontName}", sans-serif`;
      const rawW = ctx.measureText(txt).width;
      return rawW + Math.max(0, txt.length - 1) * spacing;
    };

    const letterSpacing = logo.letterSpacing || 1;
    while (mainFontSize > 11 && measureWithSpacing(companyText, mainFontSize, 800, letterSpacing) > maxMainWidth) {
      mainFontSize -= 1;
    }

    let subFontSize = Math.max(9, Math.min(mainFontSize * 0.52, (logo.sloganTextSize || 10) * 1.25));
    while (sloganText && subFontSize > 8 && measureWithSpacing(sloganText, subFontSize, 600, letterSpacing + 0.5) > maxMainWidth) {
      subFontSize -= 0.5;
    }

    const drawTextLine = (text: string, x: number, y: number, fSize: number, weight: number, spacing: number, align: 'left' | 'center') => {
      ctx.fillStyle = inkColor;
      ctx.font = `${weight} ${fSize}px "${fontName}", sans-serif`;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = align;
      const ctxAny = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
      if (typeof ctxAny.letterSpacing !== 'undefined') {
        ctxAny.letterSpacing = `${spacing}px`;
        ctx.fillText(text, x, y);
        ctxAny.letterSpacing = '0px';
      } else {
        ctx.fillText(text, x, y);
      }
    };

    const loadIconImage = async (sizePx: number): Promise<HTMLImageElement | null> => {
      if (!iconPrimitives) return null;
      const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${iconPrimitives.viewBox}" width="${Math.round(sizePx * scale)}" height="${Math.round(sizePx * scale)}" fill="none" stroke="${inkColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconPrimitives.innerMarkup}</svg>`;
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(null);
        };
        img.src = url;
      });
    };

    const rotRad = ((logo.iconPosition || 0) * Math.PI) / 180;
    const iconOx = Number(logo.iconOffsetX) || 0;
    const iconOy = Number(logo.iconOffsetY) || 0;
    const textOx = Number(logo.textOffsetX) || 0;
    const textOy = Number(logo.textOffsetY) || 0;
    const iconScale = Math.max(0.35, Math.min(2.5, Number(logo.iconScale) || 1));
    const textScale = Math.max(0.45, Math.min(2.4, Number(logo.textScale) || 1));

    if (logo.layout === 'icon-only' && showIcon) {
      const iconBox = Math.min(innerW, innerH) * 0.65;
      const img = await loadIconImage(iconBox * iconScale);
      if (img) {
        ctx.save();
        ctx.translate(svgW / 2 + iconOx, svgH / 2 + iconOy);
        ctx.rotate(rotRad);
        ctx.scale(iconScale, iconScale);
        ctx.drawImage(img, -iconBox / 2, -iconBox / 2, iconBox, iconBox);
        ctx.restore();
      }
    } else if (isHorizontal && showIcon && showText) {
      const gap = 16;
      const mainW = measureWithSpacing(companyText, mainFontSize, 800, letterSpacing);
      const subW = sloganText ? measureWithSpacing(sloganText, subFontSize, 600, letterSpacing + 0.5) : 0;
      const footW = footerText ? measureWithSpacing(footerText, Math.max(8, subFontSize * 0.9), 600, letterSpacing + 0.5) : 0;
      const textBlockW = Math.min(maxMainWidth, Math.max(mainW, subW, footW));
      const totalW = Math.min(innerW, baseIconPx + gap + textBlockW);
      const startX = (svgW - totalW) / 2;

      const img = await loadIconImage(baseIconPx * iconScale);
      if (img) {
        ctx.save();
        ctx.translate(startX + baseIconPx / 2 + iconOx, svgH / 2 + iconOy);
        ctx.rotate(rotRad);
        ctx.scale(iconScale, iconScale);
        ctx.drawImage(img, -baseIconPx / 2, -baseIconPx / 2, baseIconPx, baseIconPx);
        ctx.restore();
      }

      const textX = startX + baseIconPx + gap;
      const hasSub = Boolean(sloganText.trim());
      const hasFoot = Boolean(footerText.trim());
      const totalLinesH = mainFontSize + (hasSub ? subFontSize + 6 : 0) + (hasFoot ? subFontSize + 5 : 0);
      let cursorY = (svgH - totalLinesH) / 2 + mainFontSize * 0.85;
      const textCx = textX + textBlockW / 2;
      const textCy = svgH / 2;

      ctx.save();
      ctx.translate(textCx + textOx, textCy + textOy);
      ctx.scale(textScale, textScale);
      ctx.translate(-textCx, -textCy);
      drawTextLine(companyText, textX, cursorY, mainFontSize, 800, letterSpacing, 'left');
      if (hasSub) {
        cursorY += subFontSize + 8;
        drawTextLine(sloganText, textX, cursorY, subFontSize, 600, letterSpacing + 0.5, 'left');
      }
      if (hasFoot) {
        cursorY += subFontSize + 6;
        drawTextLine(footerText, textX, cursorY, Math.max(8, subFontSize * 0.9), 600, letterSpacing + 0.5, 'left');
      }
      ctx.restore();
    } else {
      const hasSub = Boolean(sloganText.trim());
      const hasFoot = Boolean(footerText.trim());
      const iconH = showIcon ? baseIconPx : 0;
      const iconGap = showIcon ? 10 : 0;
      const totalLinesH = mainFontSize + (hasSub ? subFontSize + 7 : 0) + (hasFoot ? subFontSize + 6 : 0);
      const totalH = iconH + iconGap + totalLinesH;
      let cursorY = (svgH - totalH) / 2;

      if (showIcon) {
        const img = await loadIconImage(baseIconPx * iconScale);
        if (img) {
          ctx.save();
          ctx.translate(svgW / 2 + iconOx, cursorY + baseIconPx / 2 + iconOy);
          ctx.rotate(rotRad);
          ctx.scale(iconScale, iconScale);
          ctx.drawImage(img, -baseIconPx / 2, -baseIconPx / 2, baseIconPx, baseIconPx);
          ctx.restore();
        }
        cursorY += iconH + iconGap;
      }

      if (showText) {
        const textCy = cursorY + totalLinesH / 2;
        ctx.save();
        ctx.translate(svgW / 2 + textOx, textCy + textOy);
        ctx.scale(textScale, textScale);
        ctx.translate(-svgW / 2, -textCy);
        cursorY += mainFontSize * 0.85;
        drawTextLine(companyText, svgW / 2, cursorY, mainFontSize, 800, letterSpacing, 'center');
        if (hasSub) {
          cursorY += subFontSize + 8;
          drawTextLine(sloganText, svgW / 2, cursorY, subFontSize, 600, letterSpacing + 0.5, 'center');
        }
        if (hasFoot) {
          cursorY += subFontSize + 6;
          drawTextLine(footerText, svgW / 2, cursorY, Math.max(8, subFontSize * 0.9), 600, letterSpacing + 0.5, 'center');
        }
        ctx.restore();
      }
    }

    ctx.restore();

    // Draw protective diagonal watermark if downloading free customer proof
    if (watermarkedProof) {
      ctx.save();
      const wmColor = inkOption.id === 'white' ? 'rgba(255,255,255,0.28)' : 'rgba(120,120,130,0.28)';
      ctx.fillStyle = wmColor;
      ctx.strokeStyle = wmColor;
      ctx.font = `700 ${Math.max(14, Math.round(targetW * 0.036))}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate(-0.38);

      const stepX = Math.max(180, Math.round(targetW * 0.34));
      const stepY = Math.max(70, Math.round(targetH * 0.38));
      for (let y = -targetH; y <= targetH; y += stepY) {
        for (let x = -targetW; x <= targetW; x += stepX) {
          ctx.fillText('SIGNLOGO.IN · PROOF', x, y);
        }
      }
      ctx.restore();
    }

    const suffix = watermarkedProof
      ? '-proof-watermarked'
      : flashMaskMode
      ? '-flash-mask'
      : transparent
      ? '-transparent'
      : '';
    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) return false;

    triggerBlobDownload(pngBlob, `${baseName}-${sizeTag}-${watermarkedProof ? 'preview' : quality}${suffix}.png`);
    return true;
  } catch (err) {
    console.error('SignLogo export failed:', err);
    return false;
  }
}
