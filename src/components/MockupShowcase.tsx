import React, { useState } from 'react';
import { Download, Check, Sparkles, CreditCard, Smartphone, Shirt, Coffee, Building2, Layout, Share2 } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';
import confetti from 'canvas-confetti';

interface MockupShowcaseProps {
  activeLogo: LogoData;
  onEditLogo: () => void;
}

export const MockupShowcase: React.FC<MockupShowcaseProps> = ({
  activeLogo,
  onEditLogo
}) => {
  const [downloadedItem, setDownloadedItem] = useState<string | null>(null);

  const handleDownloadMockup = (itemTitle: string) => {
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });
    setDownloadedItem(itemTitle);
    setTimeout(() => setDownloadedItem(null), 3000);
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Live 3D Brand Mockups
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 font-['Plus_Jakarta_Sans']">
            See Your Brand in Action
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time photorealistic preview of <span className="font-bold text-indigo-600">{activeLogo.companyName}</span> across products, apparel, and digital media.
          </p>
        </div>

        <button
          onClick={onEditLogo}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <span>Customize Logo in Editor</span>
        </button>
      </div>

      {/* Grid of Photorealistic Brand Products */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* CARD 1: Premium Business Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                Business Card
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                3.5" × 2" Standard
              </span>
            </div>

            {/* Visual Business Card Render */}
            <div className="relative aspect-[1.75/1] rounded-2xl p-6 flex flex-col justify-between overflow-hidden shadow-lg border border-slate-200/60 transition-transform group-hover:scale-[1.02]" style={{ backgroundColor: activeLogo.primaryColor }}>
              {/* Subtle background overlay */}
              <div className="absolute -right-12 -bottom-12 w-40 h-40 rounded-full bg-white/10 blur-xl pointer-events-none" />
              
              <div className="relative z-10 flex items-center justify-between">
                <LogoRenderer
                  logo={{ ...activeLogo, backgroundColor: 'transparent', primaryColor: '#FFFFFF', secondaryColor: activeLogo.accentColor || '#E2E8F0' }}
                  showBackground={false}
                  scale={0.8}
                />
              </div>

              <div className="relative z-10 text-white/90 text-[10px] space-y-0.5 border-t border-white/20 pt-3">
                <p className="font-bold text-white text-xs">Alex Turner</p>
                <p className="opacity-80">Founder & CEO, {activeLogo.companyName}</p>
                <p className="opacity-70 text-[9px]">alex@{activeLogo.companyName.toLowerCase().replace(/\s+/g, '')}.com • +1 (800) 555-0199</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('Business Card')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'Business Card' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'Business Card' ? 'Mockup Saved!' : 'Download Card Design'}</span>
          </button>
        </div>

        {/* CARD 2: Merchandise T-Shirt / Apparel */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Shirt className="w-4 h-4 text-indigo-600" />
                Cotton T-Shirt / Apparel
              </span>
              <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                Screen Printed
              </span>
            </div>

            {/* T-Shirt Visual Stage */}
            <div className="relative aspect-[1.75/1] rounded-2xl bg-slate-900 p-6 flex items-center justify-center overflow-hidden shadow-lg border border-slate-800 transition-transform group-hover:scale-[1.02]">
              {/* T-Shirt texture simulation */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-90" />
              <div className="relative z-10 p-4 rounded-xl bg-slate-900/40 border border-white/10 backdrop-blur-sm shadow-2xl">
                <LogoRenderer
                  logo={{ ...activeLogo, backgroundColor: 'transparent', primaryColor: '#FFFFFF', secondaryColor: '#38BDF8' }}
                  showBackground={false}
                  scale={0.9}
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('T-Shirt Apparel')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'T-Shirt Apparel' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'T-Shirt Apparel' ? 'Mockup Saved!' : 'Download T-Shirt Asset'}</span>
          </button>
        </div>

        {/* CARD 3: Mobile App & Icon */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-indigo-600" />
                Mobile App Icon & Splash
              </span>
              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                iOS / Android
              </span>
            </div>

            {/* Mobile Screen Visual Stage */}
            <div className="relative aspect-[1.75/1] rounded-2xl bg-gradient-to-tr from-slate-100 to-indigo-50/50 p-6 flex items-center justify-center overflow-hidden shadow-lg border border-slate-200 transition-transform group-hover:scale-[1.02]">
              <div className="flex items-center gap-4">
                {/* App Icon Tile */}
                <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 ring-2 ring-white">
                  <LogoRenderer
                    logo={{ ...activeLogo, layout: 'icon-only', backgroundColor: 'transparent', primaryColor: '#FFFFFF' }}
                    showBackground={false}
                    scale={0.8}
                  />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{activeLogo.companyName}</h4>
                  <p className="text-[11px] text-slate-500">Official Mobile App</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[9px] font-bold">
                    4.9 ★★★★★
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('App Icon')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'App Icon' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'App Icon' ? 'Mockup Saved!' : 'Download App Icon Pack'}</span>
          </button>
        </div>

        {/* CARD 4: Storefront Glass Signage */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-600" />
                Storefront Window & Wall
              </span>
              <span className="text-[11px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                3D Acrylic Sign
              </span>
            </div>

            <div className="relative aspect-[1.75/1] rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 flex items-center justify-center overflow-hidden shadow-lg border border-slate-800 transition-transform group-hover:scale-[1.02]">
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
                <LogoRenderer
                  logo={{ ...activeLogo, backgroundColor: 'transparent', primaryColor: '#FFFFFF', secondaryColor: activeLogo.accentColor || '#38BDF8' }}
                  showBackground={false}
                  scale={0.85}
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('Storefront Sign')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'Storefront Sign' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'Storefront Sign' ? 'Mockup Saved!' : 'Download Signage Asset'}</span>
          </button>
        </div>

        {/* CARD 5: Coffee Mug / Merchandise */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Coffee className="w-4 h-4 text-indigo-600" />
                Ceramic Mug / Office Merch
              </span>
              <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                11 oz Mug
              </span>
            </div>

            <div className="relative aspect-[1.75/1] rounded-2xl bg-amber-50/60 p-6 flex items-center justify-center overflow-hidden shadow-lg border border-amber-100 transition-transform group-hover:scale-[1.02]">
              <div className="w-28 h-28 rounded-full bg-white shadow-xl border border-slate-200 flex items-center justify-center p-3">
                <LogoRenderer
                  logo={{ ...activeLogo, backgroundColor: 'transparent' }}
                  showBackground={false}
                  scale={0.7}
                />
              </div>
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('Ceramic Mug')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'Ceramic Mug' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'Ceramic Mug' ? 'Mockup Saved!' : 'Download Mug Mockup'}</span>
          </button>
        </div>

        {/* CARD 6: Social Media Header / Cover */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Layout className="w-4 h-4 text-indigo-600" />
                Social Media Banner
              </span>
              <span className="text-[11px] font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
                LinkedIn / Twitter
              </span>
            </div>

            <div className="relative aspect-[1.75/1] rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800 p-6 flex flex-col items-center justify-center text-white overflow-hidden shadow-lg border border-indigo-500 transition-transform group-hover:scale-[1.02]">
              <LogoRenderer
                logo={{ ...activeLogo, backgroundColor: 'transparent', primaryColor: '#FFFFFF', secondaryColor: '#E2E8F0' }}
                showBackground={false}
                scale={0.8}
              />
            </div>
          </div>

          <button
            onClick={() => handleDownloadMockup('Social Banner')}
            className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors"
          >
            {downloadedItem === 'Social Banner' ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
            <span>{downloadedItem === 'Social Banner' ? 'Mockup Saved!' : 'Download Social Header'}</span>
          </button>
        </div>

      </div>
    </section>
  );
};
