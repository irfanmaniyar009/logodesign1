import React, { useState } from 'react';
import { ActiveTab, LogoData } from './types';
import { PRESET_TEMPLATES } from './data/presetTemplates';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LogoGalleryGrid } from './components/LogoGalleryGrid';
import { LogoEditorModal } from './components/LogoEditorModal';
import { MockupShowcase } from './components/MockupShowcase';
import { BrandKitSuite } from './components/BrandKitSuite';
import { BusinessCardStudio } from './components/BusinessCardStudio';
import { SavedLogosDrawer } from './components/SavedLogosDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [logos, setLogos] = useState<LogoData[]>(PRESET_TEMPLATES);
  const [activeLogo, setActiveLogo] = useState<LogoData>(PRESET_TEMPLATES[0]);
  const [companyNameInput, setCompanyNameInput] = useState('Aura');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [savedLogos, setSavedLogos] = useState<LogoData[]>([]);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Handle hero search / AI logo generation call
  const handleSearchLogos = async (companyName: string, industry: string) => {
    setCompanyNameInput(companyName);
    setIsAiGenerating(true);

    try {
      const res = await fetch('/api/ai/generate-logo-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, industry })
      });
      const data = await res.json();

      if (data.ideas && data.ideas.length > 0) {
        const newAiLogos: LogoData[] = data.ideas.map((idea: any, idx: number) => ({
          id: `ai-logo-${Date.now()}-${idx}`,
          companyName: companyName,
          slogan: idea.slogan || `NEXT-GEN ${industry.toUpperCase()}`,
          iconName: idea.iconName || 'Zap',
          primaryColor: idea.primaryColor || '#6366F1',
          secondaryColor: idea.secondaryColor || '#06B6D4',
          accentColor: idea.accentColor || '#F43F5E',
          backgroundColor: '#FFFFFF',
          fontFamily: idea.fontFamily || 'Plus Jakarta Sans',
          layout: idea.layout || 'horizontal',
          iconSize: 42,
          companyTextSize: 28,
          sloganTextSize: 11,
          letterSpacing: 4,
          industry: industry,
          styleTag: 'Modern',
          isAiGenerated: true,
          conceptReasoning: idea.conceptReasoning
        }));

        setLogos((prev) => [...newAiLogos, ...prev]);
        setActiveLogo(newAiLogos[0]);
      }
    } catch (err) {
      console.error('Error calling AI logo generator:', err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Select logo to view/edit
  const handleSelectLogo = (logo: LogoData) => {
    setActiveLogo(logo);
    setIsEditorOpen(true);
  };

  // Save updated logo from customizer editor
  const handleSaveLogoChanges = (updatedLogo: LogoData) => {
    setActiveLogo(updatedLogo);
    setLogos((prev) => prev.map((l) => (l.id === updatedLogo.id ? updatedLogo : l)));
  };

  // Toggle favorite saved logo
  const handleToggleSaveLogo = (logo: LogoData) => {
    if (savedLogos.some((l) => l.id === logo.id)) {
      setSavedLogos((prev) => prev.filter((l) => l.id !== logo.id));
    } else {
      setSavedLogos((prev) => [...prev, logo]);
    }
  };

  // AI Re-Imagine trigger inside modal
  const handleAiReimagine = async (companyName: string) => {
    await handleSearchLogos(companyName, activeLogo.industry || 'technology');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-['Plus_Jakarta_Sans'] selection:bg-indigo-500 selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedLogos.length}
        onOpenSavedDrawer={() => setIsSavedDrawerOpen(true)}
        onTriggerAiGenerator={() => handleSearchLogos(companyNameInput, 'technology')}
      />

      {/* Main Tab Content */}
      <main className="flex-1">
        
        {/* TAB 1: EXPLORE & GENERATE */}
        {activeTab === 'explore' && (
          <>
            <HeroSection
              onSearchLogos={handleSearchLogos}
              previewLogos={logos}
              onSelectPreviewLogo={handleSelectLogo}
            />

            <LogoGalleryGrid
              logos={logos}
              onSelectLogo={handleSelectLogo}
              savedLogoIds={savedLogos.map((l) => l.id)}
              onToggleSaveLogo={handleToggleSaveLogo}
              companyNameInput={companyNameInput}
            />
          </>
        )}

        {/* TAB 2: BRAND KIT SUITE */}
        {activeTab === 'brandkit' && (
          <BrandKitSuite logo={activeLogo} />
        )}

        {/* TAB 3: PRODUCT MOCKUPS */}
        {activeTab === 'mockups' && (
          <MockupShowcase
            activeLogo={activeLogo}
            onEditLogo={() => setIsEditorOpen(true)}
          />
        )}

        {/* TAB 4: BUSINESS CARD STUDIO */}
        {activeTab === 'businesscards' && (
          <BusinessCardStudio logo={activeLogo} />
        )}

      </main>

      {/* Interactive Editor Modal */}
      {isEditorOpen && (
        <LogoEditorModal
          logo={activeLogo}
          onSaveLogo={handleSaveLogoChanges}
          onClose={() => setIsEditorOpen(false)}
          onOpenMockupTab={() => setActiveTab('mockups')}
          onAiReimagine={handleAiReimagine}
        />
      )}

      {/* Saved Favorites Drawer */}
      <SavedLogosDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        savedLogos={savedLogos}
        onSelectLogo={(logo) => {
          setActiveLogo(logo);
          setIsSavedDrawerOpen(false);
          setIsEditorOpen(true);
        }}
        onRemoveLogo={(id) => setSavedLogos((prev) => prev.filter((l) => l.id !== id))}
      />

      {/* Footer */}
      <Footer />

    </div>
  );
}
