import React, { useState } from 'react';
import { Download, Check, Sparkles, CreditCard, User, Mail, Phone, Globe, MapPin, RefreshCw, Sliders } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';
import { exportLogoImage, PngResolution } from '../utils/exportLogo';
import confetti from 'canvas-confetti';

interface BusinessCardStudioProps {
  logo: LogoData;
}

export const BusinessCardStudio: React.FC<BusinessCardStudioProps> = ({ logo }) => {
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [personName, setPersonName] = useState('Sarah Jenkins');
  const [jobTitle, setJobTitle] = useState('Co-Founder & Creative Director');
  const [email, setEmail] = useState(`sarah@${logo.companyName.toLowerCase().replace(/\s+/g, '')}.com`);
  const [phone, setPhone] = useState('+1 (555) 234-5678');
  const [website, setWebsite] = useState(`www.${logo.companyName.toLowerCase().replace(/\s+/g, '')}.com`);
  const [address, setAddress] = useState('100 Innovation Way, San Francisco, CA');
  const [paperFinish, setPaperFinish] = useState<'matte' | 'dark' | 'silk'>('matte');
  const [quality, setQuality] = useState<PngResolution>('4k');
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadCard = async () => {
    setIsExporting(true);
    const success = await exportLogoImage({
      elementId: 'business-card-canvas',
      fileName: `${logo.companyName || 'business'}-card-${cardSide}`,
      format: 'png',
      quality: quality,
      backgroundColor: paperFinish === 'dark' ? '#0F172A' : paperFinish === 'silk' ? '#1E1B4B' : '#FFFFFF'
    });
    setIsExporting(false);

    if (success) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    }
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Business Card Studio
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 font-['Plus_Jakarta_Sans']">
            Design Custom Business Cards
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Personalize contact details, toggle card sides, and download print-ready 300 DPI business card vector layouts.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase pl-2">Quality:</span>
            {(['1k', '2k', '4k', '8k'] as PngResolution[]).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuality(q)}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold uppercase transition-all ${
                  quality === q ? 'bg-black text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {q}
              </button>
            ))}
          </div>

          <button
            onClick={handleDownloadCard}
            disabled={isExporting}
            className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {downloadSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Download className="w-4 h-4" />}
            <span>{downloadSuccess ? 'Print Ready Cards Saved!' : `Download ${quality.toUpperCase()} Print Cards`}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Interactive 3D Card Preview */}
        <div className="lg:col-span-7 bg-slate-100 p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-inner flex flex-col items-center justify-center space-y-6">
          
          {/* Card Flip Control Bar */}
          <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setCardSide('front')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                cardSide === 'front' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Front Side
            </button>
            <button
              onClick={() => setCardSide('back')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                cardSide === 'back' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Back Side
            </button>
          </div>

          {/* Business Card Render Component */}
          <div
            id="business-card-canvas"
            className={`w-full max-w-md aspect-[1.75/1] rounded-2xl p-8 flex flex-col justify-between shadow-2xl border transition-all duration-500 ${
              paperFinish === 'dark'
                ? 'bg-slate-900 text-white border-slate-800'
                : paperFinish === 'silk'
                ? 'bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white border-indigo-800'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            {cardSide === 'front' ? (
              // FRONT SIDE: LOGO + CONTACT INFO
              <>
                <div className="flex items-start justify-between">
                  <LogoRenderer
                    logo={{
                      ...logo,
                      backgroundColor: 'transparent',
                      primaryColor: paperFinish === 'matte' ? logo.primaryColor : '#FFFFFF'
                    }}
                    showBackground={false}
                    scale={0.8}
                  />
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-xs font-bold">
                    HQ
                  </div>
                </div>

                <div className="space-y-1 border-t border-slate-200/20 pt-4">
                  <h4 className="font-extrabold text-base tracking-tight">{personName}</h4>
                  <p className="text-xs font-semibold opacity-75">{jobTitle}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px] opacity-80 pt-2 font-mono">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-indigo-500" /> {email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-indigo-500" /> {phone}</span>
                    <span className="flex items-center gap-1"><Globe className="w-3 h-3 text-indigo-500" /> {website}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-indigo-500" /> {address}</span>
                  </div>
                </div>
              </>
            ) : (
              // BACK SIDE: BOLD BRANDED LOGO
              <div className="w-full h-full flex items-center justify-center">
                <LogoRenderer
                  logo={{
                    ...logo,
                    backgroundColor: 'transparent',
                    primaryColor: paperFinish === 'matte' ? logo.primaryColor : '#FFFFFF'
                  }}
                  showBackground={false}
                  scale={1.2}
                />
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500 font-medium text-center">
            Standard US Size: 3.5" × 2.0" (88.9mm × 50.8mm) with 0.125" Bleed
          </p>

        </div>

        {/* Right Side: Form Customization Controls */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-md space-y-5">
          <h3 className="font-bold text-slate-900 text-lg border-b border-slate-100 pb-3 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-600" />
            Cardholder Details
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Paper Finish Texture</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'matte', label: 'Premium White Matte' },
                  { id: 'dark', label: 'Luxury Dark Linen' },
                  { id: 'silk', label: 'Indigo Silk Sheen' }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPaperFinish(p.id as any)}
                    className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition-all ${
                      paperFinish === p.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

    </section>
  );
};
