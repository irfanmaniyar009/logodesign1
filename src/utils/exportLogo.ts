import { toPng, toSvg } from 'html-to-image';

export type PngResolution = '1k' | '2k' | '4k' | '8k';

export interface ResolutionConfig {
  label: string;
  sublabel: string;
  widthApprox: string;
  pixelRatio: number;
  useCase: string;
  badge?: string;
}

export const RESOLUTION_PRESETS: Record<PngResolution, ResolutionConfig> = {
  '1k': {
    label: '1K Standard (1080p)',
    sublabel: 'Fast Web & Social',
    widthApprox: '~1080 × 810 px',
    pixelRatio: 2,
    useCase: 'Websites, Email Signatures, Favicons, Social Avatars'
  },
  '2k': {
    label: '2K High Definition (QHD)',
    sublabel: 'Retina & Presentations',
    widthApprox: '~2048 × 1536 px',
    pixelRatio: 4,
    useCase: 'Retina Displays, Pitch Decks, App UI, Slide Shows',
    badge: 'Popular'
  },
  '4k': {
    label: '4K Ultra HD (UHD)',
    sublabel: 'Print-Ready 300 DPI',
    widthApprox: '~3840 × 2880 px',
    pixelRatio: 8,
    useCase: 'Apparel, Business Cards, Posters, Packaging, Merch',
    badge: 'Recommended'
  },
  '8k': {
    label: '8K Master Ultra',
    sublabel: 'Billboard & Giant Signage',
    widthApprox: '~7680 × 5760 px',
    pixelRatio: 12,
    useCase: 'Large Outdoor Billboards, Trade Shows, Vehicle Wraps'
  }
};

export interface ExportOptions {
  elementId: string;
  fileName: string;
  format: 'png' | 'svg';
  quality?: PngResolution;
  backgroundColor?: string;
  transparent?: boolean;
}

export async function exportLogoImage({
  elementId,
  fileName,
  format,
  quality = '4k',
  backgroundColor = '#FFFFFF',
  transparent = false
}: ExportOptions): Promise<boolean> {
  const node = document.getElementById(elementId);
  if (!node) {
    console.error(`Export failed: element with ID "${elementId}" not found.`);
    return false;
  }

  try {
    const cleanFileName = fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    const effectiveBg = transparent ? undefined : backgroundColor !== 'transparent' ? backgroundColor : undefined;

    if (format === 'png') {
      const preset = RESOLUTION_PRESETS[quality] || RESOLUTION_PRESETS['4k'];
      const pixelRatio = preset.pixelRatio;

      const dataUrl = await toPng(node, {
        pixelRatio,
        cacheBust: true,
        backgroundColor: effectiveBg,
        style: {
          transform: 'scale(1)',
          borderRadius: '0px',
          boxShadow: 'none'
        }
      });

      const downloadName = `${cleanFileName}-${quality}${transparent ? '-transparent' : ''}.png`;
      const link = document.createElement('a');
      link.download = downloadName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } else {
      // SVG export
      const dataUrl = await toSvg(node, {
        cacheBust: true,
        backgroundColor: effectiveBg,
        style: {
          transform: 'scale(1)',
          borderRadius: '0px',
          boxShadow: 'none'
        }
      });

      const downloadName = `${cleanFileName}.svg`;
      const link = document.createElement('a');
      link.download = downloadName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    }
  } catch (error) {
    console.error('Error generating image export via html-to-image:', error);

    // Fallback Canvas rasterizer
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const rect = node.getBoundingClientRect();
      const preset = RESOLUTION_PRESETS[quality] || RESOLUTION_PRESETS['4k'];
      const scale = preset.pixelRatio;

      canvas.width = rect.width * scale;
      canvas.height = rect.height * scale;

      if (ctx) {
        ctx.scale(scale, scale);
        if (!transparent && backgroundColor && backgroundColor !== 'transparent') {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, rect.width, rect.height);
        }

        const serialized = new XMLSerializer().serializeToString(node);
        const svgBlob = new Blob([
          `<svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}">` +
            `<foreignObject width="100%" height="100%">${serialized}</foreignObject>` +
          `</svg>`
        ], { type: 'image/svg+xml;charset=utf-8' });

        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(url);
          const link = document.createElement('a');
          link.download = `${fileName.toLowerCase().replace(/[^a-z0-9_-]/g, '-')}-${quality}.${format}`;
          link.href = format === 'png' ? canvas.toDataURL('image/png') : url;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };
        img.src = url;
        return true;
      }
    } catch (fallbackError) {
      console.error('Fallback export also failed:', fallbackError);
    }
    return false;
  }
}
