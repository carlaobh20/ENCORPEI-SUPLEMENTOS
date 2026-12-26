/**
 * Encorpei Suplementos - Interatividade principal da Landing Page
 * Carrinho lateral, toggle Avulsa/Assinatura (15% OFF), FAQ, Modais e Scroll Reveal
 */
(function () {
  'use strict';

  const {
    FREE_SHIPPING_THRESHOLD,
    PRODUCTS,
    PROTOCOL_BUNDLE,
    SECONDARY_PACKS,
    VISION_360_NODES,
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
    cart: loadCart(),
    lastFocusedElement: null,
    activeOverlay: null,
  };

  PRODUCTS.forEach((p) => {
    state.productModes[p.id] = 'avulsa';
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
    shippingText: document.getElementById('shipping-text'),
    shippingBarFill: document.getElementById('shipping-bar-fill'),
    checkoutBtn: document.getElementById('checkout-btn'),
    checkoutFeedback: document.getElementById('checkout-feedback'),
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

  // ---------- Carrinho Lateral ----------
  function addToCart(item) {
    const key = `${item.id}::${item.mode}`;
    const existing = state.cart.find((line) => line.key === key);

    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        key,
        id: item.id,
        name: item.name,
        mode: item.mode,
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

    return { count, subtotal, savings, freeShipping, remaining, progress };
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

    if (els.cartSubtotal) els.cartSubtotal.textContent = formatBRL(summary.subtotal);
    if (els.cartSavingsRow && els.cartSavings) {
      const showSavings = summary.savings > 0.01;
      els.cartSavingsRow.classList.toggle('is-hidden', !showSavings);
      els.cartSavings.textContent = `- ${formatBRL(summary.savings)}`;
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
        const isSub = mode === 'assinatura';
        addToCart({
          id: product.id,
          name: product.name,
          mode,
          modeLabel: isSub ? 'Assinatura mensal (15% OFF)' : 'Compra avulsa',
          price: isSub ? product.subscriptionPrice : product.price,
          comparePrice: isSub ? product.price : null,
          freeShipping: false,
          image: product.image,
          alt: product.alt,
        });
      }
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
        modeLabel: 'Pack 360° • Frete grátis',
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

    // Adicionar Protocolo 30 Dias
    els.protocolAddBtn?.addEventListener('click', () => {
      addToCart({
        id: PROTOCOL_BUNDLE.id,
        name: PROTOCOL_BUNDLE.name,
        mode: 'protocolo',
        modeLabel: 'Caixa colecionadora • Frete grátis',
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

    // Botão Finalizar Pedido (salva rascunho pronto para checkout/Supabase)
    els.checkoutBtn?.addEventListener('click', async () => {
      if (state.cart.length === 0) return;
      const summary = computeCartSummary();
      els.checkoutBtn.disabled = true;
      els.checkoutBtn.textContent = 'Preparando pedido...';

      try {
        await window.EncorpeiService.submitOrderDraft({
          items: state.cart,
          subtotal: summary.subtotal,
          discountTotal: summary.savings,
          freeShipping: summary.freeShipping,
        });
        if (els.checkoutFeedback) {
          els.checkoutFeedback.textContent =
            'Pedido registrado com sucesso! O checkout de pagamento será conectado na próxima etapa com Supabase.';
          els.checkoutFeedback.classList.remove('is-hidden');
        }
      } catch (_err) {
        showToast('Não foi possível registrar o pedido agora. Tente novamente.');
      } finally {
        els.checkoutBtn.disabled = false;
        els.checkoutBtn.textContent = 'Finalizar pedido';
      }
    });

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
