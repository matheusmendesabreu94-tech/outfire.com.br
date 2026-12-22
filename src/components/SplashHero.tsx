import React from 'react';
import {
  ChevronDown,
  Flame,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { useWhatsAppModal } from '../context/WhatsAppModalContext';

interface SplashHeroProps {
  onOpenPortal?: (mode?: 'client' | 'admin') => void;
}

declare global {
  interface Window {
    __outfirePendingScenario?: 'real_fire' | 'accidental_discharge' | 'choose' | null;
  }
}

function triggerHero3DScenario(mode: 'real_fire' | 'accidental_discharge' | 'choose') {
  if (typeof window === 'undefined') return;
  window.__outfirePendingScenario = mode;
  window.dispatchEvent(new CustomEvent('outfire:start-scenario', { detail: mode }));
  const target = document.getElementById('hero-3d');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

export const SplashHero: React.FC<SplashHeroProps> = ({ onOpenPortal }) => {
  const { openLeadModal } = useWhatsAppModal();

  const handleWhatsAppQuote = () => {
    openLeadModal({
      origem: 'hero_principal_whatsapp',
      title: 'Orçamento Técnico — Combate a Incêndio para Cozinhas',
      subtitle:
        'Receba o dimensionamento conforme ABNT NBR 14518, valores de Kit de Fábrica ou Instalação Noturna com ART no WhatsApp.',
      defaultMessage:
        'Olá! Vim pelo site da Outfire e gostaria de um orçamento de sistema de combate a incêndio para cozinha industrial / coifa.',
      detalhes: 'Solicitação direta na tela inicial (Kit, Instalação ou Manutenção NBR 14518)',
    });
  };

  return (
    <section
      id="splash-hero"
      className="relative w-full min-h-[100dvh] bg-[#05070a] flex flex-col items-center justify-center select-none overflow-hidden z-20 px-4 pt-20 pb-20 sm:py-16"
    >
      {/* Top Header Bar */}
      <div className="absolute top-0 left-0 w-full z-30 p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-[#05070a]/95 via-[#05070a]/60 to-transparent">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4af37] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#d4af37]"></span>
          </span>
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#e5c05d] font-bold">
            NBR 14518 / NFPA 96 & 17A
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onOpenPortal?.('client')}
            className="px-3 sm:px-4 py-2 rounded-xl bg-black/60 hover:bg-[#d4af37]/20 border border-[#d4af37]/40 hover:border-[#d4af37] text-[#f3e5ab] text-xs font-bold transition-all shadow-[0_0_15px_rgba(212,175,55,0.2)] flex items-center gap-2 cursor-pointer backdrop-blur-md"
            title="Acessar Área do Cliente / Restaurante"
          >
            <User className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Área do Cliente</span>
          </button>
        </div>
      </div>

      {/* Brilho radial dourado no centro */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#d4af37]/15 via-[#0a0c10]/60 to-[#05070a] pointer-events-none" />

      {/* Bloco Principal Central (LCP + Proposta de Valor + CTA WhatsApp + Acesso 3D) */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
        <img
          src="/assets/logo-outfire-gold.png"
          alt="Outfire Sistemas Contra Incêndio"
          width={650}
          height={165}
          fetchPriority="high"
          decoding="sync"
          className="w-56 sm:w-80 md:w-[390px] max-w-[78vw] h-auto object-contain drop-shadow-[0_0_45px_rgba(212,175,55,0.4)] select-none transition-transform duration-700 hover:scale-105"
        />

        <h1 className="mt-4 sm:mt-5 text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-sans leading-[1.15]">
          Combate Automático a Incêndio para{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#b89628]">
            Cozinhas Industriais e Coifas
          </span>
        </h1>

        <p className="mt-3 text-xs sm:text-sm md:text-base text-gray-300 max-w-2xl leading-relaxed">
          Sistemas fixos com <strong className="text-white">Saponificante Classe K + CO₂ no Duto</strong>,
          corte automático de gás e exaustão. <strong className="text-[#f3e5ab]">Kits de fábrica, instalação noturna sem parar sua operação e manutenção multimarcas.</strong>
        </p>

        {/* Selos de Confiança */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-gray-300">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Laudo ART CREA & AVCB
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
            Atendimento SP & Todo o Brasil
          </span>
        </div>

        {/* CTAs Principais (Foco em Conversão WhatsApp + Simulação 3D) */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xl">
          <button
            type="button"
            onClick={handleWhatsAppQuote}
            className="w-full sm:w-auto flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-sm shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white/15 shrink-0" />
            <span>Orçamento no WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => triggerHero3DScenario('choose')}
            className="w-full sm:w-auto flex-1 py-3.5 px-6 rounded-2xl bg-black/80 hover:bg-[#d4af37]/15 border border-[#d4af37]/60 text-[#f3e5ab] font-extrabold text-sm shadow-[0_0_25px_rgba(212,175,55,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
            <span>Simulação 3D na Cozinha</span>
            <ChevronDown className="w-4 h-4 text-[#d4af37] animate-bounce shrink-0" />
          </button>
        </div>

        {/* Atalhos Diretos da Simulação 3D (Centralizados sem colidir com WhatsApp flutuante no mobile) */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => triggerHero3DScenario('real_fire')}
            className="px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-500/60 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95"
          >
            <Flame className="w-3 h-3 text-red-400" />
            <span>Ver Combate a Incêndio Real</span>
          </button>

          <button
            type="button"
            onClick={() => triggerHero3DScenario('accidental_discharge')}
            className="px-3 py-1.5 rounded-lg bg-black/80 hover:bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#f3e5ab] text-[11px] font-bold flex items-center gap-1.5 shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95"
          >
            <UtensilsCrossed className="w-3 h-3 text-[#d4af37]" />
            <span>Ver Bloqueio de Disparo Acidental</span>
          </button>
        </div>
      </div>
    </section>
  );
};
