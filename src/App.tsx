import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { SplashHero } from './components/SplashHero';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { WhatsAppModalProvider } from './context/WhatsAppModalContext';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { isThankYouRoute, isWhatsAppBridgeRoute } from './utils/tracking';

const Hero3DScrollytelling = lazy(() =>
  import('./components/Hero3DScrollytelling').then((m) => ({ default: m.Hero3DScrollytelling }))
);
const ActionHubFastPath = lazy(() =>
  import('./components/ActionHubFastPath').then((m) => ({ default: m.ActionHubFastPath }))
);
const SystemPresentation = lazy(() =>
  import('./components/SystemPresentation').then((m) => ({ default: m.SystemPresentation }))
);
const WhyOutfire = lazy(() =>
  import('./components/WhyOutfire').then((m) => ({ default: m.WhyOutfire }))
);
const CommercialPresentation = lazy(() =>
  import('./components/CommercialPresentation').then((m) => ({ default: m.CommercialPresentation }))
);
const NormsCompliance = lazy(() =>
  import('./components/NormsCompliance').then((m) => ({ default: m.NormsCompliance }))
);
const KitchenCalculator = lazy(() =>
  import('./components/KitchenCalculator').then((m) => ({ default: m.KitchenCalculator }))
);
const SolutionsShowcase = lazy(() =>
  import('./components/SolutionsShowcase').then((m) => ({ default: m.SolutionsShowcase }))
);
const ManualsAndDocs = lazy(() =>
  import('./components/ManualsAndDocs').then((m) => ({ default: m.ManualsAndDocs }))
);
const GallerySection = lazy(() =>
  import('./components/GallerySection').then((m) => ({ default: m.GallerySection }))
);
const ContactFooter = lazy(() =>
  import('./components/ContactFooter').then((m) => ({ default: m.ContactFooter }))
);
const ClientPortalModal = lazy(() =>
  import('./components/portal/ClientPortalModal').then((m) => ({ default: m.ClientPortalModal }))
);
const OutfireOpsPortal = lazy(() =>
  import('./components/ops/OutfireOpsPortal').then((m) => ({ default: m.OutfireOpsPortal }))
);
const SolutionsPopupModal = lazy(() =>
  import('./components/SolutionsPopupModal').then((m) => ({ default: m.SolutionsPopupModal }))
);
const ThankYouPage = lazy(() =>
  import('./components/ThankYouPage').then((m) => ({ default: m.ThankYouPage }))
);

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

const PageLoaderFallback = () => (
  <div className="min-h-screen bg-[#08090b] flex items-center justify-center text-xs font-mono text-[#d4af37]">
    Carregando Outfire...
  </div>
);

function AppContent() {
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [specialRoute, setSpecialRoute] = useState<SpecialRoute>(resolveSpecialRoute);

  useEffect(() => {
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

  // Precarrega o chunk da cena 3D logo apos a primeira dobra pintar sem bloquear o LCP
  useEffect(() => {
    if (specialRoute !== null) return;
    const timer = window.setTimeout(() => {
      import('./components/Hero3DScrollytelling').catch(() => {});
    }, 300);
    return () => window.clearTimeout(timer);
  }, [specialRoute]);

  const handleOpenPortal = () => {
    setIsPortalOpen(true);
  };

  if (specialRoute === 'ops') {
    return (
      <Suspense fallback={<PageLoaderFallback />}>
        <OutfireOpsPortal />
      </Suspense>
    );
  }

  if (specialRoute === 'thankyou') {
    return (
      <Suspense fallback={<PageLoaderFallback />}>
        <ThankYouPage mode="thankyou" />
      </Suspense>
    );
  }

  if (specialRoute === 'whatsapp_bridge') {
    return (
      <Suspense fallback={<PageLoaderFallback />}>
        <ThankYouPage mode="whatsapp_bridge" />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0c0e] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Navbar */}
      <Navbar 
        onOpenPortal={handleOpenPortal}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1A. Splash Hero Imediato (LCP ultra-rapido + CTA direto WhatsApp) */}
        <SplashHero onOpenPortal={handleOpenPortal} />

        {/* 1B. 3D Scrollytelling Kitchen Scene (chunk separado) */}
        <Suspense
          fallback={
            <section
              id="hero-3d"
              className="w-full h-[100dvh] min-h-[700px] bg-[#07080a] flex items-center justify-center text-xs font-mono text-[#d4af37]"
            >
              Preparando Simulação 3D da Cozinha Industrial...
            </section>
          }
        >
          <Hero3DScrollytelling onOpenPortal={handleOpenPortal} />
        </Suspense>

        {/* 2–9. Demais seções carregadas sob demanda */}
        <Suspense fallback={null}>
          <ActionHubFastPath />
          <SystemPresentation />
          <WhyOutfire />
          <CommercialPresentation />
          <NormsCompliance />
          <KitchenCalculator />
          <SolutionsShowcase />
          <ManualsAndDocs />
          <GallerySection />
        </Suspense>
      </main>

      {/* Footer & Lead Form */}
      <Suspense fallback={null}>
        <ContactFooter onOpenPortal={handleOpenPortal} />
      </Suspense>

      {/* Persistent WhatsApp Floating Button */}
      <FloatingWhatsApp />

      {/* Client Portal Modal (somente monta quando aberto) */}
      {isPortalOpen && (
        <Suspense fallback={null}>
          <ClientPortalModal 
            isOpen={isPortalOpen} 
            onClose={() => setIsPortalOpen(false)} 
          />
        </Suspense>
      )}

      {/* Pop-up Inteligente de Soluções (Dispara ao passar pelos Slides de Apresentação) */}
      <Suspense fallback={null}>
        <SolutionsPopupModal triggerSectionId="apresentacao" />
      </Suspense>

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
