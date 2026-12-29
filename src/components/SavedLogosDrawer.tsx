import React from 'react';
import { X, Heart, Trash2, Edit3 } from 'lucide-react';
import { LogoData } from '../types';
import { LogoRenderer } from './LogoRenderer';
import { getInkColorOption } from '../data/iconsAndFonts';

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
    <div className="fixed inset-0 z-50 overflow-hidden bg-zinc-950/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full border-l border-zinc-200 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-zinc-950 text-white">
              <Heart className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-950 text-sm">Saved Stamp Designs</h3>
              <p className="text-xs text-zinc-500 tabular-nums">{savedLogos.length} saved</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {savedLogos.length === 0 ? (
            <div className="text-center py-12 space-y-2.5">
              <Heart className="w-10 h-10 text-zinc-300 mx-auto" />
              <p className="text-sm font-semibold text-zinc-800">No saved stamps yet</p>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                Click the heart icon on any stamp template to bookmark designs for comparison.
              </p>
            </div>
          ) : (
            savedLogos.map((logo) => {
              const ink = getInkColorOption(logo.inkColorId);
              return (
                <div
                  key={logo.id}
                  className="p-3.5 rounded-xl border border-zinc-200 bg-white space-y-3"
                >
                  <div onClick={() => onSelectLogo(logo)} className="cursor-pointer">
                    <LogoRenderer logo={logo} className="h-32 rounded-lg" />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div className="min-w-0">
                      <div className="font-bold text-zinc-950 truncate max-w-[160px]">{logo.companyName}</div>
                      <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
                        {logo.widthCm}×{logo.heightCm} cm · {ink.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectLogo(logo)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 transition-colors flex items-center gap-1 font-semibold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveLogo(logo.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-zinc-950 text-white font-semibold text-xs hover:bg-zinc-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
