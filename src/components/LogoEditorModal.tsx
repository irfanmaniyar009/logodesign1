import React from 'react';
import { X, Stamp } from 'lucide-react';
import { LogoData, StampOrder } from '../types';
import { StampStudio } from './StampStudio';

interface LogoEditorModalProps {
  logo: LogoData;
  onSaveLogo: (updatedLogo: LogoData) => void;
  onClose: () => void;
  onAiReimagine: (stamp: LogoData) => Promise<void>;
  unlockedLogoIds?: string[];
  onOrderComplete?: (order: StampOrder, unlockFiles: boolean) => void;
  onGoToOrderTracker?: (order: StampOrder) => void;
}

export const LogoEditorModal: React.FC<LogoEditorModalProps> = ({
  logo,
  onSaveLogo,
  onClose,
  onAiReimagine,
  unlockedLogoIds = [],
  onOrderComplete,
  onGoToOrderTracker
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[96dvh] sm:h-auto sm:max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center">
              <Stamp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-950">
                Customize Flash Stamp · {logo.widthCm} × {logo.heightCm} cm
              </h2>
              <p className="text-xs text-zinc-500">
                Single-ink flat vector studio · signlogo.in
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-200/70 text-zinc-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <StampStudio
          logo={logo}
          onSaveLogo={onSaveLogo}
          onAiGenerateForStamp={onAiReimagine}
          unlockedLogoIds={unlockedLogoIds}
          onOrderComplete={onOrderComplete}
          onGoToOrderTracker={onGoToOrderTracker}
          canvasId="modal-stamp-canvas"
          isModal={true}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
