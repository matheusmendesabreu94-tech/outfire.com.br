import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  ShieldCheck,
  Clock,
  FileCheck2,
  Building2,
  Phone,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  ConversionContext,
  OFFICIAL_WHATSAPP_BASE_URL,
  OFFICIAL_WHATSAPP_PHONE_DISPLAY,
  getConversionSnapshot,
  trackAndOpenDirectWhatsApp,
  trackThankYouConversionView,
} from '../utils/tracking';

interface ThankYouPageProps {
  mode?: 'thankyou' | 'whatsapp_bridge';
}

const DEFAULT_DIRECT_MESSAGE =
  'Olá! Vim pelo Google / site oficial da Outfire e gostaria de solicitar um orçamento de combate a incêndio para cozinha industrial.';

export const ThankYouPage: React.FC<ThankYouPageProps> = ({ mode = 'thankyou' }) => {
  const [snapshot, setSnapshot] = useState<ConversionContext | null>(null);
  const isBridgeMode = mode === 'whatsapp_bridge';

  useEffect(() => {
    const existing = getConversionSnapshot();
    setSnapshot(existing);

    // Impede indexacao organica da pagina de conversao para nao inflar metricas
    const robotsMeta = document.createElement('meta');
    robotsMeta.name = 'robots';
    robotsMeta.content = 'noindex, nofollow';
    document.head.appendChild(robotsMeta);

    if (isBridgeMode) {
      document.title = 'Atendimento Oficial WhatsApp | Outfire Sistemas';
    } else {
      document.title = 'Contato Confirmado pelo WhatsApp | Outfire Sistemas';
      trackThankYouConversionView();
    }

    return () => {
      document.head.removeChild(robotsMeta);
    };
  }, [isBridgeMode]);

  const fallbackWhatsAppUrl = `${OFFICIAL_WHATSAPP_BASE_URL}?text=${encodeURIComponent(DEFAULT_DIRECT_MESSAGE)}`;
  const activeWhatsAppUrl = snapshot?.whatsappUrl || fallbackWhatsAppUrl;
  const activePhoneDisplay = snapshot?.phoneDisplay || OFFICIAL_WHATSAPP_PHONE_DISPLAY;

  const handleBridgeClick = () => {
    trackAndOpenDirectWhatsApp({
      whatsappUrl: fallbackWhatsAppUrl,
      origem: 'link_direto_google_meu_negocio',
      phoneDisplay: OFFICIAL_WHATSAPP_PHONE_DISPLAY,
      label: 'Link Direto WhatsApp Outfire',
    });
  };

  return (
    <div className="min-h-screen bg-[#08090b] text-slate-100 flex flex-col justify-between relative overflow-hidden selection:bg-amber-500/30 selection:text-amber-200">
      {/* Glows de fundo */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[420px] bg-[#d4af37]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[480px] h-[360px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Compliance Header */}
      <header className="relative z-10 border-b border-[#d4af37]/25 bg-[#0a0c10]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-3 group" title="Voltar para Outfire">
            <img
              src="/assets/logo-outfire-gold.png"
              alt="OUTFIRE - Sistemas contra Incêndio"
              className="h-9 sm:h-11 w-auto object-contain group-hover:scale-105 transition-transform"
            />
          </a>

          <a
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Voltar ao Site</span>
          </a>
        </div>
      </header>

      {/* Main Confirmation Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
        <div className="w-full max-w-2xl bg-gradient-to-b from-[#141720] via-[#0e1118] to-[#0a0c10] border border-[#d4af37]/35 rounded-3xl p-6 sm:p-10 shadow-[0_0_60px_rgba(212,175,55,0.12)] space-y-7">
          {/* Status Pill + Icon */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-[0_0_35px_rgba(16,185,129,0.3)]">
              {isBridgeMode ? (
                <MessageCircle className="w-10 h-10 text-emerald-400" />
              ) : (
                <CheckCircle2 className="w-10 h-10 text-emerald-400" />
              )}
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isBridgeMode
                  ? 'Canal Oficial de Atendimento • Engenharia Outfire'
                  : 'Solicitação de Contato Confirmada via WhatsApp'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-sans">
              {isBridgeMode ? (
                <>
                  Fale Agora com a{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#b89628]">
                    Engenharia Outfire
                  </span>
                </>
              ) : snapshot?.nome ? (
                <>
                  Obrigado pelo contato,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f3e5ab] via-[#d4af37] to-[#b89628]">
                    {snapshot.nome.split(' ')[0]}
                  </span>
                  !
                </>
              ) : (
                <>
                  Obrigado por entrar em contato pelo{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-500">
                    WhatsApp!
                  </span>
                </>
              )}
            </h1>

            <p className="text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">
              {isBridgeMode
                ? 'Clique no botão abaixo para abrir a conversa direta com nossa equipe técnica no WhatsApp e receber dimensionamento conforme NBR 14518.'
                : 'Seu atendimento foi direcionado para nossa equipe comercial e de engenharia. Se a janela do WhatsApp ainda não abriu no seu dispositivo, utilize o botão verde abaixo.'}
            </p>
          </div>

          {/* Summary Card quando houver dados da sessao no modo /obrigado */}
          {!isBridgeMode && snapshot && (
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 sm:p-5 space-y-2.5 text-xs">
              {snapshot.empresa && snapshot.empresa !== 'Não informada' && (
                <div className="flex items-center justify-between gap-4 text-gray-300 border-b border-white/5 pb-2">
                  <span className="flex items-center gap-1.5 text-gray-400">
                    <Building2 className="w-3.5 h-3.5 text-[#d4af37]" />
                    Empresa / Restaurante:
                  </span>
                  <strong className="text-white text-right">{snapshot.empresa}</strong>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 text-gray-300">
                <span className="flex items-center gap-1.5 text-gray-400">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  Canal WhatsApp:
                </span>
                <strong className="text-emerald-400 font-mono">{activePhoneDisplay}</strong>
              </div>

              {snapshot.detalhes && (
                <div className="flex items-start justify-between gap-4 text-gray-300 pt-1">
                  <span className="text-gray-400 shrink-0">Assunto:</span>
                  <strong className="text-gray-200 text-right">{snapshot.detalhes}</strong>
                </div>
              )}

              {snapshot.totalPedido && snapshot.totalPedido > 0 && (
                <div className="flex items-center justify-between gap-4 text-gray-300 pt-2 border-t border-white/10">
                  <span className="text-gray-400">Valor Estimado:</span>
                  <strong className="text-amber-400 font-mono font-bold">
                    R$ {snapshot.totalPedido.toLocaleString('pt-BR')},00
                  </strong>
                </div>
              )}
            </div>
          )}

          {/* Primary WhatsApp CTA Button */}
          <div className="space-y-3">
            {isBridgeMode ? (
              <button
                type="button"
                onClick={handleBridgeClick}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-sm sm:text-base shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
              >
                <MessageCircle className="w-5 h-5 fill-white/15" />
                <span>Confirmar e Abrir WhatsApp {OFFICIAL_WHATSAPP_PHONE_DISPLAY}</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            ) : (
              <a
                href={activeWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black text-sm sm:text-base shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all flex items-center justify-center gap-2.5 active:scale-[0.99]"
              >
                <MessageCircle className="w-5 h-5 fill-white/15" />
                <span>Abrir Conversa no WhatsApp {activePhoneDisplay}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <a
              href="/"
              className="w-full py-3.5 px-5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#d4af37]" />
              <span>Retornar para a Página Principal da Outfire</span>
            </a>
          </div>

          {/* Próximos Passos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-left">
            <div className="p-3.5 rounded-2xl bg-[#0a0c11] border border-white/5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#e5c05d]">
                <Clock className="w-4 h-4 text-[#d4af37]" />
                <span>Resposta Rápida</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Atendimento comercial e técnico ágil para cozinhas de restaurantes, shoppings e redes.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0a0c11] border border-white/5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>ABNT NBR 14518</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Sistemas fixos Classe K (saponificante) e CO₂ com bloqueio elétrico e corte automático de gás.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0a0c11] border border-white/5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
                <FileCheck2 className="w-4 h-4" />
                <span>ART & AVCB</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Envio de kits para todo o Brasil ou instalação noturna turnkey com laudo e ART CREA.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Note */}
      <footer className="relative z-10 border-t border-white/5 py-5 px-4 text-center text-[11px] text-gray-500">
        &copy; {new Date().getFullYear()} Outfire Sistemas contra Incêndio • Atendimento Nacional: {OFFICIAL_WHATSAPP_PHONE_DISPLAY}
      </footer>
    </div>
  );
};
