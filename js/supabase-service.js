/**
 * Encorpei Suplementos — Camada de integração Supabase
 *
 * Projeto configurado: https://gypspwqzimanckmszncn.supabase.co
 *
 * Para ativar a persistência remota:
 * 1. Execute as migrations em supabase/migrations/ no SQL Editor do projeto.
 * 2. Preencha publishableKey abaixo (formato sb_publishable_...) ou exponha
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
        created_at: record.created_at || new Date().toISOString(),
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

  async function submitOrder(orderPayload) {
    const dbRecord = {
      order_code: orderPayload.orderCode,
      customer_name: orderPayload.customerName,
      customer_email: orderPayload.customerEmail,
      customer_cpf: orderPayload.customerCpf,
      customer_whatsapp: orderPayload.customerWhatsapp,
      shipping_address: orderPayload.shippingAddress,
      shipping_method: orderPayload.shippingMethod,
      shipping_cost: Number(orderPayload.shippingCost || 0),
      payment_method: orderPayload.paymentMethod,
      installments: Number(orderPayload.installments || 1),
      coupon_code: orderPayload.couponCode || null,
      coupon_discount: Number(orderPayload.couponDiscount || 0),
      pix_discount: Number(orderPayload.pixDiscount || 0),
      items_json: orderPayload.items,
      subtotal: Number(orderPayload.subtotal || 0),
      total: Number(orderPayload.total || 0),
      status: 'pending_payment',
      source: 'landing_page',
    };

    // Sempre salva resumo local para consulta rápida em "Acompanhar pedido"
    saveLocalRecord('encorpei_orders_v1', {
      ...dbRecord,
      created_at: new Date().toISOString(),
    });

    if (isConfigured()) {
      const result = await postToSupabase('orders', dbRecord);
      return { ...result, orderCode: dbRecord.order_code };
    }

    return { ok: true, mode: 'local', orderCode: dbRecord.order_code };
  }

  function getLocalOrder(orderCode) {
    try {
      const code = String(orderCode || '').trim().toUpperCase();
      if (!code) return null;
      const list = JSON.parse(global.localStorage.getItem('encorpei_orders_v1') || '[]');
      return list.find((o) => String(o.order_code || '').toUpperCase() === code) || null;
    } catch (_err) {
      return null;
    }
  }

  global.EncorpeiService = {
    config: { url: SUPABASE_CONFIG.url },
    isConfigured,
    submitB2BLead,
    submitAppWaitlist,
    submitOrderDraft,
    submitOrder,
    getLocalOrder,
  };
})(window);
