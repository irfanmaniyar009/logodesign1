import React, { useState } from 'react';
import { Search, Filter, Sparkles, Heart, Wand2, ArrowUpRight, Download } from 'lucide-react';
import { LogoData } from '../types';
import { INDUSTRY_CATEGORIES } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage } from '../utils/exportLogo';
import { ExportModal } from './ExportModal';
import confetti from 'canvas-confetti';

interface LogoGalleryGridProps {
  logos: LogoData[];
  onSelectLogo: (logo: LogoData) => void;
  savedLogoIds: string[];
  onToggleSaveLogo: (logo: LogoData) => void;
  companyNameInput: string;
}

export const LogoGalleryGrid: React.FC<LogoGalleryGridProps> = ({
  logos,
  onSelectLogo,
  savedLogoIds,
  onToggleSaveLogo,
  companyNameInput
}) => {
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [exportModalLogo, setExportModalLogo] = useState<LogoData | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleQuickGalleryExport = async (e: React.MouseEvent, logo: LogoData) => {
    e.stopPropagation();
    setExportingId(logo.id);
    const success = await exportLogoImage({
      elementId: `logo-canvas-${logo.id}`,
      fileName: `${logo.companyName || 'logo'}-4k`,
      format: 'png',
      quality: '4k',
      backgroundColor: logo.backgroundColor || '#FFFFFF'
    });
    setExportingId(null);
    if (success) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const filteredLogos = logos.filter((logo) => {
    const matchesIndustry = selectedIndustry === 'all' || logo.industry.toLowerCase() === selectedIndustry.toLowerCase();
    const matchesStyle = selectedStyle === 'all' || logo.styleTag.toLowerCase() === selectedStyle.toLowerCase();
    const matchesSearch =
      logo.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      logo.slogan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      logo.styleTag.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesIndustry && matchesStyle && matchesSearch;
  });

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      
      {/* Search & Filter Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-sm">
        
        {/* Search Field */}
        <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2 border border-gray-100">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search logos by style, icon, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-gray-900 placeholder-gray-400 focus:outline-none"
          />
        </div>

        {/* Industry Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedIndustry('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
              selectedIndustry === 'all'
                ? 'bg-black text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All Industries
          </button>

          {INDUSTRY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedIndustry(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                selectedIndustry === cat.id
                  ? 'bg-black text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

      </div>

      {/* Logos Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLogos.map((logo) => {
          const isSaved = savedLogoIds.includes(logo.id);
          const displayLogo = {
            ...logo,
            companyName: companyNameInput.trim() ? companyNameInput : logo.companyName
          };

          return (
            <div
              key={logo.id}
              className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Badge & Favorite Icon Header */}
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-wider">
                  {logo.styleTag}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSaveLogo(displayLogo);
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isSaved ? 'text-rose-500 bg-rose-50' : 'text-gray-400 hover:text-rose-500 hover:bg-gray-100'
                  }`}
                  title={isSaved ? 'Remove from Saved' : 'Save to Favorites'}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Main Canvas Render */}
              <div
                onClick={() => onSelectLogo(displayLogo)}
                className="w-full cursor-pointer transition-transform duration-300 group-hover:scale-[1.02]"
              >
                <LogoRenderer logo={displayLogo} className="h-44 border-gray-100 shadow-none" />
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] font-medium text-gray-400">
                  Font: <span className="text-gray-900 font-semibold">{logo.fontFamily}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExportModalLogo(displayLogo);
                    }}
                    className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-gray-700 text-xs font-bold transition-colors"
                    title="Export High-Res (1K/2K/4K/8K/SVG)"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onSelectLogo(displayLogo)}
                    className="px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                  >
                    <span>Edit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Export Modal */}
      {exportModalLogo && (
        <ExportModal
          isOpen={!!exportModalLogo}
          onClose={() => setExportModalLogo(null)}
          logo={exportModalLogo}
        />
      )}
    </section>
  );
};
