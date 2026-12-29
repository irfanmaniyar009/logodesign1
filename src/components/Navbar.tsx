import React from 'react';
import {
  Eye,
  Heart,
  LayoutGrid,
  Maximize2,
  PackageSearch,
  PenTool,
  Stamp
} from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  savedCount: number;
  onOpenSavedDrawer: () => void;
  onCreateNewStamp: () => void;
}

const MOBILE_TABS: { id: ActiveTab; label: string; Icon: React.ElementType }[] = [
  { id: 'templates', label: 'Templates', Icon: LayoutGrid },
  { id: 'studio', label: 'Studio', Icon: PenTool },
  { id: 'sizes', label: 'Sizes', Icon: Maximize2 },
  { id: 'previews', label: 'Previews', Icon: Eye },
  { id: 'orders', label: 'Orders', Icon: PackageSearch }
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  onOpenSavedDrawer,
  onCreateNewStamp
}) => {
  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full h-14 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 text-left min-h-[44px]"
          >
            <div className="w-8 h-8 bg-zinc-950 rounded-md flex items-center justify-center shrink-0">
              <Stamp className="w-4 h-4 text-white" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-zinc-950 whitespace-nowrap">
              SIGNLOGO<span className="text-zinc-400 font-medium">.IN</span>
            </span>
          </button>

          {/* Zone 2: Desktop Single-line Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'studio' ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              Stamp Studio
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'templates' ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              Templates
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sizes')}
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'sizes' ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              Stamp Sizes
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('previews')}
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'previews' ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              Paper Previews
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'orders' ? 'text-zinc-950 font-semibold' : 'text-zinc-500 hover:text-zinc-950'
              }`}
            >
              Track Order
            </button>
          </nav>

          {/* Zone 3: Saved & Primary CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSavedDrawer}
              className="relative min-w-[40px] min-h-[40px] p-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition-colors flex items-center justify-center"
              title="Saved Stamps"
              aria-label="Saved Stamps"
            >
              <Heart className="w-4 h-4" />
              {savedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-zinc-950 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onCreateNewStamp}
              className="text-xs sm:text-sm font-semibold bg-zinc-950 text-white px-3.5 sm:px-4 min-h-[40px] rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap"
            >
              Design Stamp
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Thumb-Zone Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 grid grid-cols-5 h-[60px]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {MOBILE_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors active:bg-zinc-100 ${
                isActive ? 'text-zinc-950 font-bold' : 'text-zinc-500 font-medium'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 1.9} />
              <span className="text-[10px] leading-none whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
