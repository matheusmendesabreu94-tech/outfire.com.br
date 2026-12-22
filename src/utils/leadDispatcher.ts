import { LeadItem, CartItem } from '../types';
import { saveLead } from './leadStorage';
import { saveCrmLead } from './crmStorage';
import {
  OFFICIAL_WHATSAPP_PHONE_DISPLAY,
  saveConversionSnapshot,
  navigateToThankYouPage,
} from './tracking';

const OFFICIAL_WHATSAPP_NUMBER = '5511916999411';

export interface DispatchLeadInput {
  nome: string;
  telefone: string;
  email: string;
  empresa: string;
  cidade?: string;
  origem: string;
  detalhes?: string;
  totalPedido?: number;
  cartItems?: CartItem[];
  customMessage?: string;
  redirectToThankYou?: boolean;
}

/**
 * Monta o texto padronizado e profissional do pedido/lead para o WhatsApp.
 */
export function formatWhatsAppMessage(input: DispatchLeadInput): string {
  let msg = `📋 *CONTATO COMERCIAL — SITE OUTFIRE.COM.BR*\n\n`;
  msg += `👤 *Nome do Responsável:* ${input.nome.trim()}\n`;
  msg += `🏢 *Restaurante / Empresa:* ${input.empresa.trim()}\n`;
  msg += `📱 *WhatsApp:* ${input.telefone.trim()}\n`;
  msg += `✉️ *E-mail:* ${input.email.trim()}\n`;
  
  if (input.cidade && input.cidade.trim()) {
    msg += `📍 *Cidade / UF:* ${input.cidade.trim()}\n`;
  }

  // Se houver itens de carrinho
  if (input.cartItems && input.cartItems.length > 0) {
    msg += `\n🛒 *ITENS DO PEDIDO:*\n`;
    input.cartItems.forEach((item, idx) => {
      msg += `${idx + 1}. *${item.product.name}*\n`;
      msg += `   SKU: ${item.product.sku} | Qtd: ${item.quantity} un\n`;
      msg += `   Valor: R$ ${(item.product.priceBRL * item.quantity).toLocaleString('pt-BR')},00\n\n`;
    });
  }

  // Se houver valor total
  if (input.totalPedido && input.totalPedido > 0) {
    msg += `💰 *TOTAL ESTIMADO:* R$ ${input.totalPedido.toLocaleString('pt-BR')},00\n\n`;
  }

  // Se houver detalhes ou interesse específico
  if (input.detalhes && (!input.cartItems || input.cartItems.length === 0)) {
    msg += `🎯 *Interesse / Detalhes:* ${input.detalhes}\n\n`;
  }

  if (input.customMessage) {
    msg += `💬 *Mensagem do Cliente:* ${input.customMessage}\n\n`;
  }

  msg += `Olá, equipe técnica e comercial da Outfire! Registrei meus dados no site e gostaria de receber atendimento e a proposta formal com laudo ART. Aguardo retorno!`;

  return msg;
}

const TARGET_LEAD_EMAIL = 'contato@outfire.com.br';

/**
 * Envia notificação assíncrona em segundo plano por e-mail para contato@outfire.com.br.
 * Executa silenciosamente em segundo plano sem travar o cliente ou a abertura do WhatsApp.
 */
async function sendBackgroundNotification(lead: LeadItem, rawInput: DispatchLeadInput): Promise<void> {
  const payload = {
    nome: lead.nome,
    empresa: lead.empresa,
    telefone: lead.telefone,
    email: lead.email,
    cidade: lead.cidade || 'Não informada',
    origem: lead.origem,
    detalhes: lead.detalhes || '',
    totalPedido: lead.totalPedido || 0,
    customMessage: rawInput.customMessage || '',
    timestamp: lead.timestamp
  };

  // Canal Primário Seguro: Script de backend interno da Outfire (/api/send-lead.php)
  // keepalive garante entrega mesmo quando o navegador navega para /obrigado em seguida
  try {
    fetch('/api/send-lead.php', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {});
  } catch {}
}

/**
 * Função mestre:
 * 1. Salva no localStorage e CRM imediatamente.
 * 2. Dispara a notificação de segundo plano com keepalive.
 * 3. Grava contexto temporário de conversão (sem PII na URL).
 * 4. Abre o WhatsApp de forma síncrona com a mensagem pronta.
 * 5. Direciona a aba do site para /obrigado para contabilização no Google Ads.
 */
export async function dispatchAndOpenWhatsApp(input: DispatchLeadInput): Promise<{ lead: LeadItem; whatsappUrl: string }> {
  // 1. Salva o lead localmente
  const savedLead = saveLead({
    nome: input.nome.trim(),
    telefone: input.telefone.trim(),
    email: input.email.trim(),
    empresa: input.empresa.trim(),
    cidade: input.cidade ? input.cidade.trim() : 'Não informada',
    origem: input.origem,
    totalPedido: input.totalPedido,
    detalhes: input.detalhes || (input.cartItems ? input.cartItems.map(i => `${i.product.name} (${i.quantity}x)`).join(', ') : undefined)
  });

  // Salva no CRM interno com status 'novo' para o Painel Admin
  try {
    saveCrmLead({
      id: savedLead.id,
      timestamp: savedLead.timestamp,
      nome: savedLead.nome,
      telefone: savedLead.telefone,
      email: savedLead.email,
      empresa: savedLead.empresa,
      cidade: savedLead.cidade,
      origem: (input.origem as any) || 'whatsapp',
      detalhes: savedLead.detalhes,
      totalPedido: savedLead.totalPedido,
      status: 'novo',
      temperatura: 'quente'
    });
  } catch (e) {
    // Falha silenciosa de sincronização
  }

  // 2. Dispara notificação de fundo (não bloqueante com keepalive)
  sendBackgroundNotification(savedLead, input).catch(() => {});

  // 3. Monta a URL do WhatsApp
  const messageText = formatWhatsAppMessage(input);
  const whatsappUrl = `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;

  // 4. Salva resumo temporário para exibir na página /obrigado
  saveConversionSnapshot({
    nome: savedLead.nome,
    empresa: savedLead.empresa,
    cidade: savedLead.cidade,
    origem: savedLead.origem,
    detalhes: savedLead.detalhes,
    totalPedido: savedLead.totalPedido,
    whatsappUrl,
    phoneDisplay: OFFICIAL_WHATSAPP_PHONE_DISPLAY,
    label: 'WhatsApp Comercial Oficial Outfire',
    timestamp: savedLead.timestamp,
    conversionTracked: false,
  });

  // 5. Abre o WhatsApp no navegador / app e navega a aba para /obrigado
  if (typeof window !== 'undefined') {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (input.redirectToThankYou !== false) {
      navigateToThankYouPage(140);
    }
  }

  return { lead: savedLead, whatsappUrl };
}
