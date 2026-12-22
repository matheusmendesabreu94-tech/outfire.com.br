export interface ConversionContext {
  nome?: string;
  empresa?: string;
  cidade?: string;
  origem: string;
  detalhes?: string;
  totalPedido?: number;
  whatsappUrl: string;
  phoneDisplay: string;
  label?: string;
  timestamp: string;
  /** Evita disparo duplicado de evento caso o usuario atualize a aba /obrigado */
  conversionTracked?: boolean;
}

const CONVERSION_STORAGE_KEY = 'outfire_last_conversion_v1';

/**
 * URL oficial padrão do WhatsApp Comercial Outfire (sem texto pré-definido).
 */
export const OFFICIAL_WHATSAPP_BASE_URL = 'https://wa.me/5511916999411';
export const OFFICIAL_WHATSAPP_PHONE_DISPLAY = '(11) 91699-9411';
export const THANK_YOU_PATH = '/obrigado';

/**
 * Se desejar disparar diretamente via código o Google Ads / GA4 sem editar o HTML,
 * preencha os IDs abaixo (ex: 'AW-1234567890' e 'AW-1234567890/AbCdEfGhIjK').
 * Enquanto vazios, apenas `window.dataLayer` (GTM) e as regras de URL (`/obrigado`) operam.
 */
export const GOOGLE_TAG_ID = '';
export const GOOGLE_ADS_CONVERSION_SEND_TO = '';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function normalizePathname(pathname: string): string {
  const cleaned = pathname.toLowerCase().replace(/\/+$/, '');
  return cleaned || '/';
}

export function isThankYouRoute(pathname: string, hash: string = ''): boolean {
  const path = normalizePathname(pathname);
  const h = hash.toLowerCase();
  return (
    path === '/obrigado' ||
    path === '/obrigado-whatsapp' ||
    path === '/contato-confirmado' ||
    h.startsWith('#obrigado') ||
    h.startsWith('#contato-confirmado')
  );
}

export function isWhatsAppBridgeRoute(pathname: string, hash: string = ''): boolean {
  const path = normalizePathname(pathname);
  const h = hash.toLowerCase();
  return (
    path === '/whatsapp' ||
    path === '/contato-whatsapp' ||
    h === '#whatsapp' ||
    h === '#contato-whatsapp'
  );
}

export function saveConversionSnapshot(ctx: ConversionContext): void {
  try {
    sessionStorage.setItem(CONVERSION_STORAGE_KEY, JSON.stringify(ctx));
  } catch {
    // Falha silenciosa caso o navegador restrinja sessionStorage
  }
}

export function getConversionSnapshot(): ConversionContext | null {
  try {
    const raw = sessionStorage.getItem(CONVERSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConversionContext;
  } catch {
    return null;
  }
}

/**
 * Emite eventos padronizados (sem dados pessoais/PII na URL ou no dataLayer)
 * para Google Tag Manager / Google Analytics 4 / Google Ads ao atingir /obrigado.
 */
export function trackThankYouConversionView(): void {
  if (typeof window === 'undefined') return;

  const snapshot = getConversionSnapshot();
  if (snapshot?.conversionTracked) {
    return;
  }

  if (snapshot) {
    saveConversionSnapshot({ ...snapshot, conversionTracked: true });
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'whatsapp_conversion',
    conversion_source: snapshot?.origem || 'acesso_direto_obrigado',
    page_path: THANK_YOU_PATH,
    currency: 'BRL',
    value: snapshot?.totalPedido && snapshot.totalPedido > 0 ? snapshot.totalPedido : 0,
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'whatsapp',
      event_label: snapshot?.origem || 'obrigado',
      currency: 'BRL',
      value: snapshot?.totalPedido && snapshot.totalPedido > 0 ? snapshot.totalPedido : 0,
    });

    if (GOOGLE_ADS_CONVERSION_SEND_TO) {
      window.gtag('event', 'conversion', {
        send_to: GOOGLE_ADS_CONVERSION_SEND_TO,
        currency: 'BRL',
        value: snapshot?.totalPedido && snapshot.totalPedido > 0 ? snapshot.totalPedido : 1.0,
      });
    }
  }
}

/**
 * Redireciona a aba atual para `/obrigado` realizando um carregamento real de pagina
 * para garantir o disparo de regras baseadas em URL no Google Ads / GA4 / GTM.
 */
export function navigateToThankYouPage(delayMs: number = 140): void {
  if (typeof window === 'undefined') return;
  window.setTimeout(() => {
    window.location.assign(THANK_YOU_PATH);
  }, delayMs);
}

export interface DirectWhatsAppInput {
  whatsappUrl: string;
  origem: string;
  phoneDisplay?: string;
  label?: string;
  detalhes?: string;
}

/**
 * Helper unificado para botoes/links diretos de WhatsApp no site:
 * 1. Salva resumo temporario sem PII na URL.
 * 2. Abre o WhatsApp de forma sincrona dentro do clique do usuario (evita popup blocker).
 * 3. Direciona a aba do site para `/obrigado` para registrar a conversao no Google Ads.
 */
export function trackAndOpenDirectWhatsApp(input: DirectWhatsAppInput): void {
  saveConversionSnapshot({
    origem: input.origem,
    whatsappUrl: input.whatsappUrl,
    phoneDisplay: input.phoneDisplay || OFFICIAL_WHATSAPP_PHONE_DISPLAY,
    label: input.label || 'Atendimento Comercial & Engenharia WhatsApp',
    detalhes: input.detalhes,
    timestamp: new Date().toISOString(),
    conversionTracked: false,
  });

  if (typeof window !== 'undefined') {
    window.open(input.whatsappUrl, '_blank', 'noopener,noreferrer');
    navigateToThankYouPage(140);
  }
}
