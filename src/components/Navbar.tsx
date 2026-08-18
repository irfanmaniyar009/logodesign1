import React from 'react';
import { Sparkles, Heart, Wand2, CreditCard, Layers, Share2, Compass } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  savedCount: number;
  onOpenSavedDrawer: () => void;
  onTriggerAiGenerator: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  onOpenSavedDrawer,
  onTriggerAiGenerator
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md transition-all h-[72px] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <div
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0 group-hover:bg-gray-800 transition-colors">
              <div className="w-4 h-4 border-2 border-white rounded-sm rotate-45" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight uppercase text-black font-['Plus_Jakarta_Sans']">
                Design<span className="text-gray-400 font-normal">.com</span>
              </span>
              <span className="hidden sm:inline-block text-[10px] font-bold tracking-widest uppercase bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                AI Studio
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('explore')}
              className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'explore'
                  ? 'bg-gray-100 text-black font-semibold'
                  : 'text-gray-500 hover:text-black hover:bg-gray-50'
              }`}
            >
              <Compass className="w-4 h-4 text-gray-400" />
              Logo Templates
            </button>

            <button
              onClick={() => setActiveTab('brandkit')}
              className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'brandkit'
                  ? 'bg-gray-100 text-black font-semibold'
                  : 'text-gray-500 hover:text-black hover:bg-gray-50'
              }`}
            >
              <Layers className="w-4 h-4 text-gray-400" />
              Brand Kits
            </button>

            <button
              onClick={() => setActiveTab('mockups')}
              className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'mockups'
                  ? 'bg-gray-100 text-black font-semibold'
                  : 'text-gray-500 hover:text-black hover:bg-gray-50'
              }`}
            >
              <Share2 className="w-4 h-4 text-gray-400" />
              Product Mockups
            </button>

            <button
              onClick={() => setActiveTab('businesscards')}
              className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'businesscards'
                  ? 'bg-gray-100 text-black font-semibold'
                  : 'text-gray-500 hover:text-black hover:bg-gray-50'
              }`}
            >
              <CreditCard className="w-4 h-4 text-gray-400" />
              Business Cards
            </button>
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* AI Generator Quick Trigger */}
          <button
            onClick={onTriggerAiGenerator}
            className="text-[14px] font-semibold bg-black text-white px-5 py-2.5 rounded-lg hover:bg-gray-800 transition-all shadow-sm flex items-center gap-2 active:scale-98"
          >
            <Wand2 className="w-4 h-4" />
            <span className="hidden sm:inline">AI Logo Maker</span>
          </button>

          {/* Saved Favorites Drawer Button */}
          <button
            onClick={onOpenSavedDrawer}
            className="relative p-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-rose-600 transition-colors flex items-center justify-center"
            title="Saved Logos"
          >
            <Heart className="w-5 h-5" />
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                {savedCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
