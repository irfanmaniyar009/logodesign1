import React from 'react';
import { Sparkles, Heart, ShieldCheck, Download, Award } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-gray-500 text-xs border-t border-gray-100 pt-12 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Top 4 Key Value Props */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-gray-100">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gray-100 text-black shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">AI Logo Generation</h4>
              <p className="text-gray-500 text-xs mt-0.5">Instant high-resolution vector logos tailored to your brand identity.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gray-100 text-black shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Full Commercial Rights</h4>
              <p className="text-gray-500 text-xs mt-0.5">100% trademarkable design ownership for business registration.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gray-100 text-black shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Vector SVG & PNG Export</h4>
              <p className="text-gray-500 text-xs mt-0.5">Print-ready 300 DPI graphics for billboards, web, and merch.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-gray-100 text-black shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm">Complete Brand Kit</h4>
              <p className="text-gray-500 text-xs mt-0.5">Business cards, social covers, and brand guidelines in one zip.</p>
            </div>
          </div>
        </div>

        {/* Links Directory Columns */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          
          <div className="col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center font-bold">
                <div className="w-3.5 h-3.5 border-2 border-white rounded-sm rotate-45" />
              </div>
              <span className="text-lg font-extrabold text-black uppercase tracking-tight font-['Plus_Jakarta_Sans']">
                Design<span className="text-gray-400 font-normal">.com</span>
              </span>
            </div>
            <p className="text-gray-500 text-xs max-w-sm leading-relaxed">
              Design.com is the world's leading AI logo generator and graphic design platform. Trusted by millions of startups, small businesses, and creators globally.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-gray-900 mb-3">Design Tools</h5>
            <ul className="space-y-2 text-gray-500">
              <li><a href="#" className="hover:text-black transition-colors">AI Logo Maker</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Business Card Studio</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Brand Kit Generator</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Social Post Creator</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Favicon Generator</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-gray-900 mb-3">Industries</h5>
            <ul className="space-y-2 text-gray-500">
              <li><a href="#" className="hover:text-black transition-colors">Tech & AI Logos</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Real Estate Logos</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Food & Bakery Logos</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Fitness & Sports Logos</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Luxury & Fashion Logos</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-gray-900 mb-3">Company</h5>
            <ul className="space-y-2 text-gray-500">
              <li><a href="#" className="hover:text-black transition-colors">About Design.com</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Pricing Plans</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Reviews & Rating</a></li>
              <li><a href="#" className="hover:text-black transition-colors">Privacy & Terms</a></li>
              <li><a href="#" className="hover:text-black transition-colors">24/7 Support</a></li>
            </ul>
          </div>

        </div>

        {/* Minimal Copyright Footer Bar */}
        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-widest">
          <div>© {new Date().getFullYear()} Design.com • All Rights Reserved</div>
          <div className="flex items-center gap-6 my-2 sm:my-0">
            <a href="#" className="hover:text-black transition-colors">Terms</a>
            <a href="#" className="hover:text-black transition-colors">Privacy</a>
            <a href="#" className="hover:text-black transition-colors">Cookies</a>
            <a href="#" className="hover:text-black transition-colors">License</a>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span>Systems Operational</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
