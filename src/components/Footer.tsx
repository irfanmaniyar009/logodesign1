import React from 'react';
import { Stamp, Layers, Maximize2, Download } from 'lucide-react';
import { ActiveTab } from '../types';

interface FooterProps {
  onNavigate?: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white text-zinc-500 text-xs border-t border-zinc-200 pt-12 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Flash Stamp Machine Standards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-10 border-b border-zinc-200">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-zinc-100 text-zinc-950 shrink-0">
              <Stamp className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-zinc-950 text-sm">Flash Machine Ready</h4>
              <p className="text-zinc-500 text-xs mt-0.5">
                Flat single-color artwork built strictly for flash stamp exposure with zero shading or 3D effects.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-zinc-100 text-zinc-950 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-zinc-950 text-sm">6 Dedicated Ink Colors</h4>
              <p className="text-zinc-500 text-xs mt-0.5">
                Choose from Black, Green, Blue, Violet, White, or Red ink pads — one pure color per stamp.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-zinc-100 text-zinc-950 shrink-0">
              <Maximize2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-zinc-950 text-sm">Exact Physical Sizes</h4>
              <p className="text-zinc-500 text-xs mt-0.5">
                Calibrated templates for 3 × 1 cm pen stamps, 2 × 5 cm, 3 × 3 cm seals, and custom dimensions.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-zinc-100 text-zinc-950 shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-zinc-950 text-sm">2K / 4K / 8K &amp; Vector SVG</h4>
              <p className="text-zinc-500 text-xs mt-0.5">
                Export clean black-and-white flash exposure films or high-DPI PNG and lossless SVG files.
              </p>
            </div>
          </div>
        </div>

        {/* Directory */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-zinc-950 text-white flex items-center justify-center">
                <Stamp className="w-3.5 h-3.5" />
              </div>
              <span className="text-base font-extrabold text-zinc-950 uppercase tracking-tight">
                SIGNLOGO<span className="text-zinc-400 font-normal">.IN</span>
              </span>
            </div>
            <p className="text-zinc-500 text-xs max-w-sm leading-relaxed">
              www.signlogo.in custom flash stamp self-design portal. Design clean single-ink logos and rubber stamps for office, medical, legal, and packaging use.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-zinc-950 mb-3">Studio Tools</h5>
            <ul className="space-y-2 text-zinc-500">
              <li>
                <button type="button" onClick={() => onNavigate?.('studio')} className="hover:text-zinc-950 transition-colors">
                  Flash Stamp Studio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('templates')} className="hover:text-zinc-950 transition-colors">
                  Stamp Templates
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('sizes')} className="hover:text-zinc-950 transition-colors">
                  Stamp Size Guide (cm)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('previews')} className="hover:text-zinc-950 transition-colors">
                  Paper Impression Previews
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('orders')} className="hover:text-zinc-950 transition-colors">
                  Track Order &amp; Unlock Files
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('admin')} className="hover:text-zinc-950 transition-colors font-semibold text-zinc-700">
                  Owner Admin Panel
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-zinc-950 mb-3">Popular Sizes</h5>
            <ul className="space-y-2 text-zinc-500 font-mono tabular-nums">
              <li>3 × 1 cm Pen Stamp</li>
              <li>5 × 2 cm Address Rect</li>
              <li>2 × 5 cm Vertical Stamp</li>
              <li>3 × 3 cm Square Seal</li>
              <li>4 × 4 cm Round Seal</li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="pt-6 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between text-[11px] font-semibold text-zinc-400 uppercase tracking-widest gap-2">
          <div>© {new Date().getFullYear()} SIGNLOGO · WWW.SIGNLOGO.IN</div>
          <div className="flex items-center gap-4">
            <span>Single-Color Flash Stamp System</span>
            <button
              type="button"
              onClick={() => onNavigate?.('admin')}
              className="hover:text-zinc-950 transition-colors"
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
