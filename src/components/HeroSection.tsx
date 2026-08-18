import React, { useState } from 'react';
import { Sparkles, Wand2, ShieldCheck, Download, Star, ArrowRight } from 'lucide-react';
import { INDUSTRY_CATEGORIES } from '../data/iconsAndFonts';
import { LogoRenderer } from './LogoRenderer';
import { LogoData } from '../types';

interface HeroSectionProps {
  onSearchLogos: (companyName: string, industry: string) => void;
  previewLogos: LogoData[];
  onSelectPreviewLogo: (logo: LogoData) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchLogos,
  previewLogos,
  onSelectPreviewLogo
}) => {
  const [companyName, setCompanyName] = useState('Aura');
  const [industry, setIndustry] = useState('technology');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (companyName.trim()) {
      onSearchLogos(companyName.trim(), industry);
    }
  };

  return (
    <section className="bg-white text-[#1a1a1a] pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content & Search Input */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* AI Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-3.5 py-1.5 rounded-full text-[12px] font-bold tracking-wide uppercase mb-6">
              <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
              <span>New: AI Brand Generation v4.0</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-extrabold leading-[1.05] tracking-tight text-gray-900 font-['Plus_Jakarta_Sans'] mb-6">
              Professional design <br className="hidden sm:inline" />
              <span className="text-gray-400">made remarkably easy.</span>
            </h1>

            <p className="text-lg text-gray-500 max-w-xl font-normal leading-relaxed mb-8">
              Launch your brand with high-resolution vector logos, professional brand kits, and marketing assets designed specifically for your business.
            </p>

            {/* Main Clean Form Input */}
            <form onSubmit={handleSubmit} className="w-full max-w-xl relative flex flex-col sm:flex-row items-stretch sm:items-center bg-white p-2 border border-gray-200 rounded-2xl shadow-xl shadow-gray-100/80 gap-2">
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name..."
                className="flex-1 h-12 px-4 text-base text-gray-900 placeholder-gray-400 font-medium bg-transparent focus:outline-none"
                required
              />

              <div className="sm:w-40 flex items-center bg-gray-50 rounded-xl px-2 border border-gray-100">
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full h-10 bg-transparent text-gray-700 focus:outline-none text-xs font-semibold cursor-pointer"
                >
                  {INDUSTRY_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="h-12 bg-black text-white px-7 rounded-xl font-bold text-sm hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shrink-0 active:scale-98"
              >
                <Wand2 className="w-4 h-4" />
                <span>Create Logo</span>
              </button>
            </form>

            {/* Trust Proof Bar */}
            <div className="mt-8 flex items-center gap-6">
              <div className="flex -space-x-2">
                <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="User 1" />
                <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" alt="User 2" />
                <img className="w-8 h-8 rounded-full border-2 border-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="User 3" />
              </div>
              <p className="text-[13px] text-gray-400 font-medium">
                Joined by <span className="text-black font-bold">2.5M+</span> founders worldwide
              </p>
            </div>
          </div>

          {/* Hero Right Visual Preview Cards */}
          <div className="lg:col-span-5 relative">
            <div className="p-4 bg-gray-50/80 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Trending Templates</h3>
                <span className="text-xs font-bold text-black border-b border-black pb-0.5">Vector SVG</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {previewLogos.slice(0, 4).map((logo) => (
                  <div
                    key={logo.id}
                    onClick={() => onSelectPreviewLogo({ ...logo, companyName: companyName || logo.companyName })}
                    className="bg-white p-2 rounded-2xl border border-gray-100 flex flex-col items-center justify-center cursor-pointer hover:shadow-lg transition-all h-[150px] group"
                  >
                    <LogoRenderer
                      logo={{ ...logo, companyName: companyName || logo.companyName }}
                      showBackground={false}
                      scale={0.7}
                      className="border-none shadow-none"
                    />
                    <span className="text-[11px] font-bold text-gray-400 mt-2 group-hover:text-black transition-colors">
                      {logo.styleTag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
