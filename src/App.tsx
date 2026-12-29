import React, { useEffect, useState } from 'react';
import { ActiveTab, InkColorId, LogoData, StampOrder, StampSizePreset } from './types';
import { PRESET_TEMPLATES } from './data/presetTemplates';
import { getInkColorOption, getStampSizePreset } from './data/iconsAndFonts';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LogoGalleryGrid } from './components/LogoGalleryGrid';
import { StampStudio } from './components/StampStudio';
import { SizeGuideSection } from './components/SizeGuideSection';
import { PaperPreviewShowcase } from './components/PaperPreviewShowcase';
import { OrderStatusSection } from './components/OrderStatusSection';
import { AdminPanel } from './components/AdminPanel';
import { LogoEditorModal } from './components/LogoEditorModal';
import { SavedLogosDrawer } from './components/SavedLogosDrawer';
import { Footer } from './components/Footer';

const UNLOCKED_STORAGE_KEY = 'signlogo_unlocked_ids_v1';
const ORDERS_STORAGE_KEY = 'signlogo_orders_v1';

function detectInitialTab(): ActiveTab {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' || window.location.pathname === '/admin') {
      return 'admin';
    }
    if (params.get('track') === '1' || window.location.pathname === '/orders') {
      return 'orders';
    }
  } catch {
    // ignore
  }
  return 'templates';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(detectInitialTab);
  const [logos, setLogos] = useState<LogoData[]>(PRESET_TEMPLATES);
  const [activeLogo, setActiveLogo] = useState<LogoData>(PRESET_TEMPLATES[0]);
  const [companyNameInput, setCompanyNameInput] = useState('SIGNLOGO STUDIO');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [savedLogos, setSavedLogos] = useState<LogoData[]>([]);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [trackedOrderTarget, setTrackedOrderTarget] = useState<StampOrder | null>(null);

  // Admin session Bearer token is kept strictly in React memory (never persisted in localStorage/sessionStorage).
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [unlockedLogoIds, setUnlockedLogoIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNLOCKED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<StampOrder[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(unlockedLogoIds));
    } catch {
      // ignore storage quota errors
    }
  }, [unlockedLogoIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  const handleOrderComplete = (order: StampOrder, unlockFiles: boolean) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
    if (unlockFiles && order.filesUnlocked && order.status !== 'pending' && order.status !== 'rejected') {
      setUnlockedLogoIds((prev) =>
        prev.includes(order.logo.id) ? prev : [...prev, order.logo.id]
      );
    }
  };

  const handleOrderSynced = (syncedOrder: StampOrder) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderId === syncedOrder.orderId);
      return exists
        ? prev.map((o) => (o.orderId === syncedOrder.orderId ? syncedOrder : o))
        : [syncedOrder, ...prev];
    });

    const isVerifiedUnlock =
      Boolean(syncedOrder.filesUnlocked) &&
      syncedOrder.status !== 'pending' &&
      syncedOrder.status !== 'rejected';

    if (isVerifiedUnlock) {
      setUnlockedLogoIds((prev) =>
        prev.includes(syncedOrder.logo.id) ? prev : [...prev, syncedOrder.logo.id]
      );
    } else {
      setUnlockedLogoIds((prev) => prev.filter((id) => id !== syncedOrder.logo.id));
    }
  };

  const handleGoToOrderTracker = (order: StampOrder) => {
    setTrackedOrderTarget(order);
    setActiveTab('orders');
  };

  const handleGenerateStamps = async (params: {
    companyName: string;
    slogan: string;
    industry: string;
    inkColorId: InkColorId;
    stampSizeId: string;
  }) => {
    const { companyName, slogan, industry, inkColorId, stampSizeId } = params;
    const sizePreset = getStampSizePreset(stampSizeId);
    const inkOption = getInkColorOption(inkColorId);

    setCompanyNameInput(companyName);
    setIsAiGenerating(true);
    setAiNotice(null);

    const immediateDraft: LogoData = {
      ...activeLogo,
      id: `draft-${Date.now()}`,
      companyName,
      slogan: slogan || activeLogo.slogan,
      industry,
      inkColorId: inkOption.id,
      primaryColor: inkOption.hex,
      backgroundColor: inkOption.surfaceHex,
      stampSizeId: sizePreset.id,
      widthCm: sizePreset.widthCm,
      heightCm: sizePreset.heightCm,
      stampShape: sizePreset.shape
    };
    setActiveLogo(immediateDraft);

    try {
      const res = await fetch('/api/ai/generate-logo-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          industry,
          preferredInk: inkColorId,
          stampSizeLabel: sizePreset.label,
          widthCm: sizePreset.widthCm,
          heightCm: sizePreset.heightCm,
          stampShape: sizePreset.shape,
          sloganHint: slogan
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setAiNotice(
          data.error ||
            'AI concept service is currently unavailable. Your stamp draft is loaded in the Studio for manual editing.'
        );
        return;
      }

      if (data.ideas && data.ideas.length > 0) {
        const newAiStamps: LogoData[] = data.ideas.map((idea: any, idx: number) => {
          const ideaInk = getInkColorOption(idea.inkColorId || inkColorId);
          return {
            id: `ai-stamp-${Date.now()}-${idx}`,
            companyName: companyName,
            slogan: slogan || idea.slogan || 'WWW.SIGNLOGO.IN',
            iconName: idea.iconName || 'Stamp',
            inkColorId: ideaInk.id,
            primaryColor: ideaInk.hex,
            backgroundColor: ideaInk.surfaceHex,
            fontFamily: idea.fontFamily || 'Plus Jakarta Sans',
            layout: idea.layout || (sizePreset.widthCm / sizePreset.heightCm >= 2 ? 'horizontal' : 'vertical'),
            stampSizeId: sizePreset.id,
            widthCm: sizePreset.widthCm,
            heightCm: sizePreset.heightCm,
            stampShape: sizePreset.shape,
            borderStyle: idea.borderStyle || 'single',
            borderWidth: 2,
            iconSize: sizePreset.heightCm <= 1.5 ? 24 : 34,
            companyTextSize: sizePreset.heightCm <= 1.5 ? 18 : 22,
            sloganTextSize: 10,
            letterSpacing: 1,
            uppercaseText: true,
            industry,
            styleTag:
              sizePreset.category === 'pen'
                ? 'Pen Stamp'
                : sizePreset.shape === 'circle'
                ? 'Round Seal'
                : sizePreset.shape === 'square'
                ? 'Square Seal'
                : 'Office Rect',
            isAiGenerated: true,
            conceptReasoning: idea.conceptReasoning
          };
        });

        setLogos((prev) => [...newAiStamps, ...prev]);
        setActiveLogo(newAiStamps[0]);
      }
    } catch (err) {
      console.error('Error generating stamp concepts:', err);
      setAiNotice('Unable to reach the AI endpoint. You can customize any template directly in Stamp Studio.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSelectLogo = (logo: LogoData) => {
    setActiveLogo(logo);
    setIsEditorOpen(true);
  };

  const handleSaveLogoChanges = (updatedLogo: LogoData) => {
    setActiveLogo(updatedLogo);
    setLogos((prev) => {
      const exists = prev.some((l) => l.id === updatedLogo.id);
      return exists ? prev.map((l) => (l.id === updatedLogo.id ? updatedLogo : l)) : [updatedLogo, ...prev];
    });
  };

  const handleToggleSaveLogo = (logo: LogoData) => {
    if (savedLogos.some((l) => l.id === logo.id)) {
      setSavedLogos((prev) => prev.filter((l) => l.id !== logo.id));
    } else {
      setSavedLogos((prev) => [...prev, logo]);
    }
  };

  const handleSelectSizeForStudio = (preset: StampSizePreset) => {
    const updated: LogoData = {
      ...activeLogo,
      stampSizeId: preset.id,
      widthCm: preset.widthCm,
      heightCm: preset.heightCm,
      stampShape: preset.shape,
      layout: preset.widthCm / preset.heightCm >= 2 ? 'horizontal' : activeLogo.layout
    };
    setActiveLogo(updated);
    setActiveTab('studio');
  };

  const handleAiReimagine = async (stamp: LogoData) => {
    await handleGenerateStamps({
      companyName: stamp.companyName,
      slogan: stamp.slogan,
      industry: stamp.industry || 'office',
      inkColorId: stamp.inkColorId,
      stampSizeId: stamp.stampSizeId
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 pb-[60px] md:pb-0">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedLogos.length}
        onOpenSavedDrawer={() => setIsSavedDrawerOpen(true)}
        onCreateNewStamp={() => setActiveTab('studio')}
      />

      <main className="flex-1">
        {activeTab === 'templates' && (
          <>
            <HeroSection
              onGenerateStamps={handleGenerateStamps}
              previewLogos={logos}
              onSelectPreviewLogo={(logo) => {
                setActiveLogo(logo);
                setActiveTab('studio');
              }}
              isGenerating={isAiGenerating}
              aiNotice={aiNotice}
            />

            <LogoGalleryGrid
              logos={logos}
              onSelectLogo={handleSelectLogo}
              savedLogoIds={savedLogos.map((l) => l.id)}
              onToggleSaveLogo={handleToggleSaveLogo}
              companyNameInput={companyNameInput}
              unlockedLogoIds={unlockedLogoIds}
              onOrderComplete={handleOrderComplete}
              onGoToOrderTracker={handleGoToOrderTracker}
            />
          </>
        )}

        {activeTab === 'studio' && (
          <StampStudio
            logo={activeLogo}
            onSaveLogo={handleSaveLogoChanges}
            onAiGenerateForStamp={handleAiReimagine}
            onOpenPaperPreviews={() => setActiveTab('previews')}
            unlockedLogoIds={unlockedLogoIds}
            onOrderComplete={handleOrderComplete}
            onGoToOrderTracker={handleGoToOrderTracker}
            canvasId="studio-stamp-canvas"
          />
        )}

        {activeTab === 'sizes' && (
          <SizeGuideSection
            activeSizeId={activeLogo.stampSizeId}
            onSelectSizeForStudio={handleSelectSizeForStudio}
          />
        )}

        {activeTab === 'previews' && (
          <PaperPreviewShowcase
            activeLogo={activeLogo}
            onEditInStudio={() => setActiveTab('studio')}
            unlockedLogoIds={unlockedLogoIds}
            onOrderComplete={handleOrderComplete}
            onGoToOrderTracker={handleGoToOrderTracker}
          />
        )}

        {activeTab === 'orders' && (
          <OrderStatusSection
            recentOrders={orders}
            initialLookupOrder={trackedOrderTarget}
            onOrderSynced={handleOrderSynced}
            onLoadStampToStudio={(logo) => {
              setActiveLogo(logo);
              setActiveTab('studio');
            }}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            adminToken={adminToken}
            onSetAdminToken={setAdminToken}
            onOrderUpdated={handleOrderSynced}
          />
        )}
      </main>

      {isEditorOpen && (
        <LogoEditorModal
          logo={activeLogo}
          onSaveLogo={(updated) => {
            handleSaveLogoChanges(updated);
            setActiveTab('studio');
          }}
          onClose={() => setIsEditorOpen(false)}
          onAiReimagine={handleAiReimagine}
          unlockedLogoIds={unlockedLogoIds}
          onOrderComplete={handleOrderComplete}
          onGoToOrderTracker={(order) => {
            setIsEditorOpen(false);
            handleGoToOrderTracker(order);
          }}
        />
      )}

      <SavedLogosDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        savedLogos={savedLogos}
        onSelectLogo={(logo) => {
          setActiveLogo(logo);
          setIsSavedDrawerOpen(false);
          setActiveTab('studio');
        }}
        onRemoveLogo={(id) => setSavedLogos((prev) => prev.filter((l) => l.id !== id))}
      />

      <Footer onNavigate={setActiveTab} />
    </div>
  );
}
