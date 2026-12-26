/**
 * Encorpei Suplementos - Camada de integração Supabase
 *
 * Projeto configurado: https://gypspwqzimanckmszncn.supabase.co
 *
 * Para ativar o envio remoto:
 * 1. Execute supabase/migrations/20261225221500_init_encorpei.sql no SQL Editor do projeto.
 * 2. Preencha publishableKey abaixo (formato sb_publishable_...) ou defina
 *    window.ENCORPEI_ENV = { SUPABASE_PUBLISHABLE_KEY: '...' } antes deste script.
 *    NUNCA coloque service_role ou sb_secret_* no frontend.
 */
(function (global) {
  'use strict';

  const SUPABASE_CONFIG = {
    url: 'https://gypspwqzimanckmszncn.supabase.co',
    publishableKey:
      (global.ENCORPEI_ENV && global.ENCORPEI_ENV.SUPABASE_PUBLISHABLE_KEY) || '',
  };

  function isConfigured() {
    return Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.publishableKey);
  }

  function buildHeaders() {
    const key = SUPABASE_CONFIG.publishableKey.trim();
    const headers = {
      'Content-Type': 'application/json',
      apikey: key,
      Prefer: 'return=minimal',
    };
    // Chaves legadas (JWT anon) também exigem Authorization Bearer; chaves sb_publishable_* são traduzidas pelo gateway.
    if (!key.startsWith('sb_')) {
      headers.Authorization = `Bearer ${key}`;
    }
    return headers;
  }

  function saveLocalRecord(storageKey, record) {
    try {
      const existing = JSON.parse(global.localStorage.getItem(storageKey) || '[]');
      existing.unshift({
        ...record,
        created_at: new Date().toISOString(),
        source: 'landing_page',
      });
      global.localStorage.setItem(storageKey, JSON.stringify(existing.slice(0, 50)));
    } catch (_err) {
      // Ignora erro de quota ou modo privado restrito
    }
  }

  async function postToSupabase(table, payload) {
    const endpoint = `${SUPABASE_CONFIG.url.replace(/\/$/, '')}/rest/v1/${table}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Falha ao enviar para Supabase (${response.status})`);
    }
    return { ok: true, mode: 'supabase' };
  }

  async function submitB2BLead(payload) {
    const record = {
      name: String(payload.name || '').trim(),
      company_cnpj: String(payload.companyCnpj || '').trim(),
      city: String(payload.city || '').trim(),
      whatsapp: String(payload.whatsapp || '').trim(),
      segment: String(payload.segment || 'loja_suplementos').trim(),
      source: 'landing_page',
    };

    if (isConfigured()) {
      return postToSupabase('b2b_leads', record);
    }

    saveLocalRecord('encorpei_b2b_leads', record);
    return { ok: true, mode: 'local' };
  }

  async function submitAppWaitlist(payload) {
    const record = {
      name: String(payload.name || '').trim(),
      email: String(payload.email || '').trim(),
      whatsapp: payload.whatsapp ? String(payload.whatsapp).trim() : null,
      source: 'landing_page',
    };

    if (isConfigured()) {
      return postToSupabase('app_waitlist', record);
    }

    saveLocalRecord('encorpei_app_waitlist', record);
    return { ok: true, mode: 'local' };
  }

  async function submitOrderDraft(cartPayload) {
    const record = {
      items_json: cartPayload.items,
      subtotal: cartPayload.subtotal,
      discount_total: cartPayload.discountTotal,
      free_shipping: Boolean(cartPayload.freeShipping),
      source: 'landing_page',
    };

    if (isConfigured()) {
      return postToSupabase('order_drafts', record);
    }

    saveLocalRecord('encorpei_order_drafts', record);
    return { ok: true, mode: 'local' };
  }

  global.EncorpeiService = {
    config: { url: SUPABASE_CONFIG.url },
    isConfigured,
    submitB2BLead,
    submitAppWaitlist,
    submitOrderDraft,
  };
})(window);
