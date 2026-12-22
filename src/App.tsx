import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero3DScrollytelling } from './components/Hero3DScrollytelling';
import { SystemPresentation } from './components/SystemPresentation';
import { WhyOutfire } from './components/WhyOutfire';
import { NormsCompliance } from './components/NormsCompliance';
import { KitchenCalculator } from './components/KitchenCalculator';
import { SolutionsShowcase } from './components/SolutionsShowcase';
import { CommercialPresentation } from './components/CommercialPresentation';
import { ManualsAndDocs } from './components/ManualsAndDocs';
import { GallerySection } from './components/GallerySection';
import { ContactFooter } from './components/ContactFooter';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { WhatsAppModalProvider } from './context/WhatsAppModalContext';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ClientPortalModal } from './components/portal/ClientPortalModal';
import { OutfireOpsPortal } from './components/ops/OutfireOpsPortal';
import { SolutionsPopupModal } from './components/SolutionsPopupModal';
import { ActionHubFastPath } from './components/ActionHubFastPath';
import { ThankYouPage } from './components/ThankYouPage';
import { isThankYouRoute, isWhatsAppBridgeRoute } from './utils/tracking';

type SpecialRoute = 'ops' | 'thankyou' | 'whatsapp_bridge' | null;

function resolveSpecialRoute(): SpecialRoute {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();

  if (
    path.startsWith('/outfire-ops') ||
    path.startsWith('/ops') ||
    path.startsWith('/admin') ||
    path.startsWith('/tecnico') ||
    hash.startsWith('#ops') ||
    hash.startsWith('#outfire-ops') ||
    hash.startsWith('#admin') ||
    hash.startsWith('#tecnico')
  ) {
    return 'ops';
  }

  if (isThankYouRoute(path, hash)) {
    return 'thankyou';
  }

  if (isWhatsAppBridgeRoute(path, hash)) {
    return 'whatsapp_bridge';
  }

  return null;
}

function AppContent() {
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [specialRoute, setSpecialRoute] = useState<SpecialRoute>(resolveSpecialRoute);

  React.useEffect(() => {
    const handleRouteChange = () => {
      setSpecialRoute(resolveSpecialRoute());
    };
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  const handleOpenPortal = () => {
    setIsPortalOpen(true);
  };

  if (specialRoute === 'ops') {
    return <OutfireOpsPortal />;
  }

  if (specialRoute === 'thankyou') {
    return <ThankYouPage mode="thankyou" />;
  }

  if (specialRoute === 'whatsapp_bridge') {
    return <ThankYouPage mode="whatsapp_bridge" />;
  }

  return (
    <div className="min-h-screen bg-[#0a0c0e] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Navbar */}
      <Navbar 
        onOpenPortal={handleOpenPortal}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. 3D Scrollytelling Hero */}
        <Hero3DScrollytelling onOpenPortal={handleOpenPortal} />

        {/* 2. Hub de Ação Rápida & Conversão Direta (Os 4 Caminhos Comerciais) */}
        <ActionHubFastPath />

        {/* 3. Central Outfire VTS 32S3 Presentation */}
        <SystemPresentation />

        {/* 3. Why Outfire: The Danger of Water & Class K Chemistry */}
        <WhyOutfire />

        {/* 4. Commercial Presentation: Video Tour & Engineering Slides */}
        <CommercialPresentation />

        {/* 5. Technical Norms Compliance (NBR 14518, NFPA, Bombeiros AVCB) */}
        <NormsCompliance />

        {/* 6. Interactive Kitchen Calculator & Automated Blueprint Diagram */}
        <KitchenCalculator />

        {/* 7. Kits Completos, Instalação Nacional & Manutenção de Sistemas */}
        <SolutionsShowcase />

        {/* 8. Installation Manuals & Technical Documentation */}
        <ManualsAndDocs />

        {/* 9. Gallery of Real Installations */}
        <GallerySection />
      </main>

      {/* Footer & Lead Form */}
      <ContactFooter onOpenPortal={handleOpenPortal} />

      {/* Persistent WhatsApp Floating Button */}
      <FloatingWhatsApp />

      {/* Client Portal Modal (Portal do Cliente & Obras - Exclusivo Restaurante) */}
      <ClientPortalModal 
        isOpen={isPortalOpen} 
        onClose={() => setIsPortalOpen(false)} 
      />

      {/* Pop-up Inteligente de Soluções (Dispara ao passar pelos Slides de Apresentação) */}
      <SolutionsPopupModal triggerSectionId="apresentacao" />

      {/* LGPD Cookie Consent Banner */}
      <CookieConsentBanner />
    </div>
  );
}

export function App() {
  return (
    <WhatsAppModalProvider>
      <AppContent />
    </WhatsAppModalProvider>
  );
}
export default App;
