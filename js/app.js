/**
 * Encorpei Suplementos - Interatividade principal da Landing Page
 * Carrinho lateral, toggle Avulsa/Assinatura (15% OFF), FAQ, Modais e Scroll Reveal
 */
(function () {
  'use strict';

  const STORE_CONFIG = window.ENCORPEI_STORE_CONFIG || {
    whatsappNumber: '',
    pixKey: '',
    pixReceiverName: 'ENCORPEI Suplementos',
    pixDiscountRate: 0.05,
    maxInstallments: 6,
    shippingRates: {
      near: {
        pac: { label: 'Envio Padrão (PAC)', price: 19.9, days: '2 a 4 dias úteis' },
        sedex: { label: 'Expresso (Sedex)', price: 34.9, days: '1 a 2 dias úteis' },
      },
      far: {
        pac: { label: 'Envio Padrão (PAC)', price: 29.9, days: '5 a 9 dias úteis' },
        sedex: { label: 'Expresso (Sedex)', price: 49.9, days: '2 a 4 dias úteis' },
      },
    },
    coupons: {},
  };

  const {
    FREE_SHIPPING_THRESHOLD,
    PRODUCTS,
    PROTOCOL_BUNDLE,
    SECONDARY_PACKS,
    VISION_360_NODES,
    BATCH_REPORTS,
    LEGAL_DOCS,
    FAQ_ITEMS,
  } = window.ENCORPEI_DATA;

  const CART_STORAGE_KEY = 'encorpei_cart_v1';

  const currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  function formatBRL(value) {
    return currencyFormatter.format(value);
  }

  // Estado local da aplicação
  const state = {
    productModes: {}, // { [productId]: 'avulsa' | 'assinatura' }
    productFlavors: {}, // { [productId]: flavorName }
    appliedCoupon: null, // { code, percent, label }
    cep: '',
    shippingMethod: 'pac', // 'pac' | 'sedex'
    paymentMethod: 'pix', // 'pix' | 'credit_card'
    checkoutStep: 1,
    activeProductModalId: null,
    lastOrderSummaryText: '',
    cart: loadCart(),
    lastFocusedElement: null,
    activeOverlay: null,
  };

  PRODUCTS.forEach((p) => {
    state.productModes[p.id] = 'avulsa';
    state.productFlavors[p.id] = (p.flavors && p.flavors[0]) || 'Padrão';
  });

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (_err) {
      // Ignora erro em navegação privada restrita
    }
  }

  const RITUAL_STEPS = {
    'pre-treino': {
      timing: '30 min antes do treino',
      title: 'Energia limpa e foco contínuo',
      desc: '1 dose de Pré-Treino (250g) em 250ml de água gelada para ativar disposição, vasodilatação e concentração do primeiro ao último set.',
      productId: 'pre-treino',
    },
    'pos-treino': {
      timing: 'Logo após a sessão',
      title: 'Recuperação e força real',
      desc: '1 dose de Creatina Pura (300g) combinada ao Whey Protein para acelerar a reconstrução muscular e manter força constante todos os dias.',
      productId: 'creatina-pura',
    },
    superavit: {
      timing: 'Entre as principais refeições',
      title: 'Superávit calórico inteligente',
      desc: 'Hipercalórico Limpo (3kg) com carboidratos complexos para construir volume sólido sem excesso de açúcares simples.',
      productId: 'hipercalorico-limpo',
    },
  };

  // Cache de elementos do DOM
  const els = {
    header: document.getElementById('site-header'),
    heroSection: document.getElementById('hero'),
    heroSpotlight: document.getElementById('hero-spotlight'),
    ritualTabs: document.querySelectorAll('[data-ritual-tab]'),
    ritualPanel: document.getElementById('ritual-panel'),
    ritualTiming: document.getElementById('ritual-timing'),
    ritualTitle: document.getElementById('ritual-title'),
    ritualDesc: document.getElementById('ritual-desc'),
    ritualDose: document.getElementById('ritual-dose'),
    ritualAddBtn: document.getElementById('ritual-add-btn'),
    productsGrid: document.getElementById('products-grid'),
    secondaryPacksGrid: document.getElementById('secondary-packs-grid'),
    protocolAddBtn: document.getElementById('protocol-add-btn'),
    protocolContents: document.getElementById('protocol-contents'),
    wheelNodes: document.querySelectorAll('[data-wheel-node]'),
    wheelActiveArc: document.getElementById('wheel-active-arc'),
    wheelDetailBody: document.getElementById('wheel-detail-body'),
    wheelKicker: document.getElementById('wheel-kicker'),
    wheelTitle: document.getElementById('wheel-title'),
    wheelIsolated: document.getElementById('wheel-isolated'),
    wheelCommand: document.getElementById('wheel-command'),
    wheelSynergy: document.getElementById('wheel-synergy'),
    wheelCta: document.getElementById('wheel-cta'),
    cartPackNudge: document.getElementById('cart-pack-nudge'),
    cartNudgeBtn: document.getElementById('cart-nudge-btn'),
    faqList: document.getElementById('faq-list'),
    cartTrigger: document.getElementById('cart-trigger'),
    cartCount: document.getElementById('cart-count'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartClose: document.getElementById('cart-close'),
    cartItems: document.getElementById('cart-items'),
    cartFooter: document.getElementById('cart-footer'),
    cartEmpty: document.getElementById('cart-empty'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartSavingsRow: document.getElementById('cart-savings-row'),
    cartSavings: document.getElementById('cart-savings'),
    cartCouponForm: document.getElementById('cart-coupon-form'),
    cartCouponInput: document.getElementById('cart-coupon-input'),
    cartCouponFeedback: document.getElementById('cart-coupon-feedback'),
    cartCouponRow: document.getElementById('cart-coupon-row'),
    cartCouponLabel: document.getElementById('cart-coupon-label'),
    cartCouponAmount: document.getElementById('cart-coupon-amount'),
    cartCepForm: document.getElementById('cart-cep-form'),
    cartCepInput: document.getElementById('cart-cep-input'),
    cartCepFeedback: document.getElementById('cart-cep-feedback'),
    shippingText: document.getElementById('shipping-text'),
    shippingBarFill: document.getElementById('shipping-bar-fill'),
    checkoutBtn: document.getElementById('checkout-btn'),
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutLayout: document.getElementById('checkout-layout'),
    checkoutSteps: document.getElementById('checkout-steps'),
    checkoutSuccess: document.getElementById('checkout-success'),
    bundleFlavorWhey: document.getElementById('bundle-flavor-whey'),
    bundleFlavorPre: document.getElementById('bundle-flavor-pre'),
    bundleFlavorHiper: document.getElementById('bundle-flavor-hiper'),
    productModal: document.getElementById('product-modal'),
    batchModal: document.getElementById('batch-modal'),
    trackModal: document.getElementById('track-modal'),
    legalModal: document.getElementById('legal-modal'),
    b2bModal: document.getElementById('b2b-modal'),
    b2bOpenBtns: document.querySelectorAll('[data-open-b2b]'),
    b2bForm: document.getElementById('b2b-form'),
    b2bSuccess: document.getElementById('b2b-success'),
    b2bWhatsapp: document.getElementById('b2b-whatsapp'),
    appModal: document.getElementById('app-modal'),
    appOpenBtns: document.querySelectorAll('[data-open-app]'),
    appForm: document.getElementById('app-form'),
    appSuccess: document.getElementById('app-success'),
    appWhatsapp: document.getElementById('app-whatsapp'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileNav: document.getElementById('mobile-nav'),
    mobileNavClose: document.getElementById('mobile-nav-close'),
    toast: document.getElementById('toast'),
  };

  let toastTimer = null;
  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2800);
  }

  // ---------- Renderização: Vitrine dos 4 Pilares ----------
  function getProductPricing(product, mode) {
    const isSub = mode === 'assinatura';
    const current = isSub ? product.subscriptionPrice : product.price;
    const compare = isSub ? product.price : null;
    const savings = isSub ? product.price - product.subscriptionPrice : 0;
    return { isSub, current, compare, savings };
  }

  function renderProducts() {
    if (!els.productsGrid) return;

    els.productsGrid.innerHTML = PRODUCTS.map((product, index) => {
      const mode = state.productModes[product.id] || 'avulsa';
      const pricing = getProductPricing(product, mode);
      const flavors = product.flavors || ['Padrão'];
      const selectedFlavor = state.productFlavors[product.id] || flavors[0];
      const flavorHtml =
        flavors.length > 1
          ? `
            <div class="product-flavor-wrap">
              <label class="product-flavor-label" for="flavor-${product.id}">Sabor</label>
              <select class="product-flavor-select" id="flavor-${product.id}" data-flavor-select="${product.id}">
                ${flavors
                  .map(
                    (f) => `<option value="${f}" ${f === selectedFlavor ? 'selected' : ''}>${f}</option>`
                  )
                  .join('')}
              </select>
            </div>
          `
          : `<p class="product-flavor-wrap product-flavor-label">${flavors[0]}</p>`;

      return `
        <article class="product-card reveal" data-product-id="${product.id}" style="--reveal-delay: ${index * 70}ms">
          <div class="product-media">
            <img
              src="${product.image}"
              alt="${product.alt}"
              loading="lazy"
              width="520"
              height="520"
            />
          </div>

          <div class="product-body">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-meta">${product.meta}</p>
            <p class="product-desc">${product.description}</p>

            ${flavorHtml}

            <div class="purchase-toggle" role="radiogroup" aria-label="Modalidade de compra para ${product.shortName}">
              <button
                type="button"
                class="toggle-option ${!pricing.isSub ? 'is-active' : ''}"
                role="radio"
                aria-checked="${!pricing.isSub}"
                data-mode-btn
                data-product-id="${product.id}"
                data-mode="avulsa"
              >
                Avulsa
              </button>
              <button
                type="button"
                class="toggle-option ${pricing.isSub ? 'is-active' : ''}"
                role="radio"
                aria-checked="${pricing.isSub}"
                data-mode-btn
                data-product-id="${product.id}"
                data-mode="assinatura"
              >
                Assinar <span class="toggle-off">-15%</span>
              </button>
            </div>

            <div class="product-price-block">
              <div class="price-row">
                <span class="price-current tabular-nums" data-price-current>${formatBRL(pricing.current)}</span>
                <span class="price-compare tabular-nums ${pricing.compare ? '' : 'is-hidden'}" data-price-compare>${pricing.compare ? formatBRL(pricing.compare) : ''}</span>
              </div>
              <p class="price-note tabular-nums" data-price-note>
                ${
                  pricing.isSub
                    ? `Economize ${formatBRL(pricing.savings)} por mês • Cancele quando quiser`
                    : `Ou ${formatBRL(product.subscriptionPrice)} na assinatura mensal`
                }
              </p>
            </div>

            <button
              type="button"
              class="btn btn-gold btn-card"
              data-add-product="${product.id}"
            >
              Adicionar ao carrinho
            </button>

            <button
              type="button"
              class="product-specs-link"
              data-open-product="${product.id}"
            >
              Tabela nutricional e laudo
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function updateProductCard(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    const card = els.productsGrid?.querySelector(`[data-product-id="${productId}"]`);
    if (!product || !card) return;

    const mode = state.productModes[productId] || 'avulsa';
    const pricing = getProductPricing(product, mode);

    card.querySelectorAll('[data-mode-btn]').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    const currentEl = card.querySelector('[data-price-current]');
    const compareEl = card.querySelector('[data-price-compare]');
    const noteEl = card.querySelector('[data-price-note]');

    if (currentEl) currentEl.textContent = formatBRL(pricing.current);
    if (compareEl) {
      compareEl.textContent = pricing.compare ? formatBRL(pricing.compare) : '';
      compareEl.classList.toggle('is-hidden', !pricing.compare);
    }
    if (noteEl) {
      noteEl.textContent = pricing.isSub
        ? `Economize ${formatBRL(pricing.savings)} por mês • Cancele quando quiser`
        : `Ou ${formatBRL(product.subscriptionPrice)} na assinatura mensal`;
    }
  }

  // ---------- Renderização: Packs Secundários 360° ----------
  function renderSecondaryPacks() {
    if (!els.secondaryPacksGrid || !Array.isArray(SECONDARY_PACKS)) return;

    els.secondaryPacksGrid.innerHTML = SECONDARY_PACKS.map((pack, index) => {
      const savings = pack.compareAtPrice - pack.price;
      const itemsHtml = pack.items
        .map(
          (item) => `
          <li>
            <svg class="check-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M4.5 10.25L8.25 14L15.5 6.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>${item}</span>
          </li>
        `
        )
        .join('');

      return `
        <article class="pack-card reveal" data-pack-card="${pack.id}" style="--reveal-delay: ${index * 80}ms">
          <div class="pack-card-top">
            <img class="pack-thumb" src="${pack.image}" alt="${pack.alt}" loading="lazy" width="176" height="148" />
            <div>
              <h3 class="pack-title">${pack.name}</h3>
              <p class="pack-subtitle">${pack.subtitle}</p>
            </div>
          </div>

          <ul class="pack-items">${itemsHtml}</ul>

          <div class="pack-pricing">
            <p class="pack-compare tabular-nums">Separados: <s>${formatBRL(pack.compareAtPrice)}</s></p>
            <div class="pack-price-row">
              <span class="pack-price tabular-nums">${formatBRL(pack.price)}</span>
              <span class="pack-savings tabular-nums">Economize ${formatBRL(savings)} + Frete Grátis</span>
            </div>
          </div>

          <button type="button" class="btn btn-gold btn-card" data-add-pack="${pack.id}">
            Adicionar pack ao carrinho
          </button>
        </article>
      `;
    }).join('');
  }

  // ---------- Renderização: Lista do Protocolo ----------
  function renderProtocolContents() {
    if (!els.protocolContents) return;
    els.protocolContents.innerHTML = PROTOCOL_BUNDLE.contents
      .map(
        (item) => `
        <li>
          <svg class="check-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4.5 10.25L8.25 14L15.5 6.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>${item}</span>
        </li>
      `
      )
      .join('');
  }

  // ---------- Renderização: FAQ Accordion ----------
  function renderFaq() {
    if (!els.faqList) return;
    els.faqList.innerHTML = FAQ_ITEMS.map(
      (item, index) => `
      <div class="faq-item" data-faq-item>
        <button
          type="button"
          class="faq-trigger"
          aria-expanded="${index === 0 ? 'true' : 'false'}"
          aria-controls="${item.id}-panel"
          id="${item.id}-btn"
          data-faq-trigger
        >
          <span class="faq-question">${item.question}</span>
          <span class="faq-plus" aria-hidden="true"></span>
        </button>
        <div
          class="faq-panel ${index === 0 ? 'is-open' : ''}"
          id="${item.id}-panel"
          role="region"
          aria-labelledby="${item.id}-btn"
        >
          <div class="faq-panel-inner">
            <p class="faq-answer">${item.answer}</p>
          </div>
        </div>
      </div>
    `
    ).join('');
  }

  // ---------- Helpers de Validação, Máscaras, Frete e Cupom ----------
  function maskCPF(value) {
    const d = String(value || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  function isValidCPF(cpf) {
    const d = String(cpf || '').replace(/\D/g, '');
    if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i += 1) sum += parseInt(d[i], 10) * (10 - i);
    let rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    if (rev !== parseInt(d[9], 10)) return false;
    sum = 0;
    for (let i = 0; i < 10; i += 1) sum += parseInt(d[i], 10) * (11 - i);
    rev = 11 - (sum % 11);
    if (rev >= 10) rev = 0;
    return rev === parseInt(d[10], 10);
  }

  function maskCEP(value) {
    const d = String(value || '').replace(/\D/g, '').slice(0, 8);
    if (d.length <= 5) return d;
    return `${d.slice(0, 5)}-${d.slice(5)}`;
  }

  function getShippingQuotes(cepValue, freeShippingEligible) {
    const digits = String(cepValue || '').replace(/\D/g, '');
    const first = digits.length ? parseInt(digits[0], 10) : 0;
    const isNear = [0, 1, 2, 3, 8, 9].includes(first);
    const tier = isNear ? STORE_CONFIG.shippingRates.near : STORE_CONFIG.shippingRates.far;
    return {
      pac: {
        ...tier.pac,
        cost: freeShippingEligible ? 0 : tier.pac.price,
      },
      sedex: {
        ...tier.sedex,
        cost: tier.sedex.price,
      },
    };
  }

  function applyCouponCode(rawCode) {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) {
      state.appliedCoupon = null;
      return { ok: true, cleared: true };
    }
    const found = STORE_CONFIG.coupons && STORE_CONFIG.coupons[clean];
    if (!found) {
      return { ok: false, message: 'Cupom inválido. Tente CEO360, APPENCORPEI ou PRIMEIRACOMPRA.' };
    }
    state.appliedCoupon = found;
    return { ok: true, coupon: found };
  }

  // ---------- Carrinho Lateral ----------
  function addToCart(item) {
    const flavor = item.flavor || '';
    const key = `${item.id}::${item.mode}::${flavor}`;
    const existing = state.cart.find((line) => line.key === key);

    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        key,
        id: item.id,
        name: item.name,
        mode: item.mode,
        flavor,
        modeLabel: item.modeLabel,
        price: item.price,
        comparePrice: item.comparePrice || null,
        freeShipping: Boolean(item.freeShipping),
        image: item.image,
        alt: item.alt,
        quantity: 1,
      });
    }

    saveCart();
    renderCart();
    openCart();
    showToast(`${item.name} adicionado ao carrinho.`);
  }

  function updateCartQuantity(key, delta) {
    const idx = state.cart.findIndex((line) => line.key === key);
    if (idx === -1) return;

    state.cart[idx].quantity += delta;
    if (state.cart[idx].quantity <= 0) {
      state.cart.splice(idx, 1);
    }

    saveCart();
    renderCart();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter((line) => line.key !== key);
    saveCart();
    renderCart();
  }

  function computeCartSummary() {
    let count = 0;
    let subtotal = 0;
    let savings = 0;
    let hasBundleFreeShipping = false;

    state.cart.forEach((line) => {
      count += line.quantity;
      subtotal += line.price * line.quantity;
      if (line.comparePrice && line.comparePrice > line.price) {
        savings += (line.comparePrice - line.price) * line.quantity;
      }
      if (line.freeShipping) {
        hasBundleFreeShipping = true;
      }
    });

    const freeShipping = hasBundleFreeShipping || subtotal >= FREE_SHIPPING_THRESHOLD;
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progress = freeShipping ? 100 : Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
    const couponDiscount = state.appliedCoupon ? subtotal * state.appliedCoupon.percent : 0;
    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const quotes = getShippingQuotes(state.cep, freeShipping);
    const selectedShipping = quotes[state.shippingMethod] || quotes.pac;
    const shippingCost = state.cep.replace(/\D/g, '').length === 8 ? selectedShipping.cost : freeShipping ? 0 : null;
    const pixDiscount =
      state.paymentMethod === 'pix' ? afterCoupon * (STORE_CONFIG.pixDiscountRate || 0.05) : 0;
    const grandTotal = afterCoupon + (shippingCost || 0) - pixDiscount;

    return {
      count,
      subtotal,
      savings,
      couponDiscount,
      afterCoupon,
      freeShipping,
      remaining,
      progress,
      quotes,
      selectedShipping,
      shippingCost,
      pixDiscount,
      grandTotal,
    };
  }

  function renderCart() {
    const summary = computeCartSummary();

    if (els.cartCount) {
      els.cartCount.textContent = String(summary.count);
      els.cartCount.classList.toggle('has-items', summary.count > 0);
    }

    if (els.shippingText && els.shippingBarFill) {
      if (summary.count === 0) {
        els.shippingText.textContent = `Frete grátis em compras acima de ${formatBRL(FREE_SHIPPING_THRESHOLD)}`;
      } else if (summary.freeShipping) {
        els.shippingText.textContent = 'Frete grátis desbloqueado para todo o Brasil.';
      } else {
        els.shippingText.textContent = `Faltam ${formatBRL(summary.remaining)} para liberar frete grátis.`;
      }
      els.shippingBarFill.style.width = `${summary.progress}%`;
    }

    const isEmpty = state.cart.length === 0;
    if (els.cartEmpty) els.cartEmpty.classList.toggle('is-hidden', !isEmpty);
    if (els.cartItems) els.cartItems.classList.toggle('is-hidden', isEmpty);
    if (els.cartFooter) els.cartFooter.classList.toggle('is-hidden', isEmpty);
    if (els.checkoutFeedback) els.checkoutFeedback.classList.add('is-hidden');

    if (els.cartItems && !isEmpty) {
      els.cartItems.innerHTML = state.cart
        .map(
          (line) => `
          <li class="cart-item">
            <img class="cart-item-img" src="${line.image}" alt="${line.alt}" width="72" height="72" />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h4 class="cart-item-title">${line.name}</h4>
                <button
                  type="button"
                  class="cart-remove-btn"
                  aria-label="Remover ${line.name}"
                  data-cart-remove="${line.key}"
                >
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
              <p class="cart-item-mode">${line.modeLabel}</p>
              <div class="cart-item-bottom">
                <div class="qty-control" aria-label="Quantidade de ${line.name}">
                  <button type="button" class="qty-btn" data-cart-dec="${line.key}" aria-label="Diminuir quantidade">−</button>
                  <span class="qty-val tabular-nums">${line.quantity}</span>
                  <button type="button" class="qty-btn" data-cart-inc="${line.key}" aria-label="Aumentar quantidade">+</button>
                </div>
                <span class="cart-item-price tabular-nums">${formatBRL(line.price * line.quantity)}</span>
              </div>
            </div>
          </li>
        `
        )
        .join('');
    }

    if (els.cartSubtotal) els.cartSubtotal.textContent = formatBRL(summary.afterCoupon);
    if (els.cartSavingsRow && els.cartSavings) {
      const showSavings = summary.savings > 0.01;
      els.cartSavingsRow.classList.toggle('is-hidden', !showSavings);
      els.cartSavings.textContent = `- ${formatBRL(summary.savings)}`;
    }
    if (els.cartCouponRow && els.cartCouponAmount && els.cartCouponLabel) {
      const hasCoupon = Boolean(state.appliedCoupon && summary.couponDiscount > 0.01);
      els.cartCouponRow.classList.toggle('is-hidden', !hasCoupon);
      if (hasCoupon) {
        els.cartCouponLabel.textContent = `Cupom ${state.appliedCoupon.code} (-${Math.round(state.appliedCoupon.percent * 100)}%)`;
        els.cartCouponAmount.textContent = `- ${formatBRL(summary.couponDiscount)}`;
      }
    }

    if (els.cartPackNudge) {
      const hasAnyPack = state.cart.some(
        (line) => line.id === 'protocolo-30-dias' || line.mode === 'pack'
      );
      els.cartPackNudge.classList.toggle('is-hidden', isEmpty || hasAnyPack);
    }
  }

  // ---------- Controle de Overlays (Drawer, Modais, Menu Mobile) ----------
  function openOverlay(overlayEl, focusTarget) {
    if (!overlayEl) return;
    closeActiveOverlay(false);
    state.lastFocusedElement = document.activeElement;
    state.activeOverlay = overlayEl;
    overlayEl.classList.add('is-open');
    overlayEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    if (focusTarget) {
      window.setTimeout(() => focusTarget.focus(), 60);
    }
  }

  function closeActiveOverlay(restoreFocus = true) {
    if (!state.activeOverlay) return;
    const el = state.activeOverlay;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (el === els.cartDrawer && els.cartBackdrop) {
      els.cartBackdrop.classList.remove('is-open');
    }
    state.activeOverlay = null;
    document.body.classList.remove('no-scroll');

    if (restoreFocus && state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function openCart() {
    if (els.cartBackdrop) els.cartBackdrop.classList.add('is-open');
    openOverlay(els.cartDrawer, els.cartClose);
  }

  function openB2BModal() {
    if (els.b2bForm) els.b2bForm.classList.remove('is-hidden');
    if (els.b2bSuccess) els.b2bSuccess.classList.add('is-hidden');
    openOverlay(els.b2bModal, document.getElementById('b2b-name'));
  }

  function openAppModal() {
    if (els.appForm) els.appForm.classList.remove('is-hidden');
    if (els.appSuccess) els.appSuccess.classList.add('is-hidden');
    openOverlay(els.appModal, document.getElementById('app-name'));
  }

  function openMobileMenu() {
    openOverlay(els.mobileNav, els.mobileNavClose);
  }

  // ---------- Máscara simples de WhatsApp Brasil ----------
  function maskBrazilPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  // ---------- Eventos ----------
  function bindEvents() {
    // Scroll da Navbar
    const onScroll = () => {
      if (!els.header) return;
      els.header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Delegação na vitrine de produtos (toggle + adicionar)
    els.productsGrid?.addEventListener('click', (event) => {
      const modeBtn = event.target.closest('[data-mode-btn]');
      if (modeBtn) {
        const { productId, mode } = modeBtn.dataset;
        state.productModes[productId] = mode;
        updateProductCard(productId);
        return;
      }

      const addBtn = event.target.closest('[data-add-product]');
      if (addBtn) {
        const productId = addBtn.dataset.addProduct;
        const product = PRODUCTS.find((p) => p.id === productId);
        if (!product) return;
        const mode = state.productModes[productId] || 'avulsa';
        const flavor = state.productFlavors[productId] || (product.flavors && product.flavors[0]) || '';
        const isSub = mode === 'assinatura';
        const baseLabel = isSub ? 'Assinatura mensal (15% OFF)' : 'Compra avulsa';
        addToCart({
          id: product.id,
          name: product.name,
          mode,
          flavor,
          modeLabel: flavor ? `${flavor} • ${baseLabel}` : baseLabel,
          price: isSub ? product.subscriptionPrice : product.price,
          comparePrice: isSub ? product.price : null,
          freeShipping: false,
          image: product.image,
          alt: product.alt,
        });
        return;
      }

      const specsBtn = event.target.closest('[data-open-product]');
      if (specsBtn) {
        openProductModal(specsBtn.dataset.openProduct);
      }
    });

    // Troca de sabor nos cards de produto
    els.productsGrid?.addEventListener('change', (event) => {
      const select = event.target.closest('[data-flavor-select]');
      if (!select) return;
      state.productFlavors[select.dataset.flavorSelect] = select.value;
    });

    // Ritual do Protocolo: troca entre momentos do dia
    els.ritualTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.ritualTab;
        const step = RITUAL_STEPS[key];
        const product = step && PRODUCTS.find((p) => p.id === step.productId);
        if (!step || !product) return;

        els.ritualTabs.forEach((other) => {
          const active = other === tab;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });

        els.ritualPanel?.classList.add('is-swapping');
        window.setTimeout(() => {
          if (els.ritualTiming) els.ritualTiming.textContent = step.timing;
          if (els.ritualTitle) els.ritualTitle.textContent = step.title;
          if (els.ritualDesc) els.ritualDesc.textContent = step.desc;
          if (els.ritualDose) {
            els.ritualDose.textContent = `Pilar principal: ${product.name} • ${formatBRL(product.price)}`;
          }
          if (els.ritualAddBtn) {
            els.ritualAddBtn.dataset.productId = product.id;
          }
          els.ritualPanel?.classList.remove('is-swapping');
        }, 120);
      });
    });

    // Botão do Ritual: adiciona o pilar ativo direto ao carrinho
    els.ritualAddBtn?.addEventListener('click', () => {
      const productId = els.ritualAddBtn.dataset.productId || 'pre-treino';
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      addToCart({
        id: product.id,
        name: product.name,
        mode: 'avulsa',
        modeLabel: 'Compra avulsa',
        price: product.price,
        comparePrice: null,
        freeShipping: false,
        image: product.image,
        alt: product.alt,
      });
    });

    // Adicionar Packs Secundários 360°
    els.secondaryPacksGrid?.addEventListener('click', (event) => {
      const packBtn = event.target.closest('[data-add-pack]');
      if (!packBtn) return;
      const packId = packBtn.dataset.addPack;
      const pack = SECONDARY_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      addToCart({
        id: pack.id,
        name: pack.name,
        mode: 'pack',
        flavor: pack.defaultFlavorLabel || '',
        modeLabel: pack.defaultFlavorLabel
          ? `${pack.defaultFlavorLabel} • Frete grátis`
          : 'Pack 360° • Frete grátis',
        price: pack.price,
        comparePrice: pack.compareAtPrice,
        freeShipping: true,
        image: pack.image,
        alt: pack.alt,
      });
    });

    // Botão de sugestão de Pack dentro do Carrinho
    els.cartNudgeBtn?.addEventListener('click', () => {
      closeActiveOverlay(false);
      document.getElementById('protocolo')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Adicionar Protocolo 30 Dias com sabores escolhidos
    els.protocolAddBtn?.addEventListener('click', () => {
      const w = els.bundleFlavorWhey?.value || 'Chocolate Belga';
      const p = els.bundleFlavorPre?.value || 'Frutas Vermelhas';
      const h = els.bundleFlavorHiper?.value || 'Chocolate Belga';
      const flavorSummary = `Whey ${w} • Pré ${p} • Hiper ${h}`;
      addToCart({
        id: PROTOCOL_BUNDLE.id,
        name: PROTOCOL_BUNDLE.name,
        mode: 'protocolo',
        flavor: flavorSummary,
        modeLabel: `${flavorSummary} • Frete grátis`,
        price: PROTOCOL_BUNDLE.price,
        comparePrice: PROTOCOL_BUNDLE.compareAtPrice,
        freeShipping: true,
        image: PROTOCOL_BUNDLE.image,
        alt: PROTOCOL_BUNDLE.alt,
      });
    });

    // FAQ Accordion
    els.faqList?.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-faq-trigger]');
      if (!trigger) return;
      const item = trigger.closest('[data-faq-item]');
      const panel = item?.querySelector('.faq-panel');
      if (!item || !panel) return;

      const isCurrentlyOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Fecha os demais itens para leitura editorial limpa
      els.faqList.querySelectorAll('[data-faq-item]').forEach((other) => {
        const otherBtn = other.querySelector('[data-faq-trigger]');
        const otherPanel = other.querySelector('.faq-panel');
        if (otherBtn && otherPanel) {
          otherBtn.setAttribute('aria-expanded', 'false');
          otherPanel.classList.remove('is-open');
        }
      });

      if (!isCurrentlyOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.classList.add('is-open');
      }
    });

    // Carrinho: abrir/fechar/controles
    els.cartTrigger?.addEventListener('click', openCart);
    els.cartClose?.addEventListener('click', () => closeActiveOverlay());
    els.cartBackdrop?.addEventListener('click', () => closeActiveOverlay());

    els.cartItems?.addEventListener('click', (event) => {
      const incBtn = event.target.closest('[data-cart-inc]');
      if (incBtn) {
        updateCartQuantity(incBtn.dataset.cartInc, 1);
        return;
      }
      const decBtn = event.target.closest('[data-cart-dec]');
      if (decBtn) {
        updateCartQuantity(decBtn.dataset.cartDec, -1);
        return;
      }
      const removeBtn = event.target.closest('[data-cart-remove]');
      if (removeBtn) {
        removeFromCart(removeBtn.dataset.cartRemove);
      }
    });

    // Cupom dentro do Carrinho
    els.cartCouponForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const res = applyCouponCode(els.cartCouponInput?.value || '');
      if (els.cartCouponFeedback) {
        els.cartCouponFeedback.classList.remove('is-hidden', 'is-error');
        if (!res.ok) {
          els.cartCouponFeedback.textContent = res.message;
          els.cartCouponFeedback.classList.add('is-error');
        } else if (res.cleared) {
          els.cartCouponFeedback.textContent = 'Cupom removido.';
        } else {
          els.cartCouponFeedback.textContent = `Cupom ${res.coupon.code} (${res.coupon.label}) aplicado!`;
          const coCoupon = document.getElementById('co-coupon');
          if (coCoupon) coCoupon.value = res.coupon.code;
        }
      }
      renderCart();
      renderCheckoutSummary();
    });

    // Cálculo de Frete por CEP dentro do Carrinho
    els.cartCepInput?.addEventListener('input', (event) => {
      event.target.value = maskCEP(event.target.value);
    });

    els.cartCepForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = els.cartCepInput?.value || '';
      const digits = raw.replace(/\D/g, '');
      if (digits.length !== 8) {
        if (els.cartCepFeedback) {
          els.cartCepFeedback.textContent = 'Informe um CEP válido com 8 dígitos.';
          els.cartCepFeedback.classList.remove('is-hidden');
          els.cartCepFeedback.classList.add('is-error');
        }
        return;
      }
      state.cep = maskCEP(digits);
      const coCep = document.getElementById('co-cep');
      if (coCep) coCep.value = state.cep;
      const summary = computeCartSummary();
      const pacLabel = summary.quotes.pac.cost === 0 ? 'Grátis' : formatBRL(summary.quotes.pac.cost);
      if (els.cartCepFeedback) {
        els.cartCepFeedback.classList.remove('is-hidden', 'is-error');
        els.cartCepFeedback.textContent = `PAC: ${pacLabel} (${summary.quotes.pac.days}) • Sedex: ${formatBRL(summary.quotes.sedex.cost)} (${summary.quotes.sedex.days})`;
      }
      renderCheckoutSummary();
    });

    // Botão Ir para o Checkout Seguro (abre modal 3 etapas)
    els.checkoutBtn?.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      openCheckoutModal();
    });

    // Modais de produto, laudo, rastreio e políticas legais
    document.querySelectorAll('[data-open-batch]').forEach((btn) => {
      btn.addEventListener('click', () => openBatchModal());
    });
    document.querySelectorAll('[data-open-track]').forEach((btn) => {
      btn.addEventListener('click', () => openTrackModal());
    });
    document.querySelectorAll('[data-open-legal]').forEach((btn) => {
      btn.addEventListener('click', () => openLegalModal(btn.dataset.openLegal));
    });

    [els.checkoutModal, els.productModal, els.batchModal, els.trackModal, els.legalModal].forEach(
      (modal) => {
        modal?.querySelectorAll('[data-close-modal]').forEach((btn) => {
          btn.addEventListener('click', () => closeActiveOverlay());
        });
        modal?.addEventListener('click', (event) => {
          if (event.target === modal) closeActiveOverlay();
        });
      }
    );

    bindCheckoutEvents();
    bindUtilityModalsEvents();

    // Modal B2B
    els.b2bOpenBtns.forEach((btn) => btn.addEventListener('click', openB2BModal));
    els.b2bModal?.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeActiveOverlay());
    });
    els.b2bModal?.addEventListener('click', (event) => {
      if (event.target === els.b2bModal) closeActiveOverlay();
    });

    els.b2bWhatsapp?.addEventListener('input', (event) => {
      event.target.value = maskBrazilPhone(event.target.value);
    });

    els.b2bForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(els.b2bForm);
      const submitBtn = els.b2bForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando solicitação...';
      }

      try {
        await window.EncorpeiService.submitB2BLead({
          name: formData.get('name'),
          companyCnpj: formData.get('companyCnpj'),
          city: formData.get('city'),
          whatsapp: formData.get('whatsapp'),
          segment: formData.get('segment'),
        });
        els.b2bForm.reset();
        els.b2bForm.classList.add('is-hidden');
        els.b2bSuccess?.classList.remove('is-hidden');
      } catch (_err) {
        showToast('Erro ao enviar solicitação. Verifique os dados e tente novamente.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Enviar solicitação';
        }
      }
    });

    // Modal App Encorpei
    els.appOpenBtns.forEach((btn) => btn.addEventListener('click', openAppModal));
    els.appModal?.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeActiveOverlay());
    });
    els.appModal?.addEventListener('click', (event) => {
      if (event.target === els.appModal) closeActiveOverlay();
    });

    els.appWhatsapp?.addEventListener('input', (event) => {
      event.target.value = maskBrazilPhone(event.target.value);
    });

    els.appForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(els.appForm);
      const submitBtn = els.appForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Salvando contato...';
      }

      try {
        await window.EncorpeiService.submitAppWaitlist({
          name: formData.get('name'),
          email: formData.get('email'),
          whatsapp: formData.get('whatsapp'),
        });
        els.appForm.reset();
        els.appForm.classList.add('is-hidden');
        els.appSuccess?.classList.remove('is-hidden');
      } catch (_err) {
        showToast('Erro ao salvar seu contato. Tente novamente.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Quero receber o acesso';
        }
      }
    });

    // Menu mobile
    els.mobileMenuBtn?.addEventListener('click', openMobileMenu);
    els.mobileNavClose?.addEventListener('click', () => closeActiveOverlay());
    els.mobileNav?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeActiveOverlay(false));
    });

    // Fechar com ESC
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.activeOverlay) {
        closeActiveOverlay();
      }
    });
  }

  // ---------- Scroll Reveal suave com fail-safe ----------
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });
  }

  // ---------- Parallax suave e luz interativa no Hero ----------
  function initLivingMotion() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Spotlight sutil que acompanha o ponteiro no Hero (desktop)
    if (
      els.heroSection &&
      els.heroSpotlight &&
      window.matchMedia('(pointer: fine)').matches
    ) {
      els.heroSection.addEventListener(
        'pointermove',
        (event) => {
          const rect = els.heroSection.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          els.heroSpotlight.style.setProperty('--mx', `${x.toFixed(1)}%`);
          els.heroSpotlight.style.setProperty('--my', `${y.toFixed(1)}%`);
          els.heroSpotlight.classList.add('is-active');
        },
        { passive: true }
      );
      els.heroSection.addEventListener('pointerleave', () => {
        els.heroSpotlight.classList.remove('is-active');
      });
    }

    // Parallax leve em imagens com [data-parallax]
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    if (!parallaxEls.length) return;

    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const container = el.parentElement;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const speed = parseFloat(el.dataset.parallax || '0.08');
        const offset = (rect.top + rect.height / 2 - vh / 2) * speed * -1;
        const clamped = Math.max(-42, Math.min(42, offset));
        el.style.setProperty('--parallax-y', `${clamped.toFixed(1)}px`);
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateParallax);
        }
      },
      { passive: true }
    );
    updateParallax();
  }

  // ---------- Hero Slideshow Vivo (3 cenas com barra de progresso) ----------
  function initHeroSlideshow() {
    const slides = Array.from(document.querySelectorAll('.hero-slide'));
    const buttons = Array.from(document.querySelectorAll('.scene-btn'));
    if (slides.length < 2 || !buttons.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const INTERVAL_MS = 7000;
    let current = 0;
    let timer = null;

    function goToSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === current);
      });
      buttons.forEach((btn, i) => {
        btn.classList.remove('is-active');
        if (i === current) {
          // Força reinício suave da animação CSS da barra
          void btn.offsetWidth;
          btn.classList.add('is-active');
        }
      });
    }

    function startTimer() {
      if (prefersReduced) return;
      window.clearInterval(timer);
      timer = window.setInterval(() => {
        if (!document.hidden) goToSlide(current + 1);
      }, INTERVAL_MS);
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.dataset.sceneTarget || '0', 10);
        goToSlide(target);
        startTimer();
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        window.clearInterval(timer);
      } else {
        startTimer();
      }
    });

    startTimer();
  }

  // ---------- Partículas douradas sutis no Hero (Canvas leve) ----------
  function initHeroParticles() {
    const canvas = document.getElementById('hero-particles');
    const hero = document.getElementById('hero');
    if (!canvas || !hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const COUNT = 34;
    let width = 0;
    let height = 0;
    let rafId = null;
    let isVisible = true;
    const particles = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(randomY = false) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + Math.random() * 40,
        r: 0.9 + Math.random() * 2.0,
        vy: 0.22 + Math.random() * 0.55,
        swayAmp: 0.18 + Math.random() * 0.4,
        swaySpeed: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.34,
      };
    }

    resize();
    for (let i = 0; i < COUNT; i += 1) {
      particles.push(spawn(true));
    }

    let t = 0;
    function frame() {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      t += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y -= p.vy;
        p.x += Math.sin(t * p.swaySpeed + p.phase) * p.swayAmp;

        if (p.y < -12) {
          particles[i] = spawn(false);
          continue;
        }

        const edgeFade = Math.min(1, p.y / 140, (height - p.y) / 110);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6);
        grad.addColorStop(0, `rgba(245, 226, 168, ${(p.alpha * edgeFade).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(201, 162, 75, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function startLoop() {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(frame);
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      });
      obs.observe(hero);
    }

    startLoop();
  }

  // ---------- 3D Micro-Tilt e Spotlight nos Cards de Produto ----------
  function initCardTilt() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const cards = document.querySelectorAll('.product-card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 5.2;
        const ry = (px - 0.5) * 5.2;
        card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
        card.style.setProperty('--card-mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--card-my', `${(py * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  // ---------- Contador animado do anel do App Encorpei ----------
  function initAppRingCounter() {
    const ring = document.getElementById('app-progress-ring');
    const valEl = document.getElementById('app-progress-value');
    if (!ring || !valEl) return;

    const TARGET_PCT = 73;
    const TARGET_DEG = (TARGET_PCT / 100) * 360;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      ring.style.setProperty('--ring-deg', `${TARGET_DEG}deg`);
      valEl.textContent = `${TARGET_PCT}%`;
      return;
    }

    let animated = false;
    const obs = new IntersectionObserver(
      (entries) => {
        if (animated || !entries[0]?.isIntersecting) return;
        animated = true;
        obs.disconnect();
        const start = performance.now();
        const duration = 950;

        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const pct = Math.round(eased * TARGET_PCT);
          ring.style.setProperty('--ring-deg', `${(eased * TARGET_DEG).toFixed(1)}deg`);
          valEl.textContent = `${pct}%`;
          if (t < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    obs.observe(ring);
  }

  // ---------- Modal de Produto & Tabela Nutricional ----------
  function openProductModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !els.productModal) return;
    state.activeProductModalId = product.id;

    document.getElementById('pm-title').textContent = product.name;
    document.getElementById('pm-meta').textContent = product.meta;
    const img = document.getElementById('pm-img');
    img.src = product.image;
    img.alt = product.alt;
    document.getElementById('pm-desc').textContent = product.description;
    document.getElementById('pm-serving').textContent = product.servingSize || '-';
    document.getElementById('pm-ingredients').textContent = product.ingredients || '-';
    document.getElementById('pm-how').textContent = product.howToUse || '-';

    const batchLink = document.getElementById('pm-batch-link');
    batchLink.textContent = `${product.batchCode} (ver laudo)`;
    batchLink.dataset.batchCode = product.batchCode;

    const tbody = document.getElementById('pm-nutrition-body');
    tbody.innerHTML = (product.nutritionTable || [])
      .map(
        ([label, amount, vd]) => `
        <tr>
          <td>${label}</td>
          <td>${amount}</td>
          <td>${vd}</td>
        </tr>
      `
      )
      .join('');

    const flavorField = document.getElementById('pm-flavor-field');
    const flavorSelect = document.getElementById('pm-flavor-select');
    const flavors = product.flavors || ['Padrão'];
    if (flavors.length > 1) {
      flavorField.classList.remove('is-hidden');
      const current = state.productFlavors[product.id] || flavors[0];
      flavorSelect.innerHTML = flavors
        .map((f) => `<option value="${f}" ${f === current ? 'selected' : ''}>${f}</option>`)
        .join('');
    } else {
      flavorField.classList.add('is-hidden');
    }

    openOverlay(els.productModal, els.productModal.querySelector('[data-close-modal]'));
  }

  // ---------- Consulta de Laudos, Rastreio e Políticas ----------
  function renderBatchResult(code) {
    const out = document.getElementById('batch-result');
    if (!out) return;
    const clean = String(code || '').trim().toUpperCase();
    const report = BATCH_REPORTS && BATCH_REPORTS[clean];
    document.querySelectorAll('.batch-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.batchCode === clean);
    });
    if (!report) {
      out.innerHTML = `Lote <strong>${clean || '-'}</strong> não localizado na base pública ativa. Envie o número impresso na embalagem para <strong>sac@encorpei.com.br</strong>.`;
      return;
    }
    out.innerHTML = `
      <p><strong>${report.productName}</strong> • Lote <strong>${report.batchCode}</strong></p>
      <p><strong>Pureza / Doseamento:</strong> ${report.purity}</p>
      <p><strong>Microbiológico:</strong> ${report.microbiology}</p>
      <p><strong>Metais pesados:</strong> ${report.heavyMetals}</p>
      <p><strong>Análise:</strong> ${report.analyzedAt} • ${report.labName}</p>
    `;
  }

  function openBatchModal(initialCode) {
    const code = initialCode || 'ENC-2601-CR';
    const input = document.getElementById('batch-code-input');
    if (input) input.value = code;
    renderBatchResult(code);
    openOverlay(els.batchModal, input);
  }

  function openTrackModal() {
    const result = document.getElementById('track-result');
    if (result) {
      result.innerHTML =
        'Digite o código recebido na confirmação (ex: <strong>ENC-123456</strong>). Pedidos enviados pela loja também recebem rastreamento por e-mail e WhatsApp.';
    }
    openOverlay(els.trackModal, document.getElementById('track-code-input'));
  }

  function openLegalModal(docKey) {
    const doc = LEGAL_DOCS && LEGAL_DOCS[docKey];
    if (!doc || !els.legalModal) return;
    document.getElementById('legal-modal-title').textContent = doc.title;
    document.getElementById('legal-body').innerHTML = doc.sections
      .map(
        (s) => `
        <section>
          <h3>${s.heading}</h3>
          <p>${s.body}</p>
        </section>
      `
      )
      .join('');
    openOverlay(els.legalModal, els.legalModal.querySelector('[data-close-modal]'));
  }

  function bindUtilityModalsEvents() {
    document.getElementById('pm-batch-link')?.addEventListener('click', (event) => {
      openBatchModal(event.currentTarget.dataset.batchCode);
    });

    document.getElementById('pm-add-btn')?.addEventListener('click', () => {
      const product = PRODUCTS.find((p) => p.id === state.activeProductModalId);
      if (!product) return;
      const select = document.getElementById('pm-flavor-select');
      const flavor =
        product.flavors && product.flavors.length > 1
          ? select.value
          : (product.flavors && product.flavors[0]) || '';
      state.productFlavors[product.id] = flavor;
      const mode = state.productModes[product.id] || 'avulsa';
      const isSub = mode === 'assinatura';
      const baseLabel = isSub ? 'Assinatura mensal (15% OFF)' : 'Compra avulsa';
      addToCart({
        id: product.id,
        name: product.name,
        mode,
        flavor,
        modeLabel: flavor ? `${flavor} • ${baseLabel}` : baseLabel,
        price: isSub ? product.subscriptionPrice : product.price,
        comparePrice: isSub ? product.price : null,
        freeShipping: false,
        image: product.image,
        alt: product.alt,
      });
    });

    document.getElementById('batch-search-form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      renderBatchResult(document.getElementById('batch-code-input')?.value || '');
    });

    document.getElementById('batch-quick-list')?.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-batch-code]');
      if (!chip) return;
      const input = document.getElementById('batch-code-input');
      if (input) input.value = chip.dataset.batchCode;
      renderBatchResult(chip.dataset.batchCode);
    });

    document.getElementById('track-form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const code = document.getElementById('track-code-input')?.value || '';
      const out = document.getElementById('track-result');
      const order = window.EncorpeiService.getLocalOrder(code);
      if (!out) return;
      if (!order) {
        out.innerHTML = `Não encontramos o pedido <strong>${code.toUpperCase()}</strong> neste navegador. Se você comprou em outro dispositivo, verifique o e-mail de confirmação ou fale com <strong>sac@encorpei.com.br</strong>.`;
        return;
      }
      const statusMap = {
        pending_payment: 'Aguardando confirmação de pagamento',
        paid: 'Pagamento aprovado',
        preparing: 'Em separação',
        shipped: 'Enviado',
        delivered: 'Entregue',
      };
      out.innerHTML = `
        <p><strong>Pedido:</strong> ${order.order_code}</p>
        <p><strong>Status:</strong> ${statusMap[order.status] || order.status}</p>
        <p><strong>Cliente:</strong> ${order.customer_name}</p>
        <p><strong>Total:</strong> ${formatBRL(order.total)} • ${order.payment_method === 'pix' ? 'PIX (5% OFF)' : `Cartão (${order.installments}x)`}</p>
        <p><strong>Envio:</strong> ${order.shipping_method} (${order.shipping_address?.city || ''}/${order.shipping_address?.state || ''})</p>
      `;
    });
  }

  // ---------- Checkout 3 Etapas ----------
  function setCheckoutStep(step) {
    state.checkoutStep = step;
    els.checkoutModal?.querySelectorAll('[data-checkout-pane]').forEach((pane) => {
      pane.classList.toggle('is-hidden', Number(pane.dataset.checkoutPane) !== step);
    });
    els.checkoutSteps?.querySelectorAll('[data-step-indicator]').forEach((el) => {
      const n = Number(el.dataset.stepIndicator);
      el.classList.toggle('is-active', n === step);
      el.classList.toggle('is-done', n < step);
    });
    if (step === 2) renderShippingOptions();
    if (step === 3) renderInstallmentsOptions();
    renderCheckoutSummary();
  }

  function openCheckoutModal() {
    if (!els.checkoutModal) return;
    els.checkoutLayout?.classList.remove('is-hidden');
    els.checkoutSteps?.classList.remove('is-hidden');
    els.checkoutSuccess?.classList.add('is-hidden');
    ['co-err-1', 'co-err-2', 'co-err-3'].forEach((id) => {
      document.getElementById(id)?.classList.add('is-hidden');
    });
    const coCoupon = document.getElementById('co-coupon');
    if (coCoupon) coCoupon.value = state.appliedCoupon ? state.appliedCoupon.code : '';
    const coCep = document.getElementById('co-cep');
    if (coCep) coCep.value = state.cep || '';
    setCheckoutStep(1);
    openOverlay(els.checkoutModal, document.getElementById('co-name'));
  }

  function renderShippingOptions() {
    const container = document.getElementById('co-shipping-options');
    if (!container) return;
    const summary = computeCartSummary();
    const entries = [
      { key: 'pac', data: summary.quotes.pac },
      { key: 'sedex', data: summary.quotes.sedex },
    ];
    container.innerHTML = entries
      .map(
        ({ key, data }) => `
        <label class="shipping-option ${state.shippingMethod === key ? 'is-selected' : ''}">
          <input type="radio" name="shippingMethod" value="${key}" ${state.shippingMethod === key ? 'checked' : ''} />
          <div class="shipping-option-body">
            <div>
              <strong>${data.label}</strong>
              <span>Prazo estimado: ${data.days}</span>
            </div>
            <strong class="tabular-nums">${data.cost === 0 ? 'Grátis' : formatBRL(data.cost)}</strong>
          </div>
        </label>
      `
      )
      .join('');
  }

  function renderInstallmentsOptions() {
    const select = document.getElementById('co-installments');
    if (!select) return;
    const summary = computeCartSummary();
    const baseTotal = summary.afterCoupon + (summary.shippingCost || 0);
    const maxN = STORE_CONFIG.maxInstallments || 6;
    select.innerHTML = Array.from({ length: maxN }, (_, i) => {
      const n = i + 1;
      const val = baseTotal / n;
      return `<option value="${n}">${n}x de ${formatBRL(val)} sem juros</option>`;
    }).join('');
  }

  function renderCheckoutSummary() {
    const list = document.getElementById('co-items-list');
    if (!list) return;
    const summary = computeCartSummary();
    list.innerHTML = state.cart
      .map(
        (line) => `
        <li class="co-item">
          <div>
            <strong>${line.quantity}x ${line.name}</strong><br />
            <span>${line.modeLabel}</span>
          </div>
          <strong class="tabular-nums">${formatBRL(line.price * line.quantity)}</strong>
        </li>
      `
      )
      .join('');

    document.getElementById('co-subtotal').textContent = formatBRL(summary.subtotal);
    const couponRow = document.getElementById('co-coupon-row');
    couponRow?.classList.toggle('is-hidden', summary.couponDiscount <= 0.01);
    document.getElementById('co-coupon-discount').textContent = `- ${formatBRL(summary.couponDiscount)}`;

    const shipEl = document.getElementById('co-shipping-cost');
    if (shipEl) {
      shipEl.textContent =
        summary.shippingCost === null
          ? 'A calcular'
          : summary.shippingCost === 0
            ? 'Grátis'
            : formatBRL(summary.shippingCost);
    }

    const pixRow = document.getElementById('co-pix-row');
    pixRow?.classList.toggle('is-hidden', state.paymentMethod !== 'pix');
    document.getElementById('co-pix-discount').textContent = `- ${formatBRL(summary.pixDiscount)}`;
    document.getElementById('co-total').textContent = formatBRL(summary.grandTotal);
  }

  async function lookupViaCEP(rawCep) {
    const digits = String(rawCep || '').replace(/\D/g, '');
    if (digits.length !== 8) return;
    state.cep = maskCEP(digits);
    renderShippingOptions();
    renderCheckoutSummary();
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
        signal: controller.signal,
      });
      window.clearTimeout(timeout);
      if (!res.ok) return;
      const data = await res.json();
      if (data.erro) return;
      if (data.logradouro) document.getElementById('co-street').value = data.logradouro;
      if (data.bairro) document.getElementById('co-neighborhood').value = data.bairro;
      if (data.localidade) document.getElementById('co-city').value = data.localidade;
      if (data.uf) document.getElementById('co-state').value = data.uf;
    } catch (_err) {
      // Fallback silencioso para preenchimento manual
    }
  }

  function showStepError(step, msg) {
    const el = document.getElementById(`co-err-${step}`);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('is-hidden');
  }

  function clearStepError(step) {
    document.getElementById(`co-err-${step}`)?.classList.add('is-hidden');
  }

  function bindCheckoutEvents() {
    document.getElementById('co-whatsapp')?.addEventListener('input', (e) => {
      e.target.value = maskBrazilPhone(e.target.value);
    });
    document.getElementById('co-cpf')?.addEventListener('input', (e) => {
      e.target.value = maskCPF(e.target.value);
    });
    document.getElementById('co-cep')?.addEventListener('input', (e) => {
      e.target.value = maskCEP(e.target.value);
      if (e.target.value.replace(/\D/g, '').length === 8) {
        lookupViaCEP(e.target.value);
      }
    });
    document.getElementById('co-coupon')?.addEventListener('blur', (e) => {
      if (!e.target.value.trim()) {
        state.appliedCoupon = null;
        renderCart();
        renderCheckoutSummary();
        return;
      }
      const res = applyCouponCode(e.target.value);
      if (!res.ok) {
        showStepError(1, res.message);
      } else {
        clearStepError(1);
        renderCart();
        renderCheckoutSummary();
      }
    });

    document.getElementById('co-next-1')?.addEventListener('click', () => {
      const name = document.getElementById('co-name').value.trim();
      const email = document.getElementById('co-email').value.trim();
      const wa = document.getElementById('co-whatsapp').value.replace(/\D/g, '');
      const cpf = document.getElementById('co-cpf').value;
      const couponVal = document.getElementById('co-coupon').value.trim();

      if (name.length < 3) return showStepError(1, 'Informe seu nome completo.');
      if (!email.includes('@') || !email.includes('.')) return showStepError(1, 'Informe um e-mail válido.');
      if (wa.length < 10) return showStepError(1, 'Informe um WhatsApp válido com DDD.');
      if (!isValidCPF(cpf)) return showStepError(1, 'Informe um CPF válido para emissão da nota fiscal.');
      if (couponVal) {
        const res = applyCouponCode(couponVal);
        if (!res.ok) return showStepError(1, res.message);
      }
      clearStepError(1);
      setCheckoutStep(2);
    });

    document.getElementById('co-next-2')?.addEventListener('click', () => {
      const cep = document.getElementById('co-cep').value.replace(/\D/g, '');
      const street = document.getElementById('co-street').value.trim();
      const number = document.getElementById('co-number').value.trim();
      const neighborhood = document.getElementById('co-neighborhood').value.trim();
      const city = document.getElementById('co-city').value.trim();
      const uf = document.getElementById('co-state').value.trim();

      if (cep.length !== 8) return showStepError(2, 'Informe um CEP válido com 8 dígitos.');
      if (!street || !number || !neighborhood || !city || uf.length !== 2) {
        return showStepError(2, 'Preencha endereço completo, número, bairro, cidade e UF.');
      }
      state.cep = maskCEP(cep);
      clearStepError(2);
      setCheckoutStep(3);
    });

    els.checkoutModal?.querySelectorAll('[data-co-back]').forEach((btn) => {
      btn.addEventListener('click', () => setCheckoutStep(Number(btn.dataset.coBack)));
    });

    document.getElementById('co-shipping-options')?.addEventListener('change', (e) => {
      if (e.target.name === 'shippingMethod') {
        state.shippingMethod = e.target.value;
        renderShippingOptions();
        renderCheckoutSummary();
      }
    });

    els.checkoutModal?.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.paymentMethod = radio.value;
        els.checkoutModal.querySelectorAll('[data-pay-label]').forEach((lbl) => {
          lbl.classList.toggle('is-selected', lbl.dataset.payLabel === state.paymentMethod);
        });
        document
          .getElementById('co-installments-field')
          ?.classList.toggle('is-hidden', state.paymentMethod !== 'credit_card');
        if (state.paymentMethod === 'credit_card') renderInstallmentsOptions();
        renderCheckoutSummary();
      });
    });

    els.checkoutForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitBtn = document.getElementById('co-submit-btn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Registrando pedido...';
      }

      const summary = computeCartSummary();
      const orderCode = `ENC-${Math.floor(100000 + Math.random() * 900000)}`;
      const installments =
        state.paymentMethod === 'credit_card'
          ? Number(document.getElementById('co-installments')?.value || 1)
          : 1;

      const payload = {
        orderCode,
        customerName: document.getElementById('co-name').value.trim(),
        customerEmail: document.getElementById('co-email').value.trim(),
        customerCpf: document.getElementById('co-cpf').value.trim(),
        customerWhatsapp: document.getElementById('co-whatsapp').value.trim(),
        shippingAddress: {
          cep: state.cep,
          street: document.getElementById('co-street').value.trim(),
          number: document.getElementById('co-number').value.trim(),
          complement: document.getElementById('co-complement').value.trim(),
          neighborhood: document.getElementById('co-neighborhood').value.trim(),
          city: document.getElementById('co-city').value.trim(),
          state: document.getElementById('co-state').value.trim().toUpperCase(),
        },
        shippingMethod: summary.selectedShipping.label,
        shippingCost: summary.shippingCost || 0,
        paymentMethod: state.paymentMethod,
        installments,
        couponCode: state.appliedCoupon ? state.appliedCoupon.code : null,
        couponDiscount: summary.couponDiscount,
        pixDiscount: summary.pixDiscount,
        items: state.cart,
        subtotal: summary.subtotal,
        total: summary.grandTotal,
      };

      try {
        await window.EncorpeiService.submitOrder(payload);

        const itemsText = payload.items
          .map((i) => `• ${i.quantity}x ${i.name} (${i.modeLabel}) - ${formatBRL(i.price * i.quantity)}`)
          .join('\n');
        const payLabel =
          payload.paymentMethod === 'pix'
            ? `PIX (5% OFF) - ${formatBRL(payload.total)}`
            : `Cartão ${payload.installments}x de ${formatBRL(payload.total / payload.installments)}`;
        state.lastOrderSummaryText = `Pedido ${orderCode} — ENCORPEI Suplementos\nCliente: ${payload.customerName}\nE-mail: ${payload.customerEmail}\nWhatsApp: ${payload.customerWhatsapp}\nEndereço: ${payload.shippingAddress.street}, ${payload.shippingAddress.number} - ${payload.shippingAddress.neighborhood}, ${payload.shippingAddress.city}/${payload.shippingAddress.state} (CEP ${payload.shippingAddress.cep})\n\nItens:\n${itemsText}\n\nFrete: ${payload.shippingMethod} (${payload.shippingCost === 0 ? 'Grátis' : formatBRL(payload.shippingCost)})\nPagamento: ${payLabel}`;

        document.getElementById('co-order-code').textContent = orderCode;
        document.getElementById('co-success-text').textContent = `Obrigado, ${payload.customerName}! Seu pedido no valor de ${formatBRL(payload.total)} foi registrado com previsão de entrega de ${summary.selectedShipping.days}.`;

        const pixBox = document.getElementById('co-pix-box');
        if (payload.paymentMethod === 'pix' && pixBox) {
          pixBox.classList.remove('is-hidden');
          pixBox.innerHTML = STORE_CONFIG.pixKey
            ? `<strong>Chave PIX (${STORE_CONFIG.pixReceiverName}):</strong> ${STORE_CONFIG.pixKey}<br />Valor com 5% OFF: <strong>${formatBRL(payload.total)}</strong>`
            : `<strong>Pagamento via PIX (5% OFF aplicado):</strong> ${formatBRL(payload.total)}. Nossa equipe confirmará seu pedido e enviará a chave/QR Code oficial por e-mail e WhatsApp.`;
        } else {
          pixBox?.classList.add('is-hidden');
        }

        const waLink = document.getElementById('co-whatsapp-link');
        if (waLink && STORE_CONFIG.whatsappNumber) {
          waLink.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(state.lastOrderSummaryText)}`;
          waLink.classList.remove('is-hidden');
        } else {
          waLink?.classList.add('is-hidden');
        }

        state.cart = [];
        state.appliedCoupon = null;
        if (els.cartCouponInput) els.cartCouponInput.value = '';
        if (els.cartCouponFeedback) els.cartCouponFeedback.classList.add('is-hidden');
        saveCart();
        renderCart();
        els.checkoutLayout?.classList.add('is-hidden');
        els.checkoutSteps?.classList.add('is-hidden');
        els.checkoutSuccess?.classList.remove('is-hidden');
      } catch (_err) {
        showStepError(3, 'Não foi possível registrar seu pedido agora. Tente novamente.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Confirmar pedido';
        }
      }
    });

    document.getElementById('co-copy-summary')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(state.lastOrderSummaryText);
        showToast('Resumo do pedido copiado!');
      } catch (_err) {
        showToast('Copie o código do pedido exibido acima.');
      }
    });
  }

  // ---------- Roda Orbital Interativa 360° ----------
  function initVision360Wheel() {
    if (!els.wheelNodes.length || !Array.isArray(VISION_360_NODES)) return;

    const CIRCUMFERENCE = 791.68; // 2 * Math.PI * 126
    const QUADRANT = CIRCUMFERENCE / 4; // 197.92
    const OFFSET_BY_ID = {
      all: 0,
      energia: QUADRANT / 2, // 98.96 -> centraliza no topo (12h)
      forca: -(QUADRANT / 2), // -98.96 -> centraliza à direita (3h)
      construcao: -(QUADRANT * 1.5), // -296.88 -> centraliza embaixo (6h)
      base: -(QUADRANT * 2.5), // -494.80 -> centraliza à esquerda (9h)
    };

    function activateNode(nodeId) {
      const data = VISION_360_NODES.find((n) => n.id === nodeId);
      if (!data) return;

      els.wheelNodes.forEach((btn) => {
        const active = btn.dataset.wheelNode === nodeId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (els.wheelActiveArc) {
        const offset = OFFSET_BY_ID[nodeId] ?? 0;
        els.wheelActiveArc.setAttribute('stroke-dashoffset', offset.toFixed(2));
        if (nodeId === 'all') {
          els.wheelActiveArc.setAttribute('stroke-dasharray', `${CIRCUMFERENCE} 0`);
        } else {
          els.wheelActiveArc.setAttribute(
            'stroke-dasharray',
            `${QUADRANT.toFixed(2)} ${(CIRCUMFERENCE - QUADRANT).toFixed(2)}`
          );
        }
      }

      els.wheelDetailBody?.classList.add('is-swapping');
      window.setTimeout(() => {
        if (els.wheelKicker) els.wheelKicker.textContent = data.kicker;
        if (els.wheelTitle) els.wheelTitle.textContent = data.title;
        if (els.wheelIsolated) els.wheelIsolated.textContent = data.isolatedRisk;
        if (els.wheelCommand) els.wheelCommand.textContent = data.commandBenefit;
        if (els.wheelSynergy) els.wheelSynergy.textContent = data.synergy;
        if (els.wheelCta) {
          els.wheelCta.textContent = data.ctaLabel;
          els.wheelCta.dataset.targetPack = data.packId;
        }
        els.wheelDetailBody?.classList.remove('is-swapping');
      }, 110);
    }

    els.wheelNodes.forEach((btn) => {
      btn.addEventListener('click', () => activateNode(btn.dataset.wheelNode));
    });

    els.wheelCta?.addEventListener('click', () => {
      const targetId = els.wheelCta.dataset.targetPack || 'protocolo-30-dias';
      const targetCard = document.querySelector(`[data-pack-card="${targetId}"]`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetCard.classList.add('is-highlighted');
        window.setTimeout(() => targetCard.classList.remove('is-highlighted'), 2000);
      } else {
        document.getElementById('protocolo')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Inicialização
  renderProducts();
  renderSecondaryPacks();
  renderProtocolContents();
  renderFaq();
  renderCart();
  bindEvents();
  initVision360Wheel();
  initScrollReveal();
  initLivingMotion();
  initHeroSlideshow();
  initHeroParticles();
  initCardTilt();
  initAppRingCounter();
})();
