import React from 'react';
import * as LucideIcons from 'lucide-react';
import { LogoData } from '../types';

interface LogoRendererProps {
  logo: LogoData;
  className?: string;
  showBackground?: boolean;
  scale?: number; // Scaling factor for thumbnails or hero badges
  onClick?: () => void;
}

export const LogoRenderer: React.FC<LogoRendererProps> = ({
  logo,
  className = '',
  showBackground = true,
  scale = 1,
  onClick
}) => {
  // Dynamically resolve Lucide Icon
  const IconComponent = (LucideIcons as any)[logo.iconName] || LucideIcons.Sparkles;

  const bgStyle: React.CSSProperties = showBackground
    ? {
        backgroundColor: logo.backgroundColor || '#FFFFFF',
        backgroundImage: logo.bgGradient || undefined,
      }
    : { backgroundColor: 'transparent' };

  // Calculate container classes based on layout
  const isVertical = logo.layout === 'vertical';
  const isBadge = logo.layout === 'badge';
  const isIconOnly = logo.layout === 'icon-only';
  const isStacked = logo.layout === 'stacked';

  // Border Shape SVG Wrapper
  const renderShapeBorder = (content: React.ReactNode) => {
    if (!logo.shapeBorder || logo.shapeBorder === 'none') {
      return content;
    }

    const bColor = logo.borderColor || logo.primaryColor;
    const bWidth = logo.borderWidth || 2;

    switch (logo.shapeBorder) {
      case 'circle':
        return (
          <div
            className="p-6 rounded-full flex flex-col items-center justify-center transition-all duration-300"
            style={{ border: `${bWidth}px solid ${bColor}` }}
          >
            {content}
          </div>
        );
      case 'square':
        return (
          <div
            className="p-6 rounded-2xl flex flex-col items-center justify-center transition-all duration-300"
            style={{ border: `${bWidth}px solid ${bColor}` }}
          >
            {content}
          </div>
        );
      case 'shield':
        return (
          <div
            className="p-6 rounded-t-3xl rounded-b-xl flex flex-col items-center justify-center transition-all duration-300"
            style={{ border: `${bWidth}px solid ${bColor}`, boxShadow: `0 4px 20px -4px ${bColor}20` }}
          >
            {content}
          </div>
        );
      case 'hexagon':
        return (
          <div
            className="p-6 flex flex-col items-center justify-center transition-all duration-300"
            style={{
              border: `${bWidth}px solid ${bColor}`,
              clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
              padding: '2rem'
            }}
          >
            {content}
          </div>
        );
      case 'pill':
        return (
          <div
            className="px-8 py-4 rounded-full flex flex-col items-center justify-center transition-all duration-300"
            style={{ border: `${bWidth}px solid ${bColor}` }}
          >
            {content}
          </div>
        );
      default:
        return content;
    }
  };

  const mainContent = (
    <div
      className={`flex items-center justify-center gap-3 transition-all ${
        isVertical || isBadge || isStacked ? 'flex-col text-center' : 'flex-row text-left'
      }`}
      style={{ transform: `scale(${scale})` }}
    >
      {/* Logo Icon Container */}
      <div
        className="relative flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105"
        style={{
          transform: logo.iconPosition ? `rotate(${logo.iconPosition}deg)` : undefined
        }}
      >
        {/* Subtle glow backdrop */}
        <div
          className="absolute inset-0 rounded-full blur-md opacity-25 pointer-events-none"
          style={{ backgroundColor: logo.secondaryColor || logo.primaryColor }}
        />
        <IconComponent
          size={logo.iconSize || 40}
          style={{
            color: logo.primaryColor,
            strokeWidth: 2.2,
            filter: `drop-shadow(0 2px 8px ${logo.primaryColor}30)`
          }}
        />
      </div>

      {/* Text Elements */}
      {!isIconOnly && (
        <div className="flex flex-col justify-center">
          {/* Company Name */}
          <span
            className="font-bold tracking-tight leading-none select-none transition-all"
            style={{
              fontFamily: logo.fontFamily || 'Plus Jakarta Sans',
              fontSize: `${logo.companyTextSize || 28}px`,
              color: logo.primaryColor,
              letterSpacing: `${logo.letterSpacing || 0}px`
            }}
          >
            {logo.companyName || 'YOUR BRAND'}
          </span>

          {/* Slogan / Tagline */}
          {logo.slogan && (
            <span
              className="mt-1 font-medium tracking-widest uppercase opacity-90 select-none"
              style={{
                fontFamily: logo.sloganFontFamily || logo.fontFamily || 'Plus Jakarta Sans',
                fontSize: `${logo.sloganTextSize || 11}px`,
                color: logo.secondaryColor || logo.primaryColor,
                letterSpacing: `${(logo.letterSpacing || 0) + 2}px`
              }}
            >
              {logo.slogan}
            </span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div
      id={`logo-canvas-${logo.id}`}
      onClick={onClick}
      style={bgStyle}
      className={`relative p-6 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 select-none ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      } ${className}`}
    >
      {renderShapeBorder(mainContent)}
    </div>
  );
};
