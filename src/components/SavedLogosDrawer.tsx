import React from 'react';
import { X, Heart, Trash2, Edit3, Download, Sparkles } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';

interface SavedLogosDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedLogos: LogoData[];
  onSelectLogo: (logo: LogoData) => void;
  onRemoveLogo: (id: string) => void;
}

export const SavedLogosDrawer: React.FC<SavedLogosDrawerProps> = ({
  isOpen,
  onClose,
  savedLogos,
  onSelectLogo,
  onRemoveLogo
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Saved Favorite Logos</h3>
              <p className="text-xs text-slate-500">{savedLogos.length} saved concept(s)</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {savedLogos.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Heart className="w-12 h-12 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">No saved logos yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Click the heart icon on any logo card to save concepts for quick side-by-side comparison.
              </p>
            </div>
          ) : (
            savedLogos.map((logo) => (
              <div
                key={logo.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div onClick={() => onSelectLogo(logo)} className="cursor-pointer">
                  <LogoRenderer logo={logo} className="h-36" />
                </div>

                <div className="flex items-center justify-between text-xs font-bold pt-1">
                  <span className="text-slate-900 truncate max-w-[160px]">{logo.companyName}</span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSelectLogo(logo)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>

                    <button
                      onClick={() => onRemoveLogo(logo.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
          >
            Close Saved Gallery
          </button>
        </div>

      </div>
    </div>
  );
};
