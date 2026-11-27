/**
 * ACSA — Interface
 * ---------------------------------------------------------------
 * 01. Utilidades          07. Visualização rápida
 * 02. Configuração        08. Sacola (interface)
 * 03. Camadas (dialogs)   09. Rotas e views
 * 04. Cabeçalho           10. Catálogo
 * 05. Cards de produto    11. Página de produto
 * 06. Compra e feedback   12. Home, pesquisa, newsletter, animações
 */
(function (ACSA) {
  'use strict';

  const { config, catalog, cart } = ACSA;

  /* =============================================================
     01. Utilidades
     ============================================================= */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC[c]);
  const icon = (id, size = 18) => `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const normalize = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  function getPath(obj, path) {
    return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
  }

  function categoryLabel(p) {
    const cat = catalog.getCategory(p.category);
    const type = catalog.typeName(p.category, p.type);
    return [cat ? cat.singular : '', type].filter(Boolean).join(' · ');
  }

  /* =============================================================
     02. Configuração (textos e contatos vindos de config.js)
     ============================================================= */
  const contact = config.contact;
  const instagramUser = String(contact.instagramUser || '').replace(/^@/, '');
  const instagramUrl = instagramUser ? `https://www.instagram.com/${encodeURIComponent(instagramUser)}/` : '';
  const whatsappDigits = String(contact.whatsappNumber || '').replace(/\D/g, '');

  function whatsappLink(text) {
    return whatsappDigits ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}` : '';
  }

  function bindConfig() {
    $$('[data-bind]').forEach((el) => {
      const value = getPath(config, el.dataset.bind);
      if (value) el.textContent = value;
      else if (!el.textContent.trim()) el.hidden = true;
    });
    $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

    // Atendimento (rodapé): só exibe os canais preenchidos
    const items = [];
    if (instagramUrl) items.push(`<li><a href="${instagramUrl}" target="_blank" rel="noopener">${icon('instagram')} @${esc(instagramUser)}</a></li>`);
    if (whatsappDigits) items.push(`<li><a href="${whatsappLink('Olá! Vim pelo site da ACSA.')}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></li>`);
    if (contact.email) items.push(`<li><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></li>`);
    if (contact.serviceHours) items.push(`<li><span>${esc(contact.serviceHours)}</span></li>`);
    if (contact.serviceNote) items.push(`<li><span>${esc(contact.serviceNote)}</span></li>`);
    if (!items.length) items.push('<li><span>Canais de atendimento em breve.</span></li>');
    $('[data-footer-contact]').innerHTML = items.join('');

    // Links diretos (cabeçalho, perguntas, como encomendar)
    if (instagramUrl) {
      $$('[data-insta-link]').forEach((a) => {
        a.href = instagramUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        a.hidden = false;
      });
    }
    const waHello = whatsappLink('Olá! Gostaria de conversar com o ateliê sobre um vestido.');
    if (waHello) {
      $$('[data-wa-link]').forEach((a) => {
        a.href = waHello;
        a.target = '_blank';
        a.rel = 'noopener';
        a.hidden = false;
      });
      const orderCta = $('[data-order-cta]');
      if (orderCta) {
        orderCta.insertAdjacentHTML(
          'beforeend',
          `<a class="btn btn--light" href="${waHello}" target="_blank" rel="noopener">${icon('whatsapp')} Falar com o ateliê</a>`
        );
      }
    }

    // Instagram
    const handle = $('[data-insta-handle]');
    const cta = $('[data-insta-cta]');
    if (instagramUrl) {
      if (handle) {
        handle.textContent = '@' + instagramUser;
        handle.hidden = false;
      }
      cta.innerHTML = `<a class="btn btn--outline" href="${instagramUrl}" target="_blank" rel="noopener">${icon('instagram')} Seguir no Instagram</a>`;
      $$('[data-insta-grid] li').forEach((li) => {
        const img = li.querySelector('img');
        li.innerHTML = `<a href="${instagramUrl}" target="_blank" rel="noopener" aria-label="Ver no Instagram: ${esc(img.alt)}">${img.outerHTML}</a>`;
      });
    } else {
      cta.innerHTML = '<p class="insta__soon">Perfil do Instagram em breve.</p>';
    }
  }

  /* =============================================================
     03. Camadas (menu, pesquisa, sacola, visualização rápida, filtros)
     ============================================================= */
  const layers = {
    open(id) {
      const dlg = document.getElementById(id);
      if (!dlg || dlg.open) return dlg;
      dlg.showModal();
      document.body.classList.add('has-dialog');
      dlg.dispatchEvent(new CustomEvent('layer:open'));
      return dlg;
    },
    // A saída é animada pelo CSS (transition + allow-discrete), sem temporizadores.
    close(dlg) {
      if (!dlg || !dlg.open) return;
      dlg.close();
    },
    closeAll() {
      $$('dialog[open]').forEach((d) => layers.close(d));
    },
  };

  function initLayers() {
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open]');
      if (opener) {
        e.preventDefault();
        layers.open(opener.dataset.open);
        return;
      }
      const closer = e.target.closest('[data-close]');
      if (closer) layers.close(closer.closest('dialog'));
    });

    $$('dialog').forEach((dlg) => {
      dlg.addEventListener('close', () => {
        if (!$('dialog[open]')) document.body.classList.remove('has-dialog');
      });
      // clique no fundo escurecido fecha a camada
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) layers.close(dlg);
      });
    });
  }

  /* =============================================================
     04. Cabeçalho
     ============================================================= */
  function initHeader() {
    const header = $('.site-header');
    const mini = $('[data-mini-header]');
    const threadLine = $('[data-thread-line]');
    const threadNeedle = $('[data-thread-needle]');
    const miniLinks = mini ? $$('a, button', mini) : [];
    let miniOn = false;
    let ticking = false;
    const update = () => {
      const past = window.scrollY > header.offsetTop + header.offsetHeight + 40;
      if (threadLine) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        threadLine.style.transform = `scaleY(${progress})`;
        threadNeedle.style.transform = `translateY(${progress * window.innerHeight}px) rotate(135deg)`;
      }
      if (mini && past !== miniOn) {
        miniOn = past;
        mini.classList.toggle('is-visible', past);
        mini.setAttribute('aria-hidden', String(!past));
        miniLinks.forEach((el) => (el.tabIndex = past ? 0 : -1));
      }
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function setActiveNav(key) {
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  /* =============================================================
     05. Cards de produto
     ============================================================= */
  function productCard(p, index = 0) {
    const stock = catalog.availability(p);
    const href = `#/produto/${p.slug}`;
    const [main, alt] = p.images;
    const addLabel = !stock.purchasable ? 'Esgotado' : p.variants ? 'Escolher' : 'Adicionar';
    return `
      <li class="card" style="--i:${index % 8}">
        <a class="card__media" href="${href}" tabindex="-1" aria-hidden="true">
          <img src="${esc(main.src)}" alt="" width="900" height="1125" loading="lazy" decoding="async">
          ${alt ? `<img src="${esc(alt.src)}" alt="" width="900" height="1125" loading="lazy" decoding="async">` : ''}
          ${p.category === 'vestidos' ? '<span class="label-tag label-tag--sm card__tag"><span class="label-tag__note">feito à mão</span></span>' : ''}
          ${catalog.isDemo(p) ? '<span class="label-tag label-tag--sm card__tag"><span class="label-tag__note">exemplo</span></span>' : ''}
        </a>
        <div class="card__info">
          <p class="card__cat">${esc(categoryLabel(p))}</p>
          <h3 class="card__name"><a href="${href}">${esc(p.name)}</a></h3>
          <div class="card__meta">
            <span class="card__price">${esc(catalog.formatPrice(p))}</span>
            ${stock.known ? `<span class="stock stock--${stock.tone}">${esc(stock.label)}</span>` : ''}
          </div>
        </div>
        <div class="card__actions">
          <button type="button" data-quickview="${p.slug}" aria-label="Visualizar ${esc(p.name)}">${icon('search', 16)}<span class="card__action-text">Visualizar</span></button>
          <button type="button" data-quick-add="${p.slug}" ${stock.purchasable ? '' : 'disabled'} aria-label="${addLabel} ${esc(p.name)}">${icon('bag', 16)}<span class="card__action-text">${addLabel}</span></button>
        </div>
      </li>`;
  }

  function renderGrid(el, list) {
    el.innerHTML = list.map(productCard).join('');
  }

  function initCardActions() {
    document.addEventListener('click', (e) => {
      const qv = e.target.closest('[data-quickview]');
      if (qv) return openQuickView(qv.dataset.quickview);

      const add = e.target.closest('[data-quick-add]');
      if (add) {
        const p = catalog.getProduct(add.dataset.quickAdd);
        if (!p) return;
        if (p.variants) return openQuickView(p.slug, { focusVariant: true });
        addToBag(p, '', 1, add);
      }
    });
  }

  /* =============================================================
     06. Compra e feedback
     ============================================================= */
  function purchaseForm(p) {
    const stock = catalog.availability(p);
    const group = nextId('variant');
    const variants = p.variants
      ? `
      <fieldset class="variant">
        <legend>${esc(p.variants.name)} <span>· escolha uma opção</span></legend>
        <div class="variant__options">
          ${p.variants.options
            .map(
              (o) => `<label class="variant__opt"><input type="radio" name="${group}" value="${esc(o)}"><span class="chip">${esc(o)}</span></label>`
            )
            .join('')}
        </div>
        <p class="variant__msg" aria-live="polite"></p>
        ${catalog.isDemo(p) ? `<p class="variant__hint">Opções de ${esc(p.variants.name.toLowerCase())} demonstrativas.</p>` : ''}
      </fieldset>`
      : '';

    return `
      <form class="product__form" data-purchase="${p.slug}" novalidate>
        ${variants}
        <div class="product__buy">
          ${qtyControl(1)}
          <button class="btn btn--primary" type="submit" ${stock.purchasable ? '' : 'disabled'}>
            ${stock.purchasable ? 'Adicionar à sacola' : 'Esgotado'}
          </button>
        </div>
      </form>`;
  }

  function qtyControl(value, small = false, label = '') {
    const suffix = label ? ` de ${esc(label)}` : '';
    return `
      <div class="qty ${small ? 'qty--sm' : ''}" data-qty>
        <button type="button" data-step="-1" aria-label="Diminuir quantidade${suffix}" ${value <= 1 ? 'disabled' : ''}>${icon('minus', 16)}</button>
        <output aria-live="polite" aria-label="Quantidade${suffix}">${value}</output>
        <button type="button" data-step="1" aria-label="Aumentar quantidade${suffix}" ${value >= cart.MAX ? 'disabled' : ''}>${icon('plus', 16)}</button>
      </div>`;
  }

  function stepQty(qtyEl, delta) {
    const out = $('output', qtyEl);
    const value = Math.min(cart.MAX, Math.max(1, Number(out.textContent) + delta));
    out.textContent = value;
    $('[data-step="-1"]', qtyEl).disabled = value <= 1;
    $('[data-step="1"]', qtyEl).disabled = value >= cart.MAX;
    return value;
  }

  function initPurchaseForms() {
    // Quantidade nos formulários de compra (a sacola tem seu próprio controle)
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-purchase] [data-step]');
      if (btn) stepQty(btn.closest('[data-qty]'), Number(btn.dataset.step));
    });

    document.addEventListener('change', (e) => {
      if (e.target.matches('[data-purchase] .variant input')) {
        $('.variant__msg', e.target.closest('.variant')).textContent = '';
      }
    });

    document.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-purchase]');
      if (!form) return;
      e.preventDefault();
      const p = catalog.getProduct(form.dataset.purchase);
      let variant = '';
      if (p.variants) {
        const checked = $('.variant input:checked', form);
        if (!checked) {
          const opts = $('.variant__options', form);
          $('.variant__msg', form).textContent = `Escolha uma opção de ${p.variants.name.toLowerCase()}.`;
          opts.classList.remove('is-shaking');
          void opts.offsetWidth;
          opts.classList.add('is-shaking');
          $('input', opts).focus();
          return;
        }
        variant = checked.value;
      }
      const qty = Number($('[data-qty] output', form).textContent) || 1;
      addToBag(p, variant, qty, $('button[type="submit"]', form));
      const dlg = form.closest('dialog');
      if (dlg) layers.close(dlg);
    });
  }

  function addToBag(p, variant, qty, button) {
    cart.add(p.slug, variant, qty);

    if (button && !button.classList.contains('is-added')) {
      const original = button.innerHTML;
      swapLabel(button, `${icon('check', 16)} Adicionado`, true);
      setTimeout(() => swapLabel(button, original, false), 1700);
    }

    const bag = $('.bag-btn');
    const count = $('[data-cart-count]');
    [bag, count].forEach((el) => {
      el.classList.remove('is-bumped');
      void el.offsetWidth;
      el.classList.add('is-bumped');
    });

    const detail = variant ? ` · ${p.variants.name} ${variant}` : '';
    toast(`<strong>${esc(p.name)}</strong>${esc(detail)} está na sua sacola.`, {
      label: 'Ver sacola',
      run: () => layers.open('cart'),
    });
  }

  /* Troca o rótulo do botão com um leve desfoque, que funde os dois estados */
  function swapLabel(button, html, added) {
    const apply = () => {
      button.innerHTML = `<span class="btn__label">${html}</span>`;
      button.classList.toggle('is-added', added);
      requestAnimationFrame(() => button.classList.remove('is-swapping'));
    };
    if (reducedMotion.matches) return apply();
    button.classList.add('is-swapping');
    setTimeout(apply, 120);
  }

  /* Toast (popover no topo de qualquer camada) */
  const toastEl = $('[data-toast]');
  const supportsPopover = typeof toastEl.showPopover === 'function';
  let toastTimer;
  if (!supportsPopover) toastEl.hidden = true;

  const toastOpen = () => (supportsPopover ? toastEl.matches(':popover-open') : !toastEl.hidden);

  function toast(html, action) {
    clearTimeout(toastTimer);
    // Se já estiver visível, só atualiza o conteúdo (sem reiniciar a entrada)
    toastEl.innerHTML = `<span class="toast__icon">${icon('check', 14)}</span><span>${html}</span>${
      action ? `<button type="button">${esc(action.label)}</button>` : ''
    }`;
    if (action) {
      $('button', toastEl).addEventListener('click', () => {
        hideToast();
        action.run();
      });
    }
    if (!toastOpen()) {
      if (supportsPopover) toastEl.showPopover();
      else toastEl.hidden = false;
    }
    toastTimer = setTimeout(hideToast, 3800);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toastOpen()) return;
    if (supportsPopover) toastEl.hidePopover();
    else toastEl.hidden = true;
  }

  // Pausa o temporizador enquanto o cursor está sobre o aviso
  toastEl.addEventListener('pointerenter', () => clearTimeout(toastTimer));
  toastEl.addEventListener('pointerleave', () => {
    if (toastOpen()) toastTimer = setTimeout(hideToast, 2000);
  });

  /* =============================================================
     07. Visualização rápida
     ============================================================= */
  function productInfoBlock(p, headingTag) {
    const stock = catalog.availability(p);
    return `
      <p class="product__cat">${esc(categoryLabel(p))}</p>
      <${headingTag} class="product__name">${esc(p.name)}</${headingTag}>
      <p class="product__price">${esc(catalog.formatPrice(p))}</p>
      ${stock.known ? `<p class="stock stock--${stock.tone} product__stock">${esc(stock.label)}</p>` : ''}
      <p class="product__desc">${esc(p.description)}</p>
      ${
        p.category === 'vestidos'
          ? '<p class="label-tag label-tag--sm product__handmade"><span class="label-tag__note">feito à mão, peça por peça</span></p>'
          : ''
      }
      ${
        catalog.isDemo(p)
          ? '<p class="notice" style="margin-top:24px"><span><strong>Peça de exemplo.</strong> Fotos, descrição e opções serão substituídas pelas informações reais.</span></p>'
          : ''
      }`;
  }

  function openQuickView(slug, opts = {}) {
    const p = catalog.getProduct(slug);
    if (!p) return;
    const body = $('[data-quickview-body]');
    body.innerHTML = `
      <figure class="quickview__media"><img src="${esc(p.images[0].src)}" alt="${esc(p.images[0].alt)}" width="900" height="1125"></figure>
      <div class="quickview__info">
        ${productInfoBlock(p, 'h2')}
        ${purchaseForm(p)}
        <a class="link-arrow quickview__more" href="#/produto/${p.slug}" data-close>Ver detalhes da peça ${icon('arrow')}</a>
      </div>`;
    const dlg = layers.open('quickview');
    dlg.setAttribute('aria-label', `Visualização rápida: ${p.name}`);
    const first = opts.focusVariant ? $('.variant input', body) : $('.product__name', body);
    if (first) {
      if (!first.matches('input')) first.setAttribute('tabindex', '-1');
      first.focus({ preventScroll: true });
    }
  }

  /* =============================================================
     08. Sacola (interface)
     ============================================================= */
  const cartUI = { view: 'items', name: '', notes: '' };

  function renderCartCount() {
    const n = cart.count();
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = n > 99 ? '99+' : n;
      el.hidden = n === 0;
    });
    $('.bag-btn').setAttribute('aria-label', `Abrir sacola, ${plural(n, 'item', 'itens')}`);
    $('[data-cart-count-label]').textContent = n ? `(${n})` : '';
  }

  function cartItemHTML(item) {
    const p = item.product;
    const unit = catalog.hasPrice(p) && item.qty > 1 ? `<small>${esc(catalog.formatMoney(p.price))} cada</small>` : '';
    return `
      <li class="cart-item" data-line="${esc(item.key)}">
        <a class="cart-item__img" href="#/produto/${p.slug}" data-close tabindex="-1" aria-hidden="true">
          <img src="${esc(p.images[0].src)}" alt="" width="900" height="1125" loading="lazy">
        </a>
        <div>
          <div class="cart-item__top">
            <div>
              <h3 class="cart-item__name"><a href="#/produto/${p.slug}" data-close>${esc(p.name)}</a></h3>
              ${item.variant ? `<p class="cart-item__variant">${esc(p.variants.name)}: ${esc(item.variant)}</p>` : ''}
            </div>
            <p class="cart-item__price">${esc(item.lineTotal === null ? config.commerce.priceOnRequestLabel : catalog.formatMoney(item.lineTotal))}${unit}</p>
          </div>
          <div class="cart-item__bottom">
            ${qtyControl(item.qty, true, p.name)}
            <button class="cart-item__remove" type="button" data-cart-remove>Remover</button>
          </div>
        </div>
      </li>`;
  }

  function renderCart() {
    const body = $('[data-cart-body]');
    const foot = $('[data-cart-foot]');
    const items = cart.items();

    if (!items.length) {
      cartUI.view = 'items';
      body.innerHTML = `
        <div class="cart-empty">
          ${icon('dressform', 34)}
          <h3>Sua sacola ainda está vazia</h3>
          <p>Os vestidos do ateliê são costurados à mão, um a um. Escolha o seu para começar.</p>
          <a class="btn btn--primary" href="#/colecao/vestidos" data-close>Conhecer os vestidos</a>
        </div>`;
      foot.innerHTML = '';
      return;
    }

    const { value, pending } = cart.totals();
    const allPending = pending === items.length;
    const pendingNote = pending
      ? `${allPending ? 'Os valores' : `${plural(pending, 'item', 'itens')} com ${config.commerce.priceOnRequestLabel.toLowerCase()}:`} ${
          allPending ? 'são confirmados' : 'valor confirmado'
        } no atendimento. `
      : '';
    const subtotalRow = `
      <div class="cart-summary__row"><span>Subtotal</span><strong data-cart-subtotal>${esc(
        allPending ? 'A confirmar' : catalog.formatMoney(value)
      )}</strong></div>
      <p class="cart-summary__note">${esc(pendingNote)}Entrega e pagamento são combinados diretamente com a ACSA pelo WhatsApp.</p>`;

    if (cartUI.view === 'items') {
      body.innerHTML = `<ul class="cart__list">${items.map(cartItemHTML).join('')}</ul>`;
      foot.innerHTML = `${subtotalRow}<button class="btn btn--primary btn--block" type="button" data-checkout>Revisar solicitação de pedido</button>`;
      return;
    }

    // Etapa de revisão e envio
    const message = cart.buildMessage(cartUI);
    const url = cart.whatsappUrl(message);
    body.innerHTML = `
      <div class="checkout">
        <button class="checkout__back" type="button" data-checkout-back>${icon('arrow', 16)} Voltar para a sacola</button>
        <h3>Solicitação de pedido</h3>
        <p>Revise os itens e envie a solicitação pelo WhatsApp. Esta etapa não realiza pagamento: a ACSA confirma disponibilidade, valores e entrega na conversa.</p>
        <div class="field">
          <label class="field-label" for="co-name">Seu nome (opcional)</label>
          <input class="input" id="co-name" name="name" autocomplete="name" value="${esc(cartUI.name)}" data-checkout-field>
        </div>
        <div class="field">
          <label class="field-label" for="co-notes">Observações (opcional)</label>
          <textarea class="input" id="co-notes" name="notes" rows="3" placeholder="Ex.: dúvidas sobre medidas ou ocasião de uso" data-checkout-field>${esc(cartUI.notes)}</textarea>
        </div>
        <p class="field-label" id="co-preview-label">Mensagem que será enviada</p>
        <pre class="checkout__preview" aria-labelledby="co-preview-label" data-checkout-preview>${esc(message)}</pre>
      </div>`;
    foot.innerHTML = `
      ${subtotalRow}
      ${
        url
          ? ''
          : '<p class="notice checkout__warning"><span><strong>WhatsApp ainda não configurado.</strong> Informe o número em <code>js/config.js</code> para ativar o envio. Por enquanto, é possível copiar a mensagem.</span></p>'
      }
      <div class="checkout__actions">
        ${
          url
            ? `<a class="btn btn--primary btn--block" href="${esc(url)}" target="_blank" rel="noopener" data-checkout-send>${icon('whatsapp')} Enviar pelo WhatsApp</a>`
            : `<button class="btn btn--primary btn--block" type="button" disabled>${icon('whatsapp')} Enviar pelo WhatsApp</button>`
        }
        <button class="btn btn--outline btn--block" type="button" data-checkout-copy>Copiar mensagem</button>
      </div>`;
  }

  function refreshCheckoutPreview() {
    const message = cart.buildMessage(cartUI);
    const pre = $('[data-checkout-preview]');
    if (pre) pre.textContent = message;
    const send = $('[data-checkout-send]');
    if (send) send.href = cart.whatsappUrl(message);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;opacity:0';
      $('#cart').appendChild(area);
      area.select();
      const ok = document.execCommand && document.execCommand('copy');
      area.remove();
      return Boolean(ok);
    }
  }

  function initCart() {
    const dlg = $('#cart');

    dlg.addEventListener('click', async (e) => {
      const line = e.target.closest('[data-line]');
      const step = e.target.closest('[data-step]');
      if (line && step) {
        const item = cart.items().find((i) => i.key === line.dataset.line);
        if (item) cart.setQty(item.key, item.qty + Number(step.dataset.step));
        return;
      }
      if (line && e.target.closest('[data-cart-remove]')) {
        const item = cart.items().find((i) => i.key === line.dataset.line);
        cart.remove(line.dataset.line);
        const next = $('[data-cart-remove], [data-close]', dlg);
        if (next) next.focus();
        if (item) toast(`${esc(item.product.name)} saiu da sacola.`);
        return;
      }
      if (e.target.closest('[data-checkout]')) {
        cartUI.view = 'checkout';
        renderCart();
        $('#co-name').focus();
        return;
      }
      if (e.target.closest('[data-checkout-back]')) {
        cartUI.view = 'items';
        renderCart();
        $('[data-checkout]').focus();
        return;
      }
      if (e.target.closest('[data-checkout-copy]')) {
        const ok = await copyText(cart.buildMessage(cartUI));
        toast(ok ? 'Mensagem copiada.' : 'Não foi possível copiar. Selecione o texto manualmente.');
      }
    });

    dlg.addEventListener('input', (e) => {
      if (!e.target.matches('[data-checkout-field]')) return;
      cartUI[e.target.name] = e.target.value;
      refreshCheckoutPreview();
    });

    dlg.addEventListener('layer:open', () => {
      cartUI.view = 'items';
      renderCart();
    });

    cart.subscribe(() => {
      renderCartCount();
      // preserva o foco no controle de quantidade ao re-renderizar
      const active = document.activeElement;
      const line = active && active.closest && active.closest('[data-line]');
      const step = active && active.dataset && active.dataset.step;
      renderCart();
      if (line && step) {
        const btn = $(`[data-line="${CSS.escape(line.dataset.line)}"] [data-step="${step}"]`, dlg);
        if (btn && !btn.disabled) btn.focus();
        else if (btn) $(`[data-line="${CSS.escape(line.dataset.line)}"] [data-step]:not(:disabled)`, dlg)?.focus();
      }
    });

    // sincroniza a sacola entre abas abertas
    window.addEventListener('storage', (e) => {
      if (e.key === config.commerce.cartStorageKey) cart.reload();
    });

    renderCartCount();
    renderCart();
  }

  /* =============================================================
     09. Rotas e views
     ============================================================= */
  const homeView = $('#view-home');
  const appView = $('#view-app');
  const DEFAULT_TITLE = document.title;
  const DEFAULT_DESC = $('meta[name="description"]').content;
  let firstRoute = true;

  function parseHash() {
    const raw = decodeURIComponent(window.location.hash.slice(1));
    if (!raw || raw === '/') return { name: 'home' };
    if (!raw.startsWith('/')) return { name: 'home', anchor: raw };
    const [path, query = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    const params = new URLSearchParams(query);
    if (parts[0] === 'colecao') return { name: 'catalog', category: parts[1] || 'todos', params };
    if (parts[0] === 'produto' && parts[1]) return { name: 'product', slug: parts[1] };
    if (parts[0] === 'pagina' && parts[1]) return { name: 'page', id: parts[1] };
    return { name: 'notfound' };
  }

  function setMeta(title, description) {
    document.title = title ? `${title} — ACSA` : DEFAULT_TITLE;
    $('meta[name="description"]').content = description || DEFAULT_DESC;
  }

  function showView(view) {
    const toShow = view === 'home' ? homeView : appView;
    const toHide = view === 'home' ? appView : homeView;
    toHide.hidden = true;
    toShow.hidden = false;
    if (!firstRoute && !reducedMotion.matches) {
      toShow.classList.remove('is-entering');
      void toShow.offsetWidth;
      toShow.classList.add('is-entering');
    }
  }

  function scrollToAnchor(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion.matches || firstRoute ? 'auto' : 'smooth', block: 'start' });
    if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
  }

  function route() {
    const r = parseHash();
    layers.closeAll();

    if (r.name === 'home') {
      showView('home');
      setMeta();
      setActiveNav('home');
      if (r.anchor) requestAnimationFrame(() => scrollToAnchor(r.anchor));
      else if (!firstRoute) window.scrollTo(0, 0);
    } else {
      showView('app');
      if (r.name === 'catalog') renderCatalog(r.category, r.params);
      else if (r.name === 'product') renderProduct(r.slug);
      else if (r.name === 'page') renderPage(r.id);
      else renderNotFound();
      window.scrollTo(0, 0);
      if (!firstRoute) $('#conteudo').focus({ preventScroll: true });
    }
    observeReveals(document);
    firstRoute = false;
  }

  /* Âncoras internas (#essencia, #contato) funcionam a partir de qualquer view */
  function initAnchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute('href').slice(1);
      if (!id || id.startsWith('/')) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const insideHiddenView = target.closest('.view') && target.closest('.view').hidden;
      if (insideHiddenView) {
        history.pushState(null, '', '#' + id);
        route();
      } else {
        history.replaceState(null, '', '#' + id);
        // aguarda o fechamento do menu mobile antes de rolar
        requestAnimationFrame(() => scrollToAnchor(id));
      }
    });
  }

  function breadcrumb(items) {
    return `<nav aria-label="Você está em"><ol class="breadcrumb">${items
      .map((it, i) =>
        i === items.length - 1 ? `<li aria-current="page">${esc(it.label)}</li>` : `<li><a href="${it.href}">${esc(it.label)}</a></li>`
      )
      .join('')}</ol></nav>`;
  }

  /* =============================================================
     10. Catálogo
     ============================================================= */
  const SORTS = [
    { id: 'relevancia', label: 'Em destaque' },
    { id: 'nome', label: 'Nome (A–Z)' },
    { id: 'preco-asc', label: 'Menor valor' },
    { id: 'preco-desc', label: 'Maior valor' },
  ];

  const catalogState = { category: 'todos', q: '', types: [], sizes: [], sort: 'relevancia' };

  function readCatalogState(category, params) {
    const list = (key) => (params.get(key) || '').split(',').filter(Boolean);
    Object.assign(catalogState, {
      category,
      q: params.get('q') || '',
      types: list('tipo'),
      sizes: list('tamanho'),
      sort: SORTS.some((s) => s.id === params.get('ordem')) ? params.get('ordem') : 'relevancia',
    });
  }

  function writeCatalogState() {
    const s = catalogState;
    const params = new URLSearchParams();
    if (s.q) params.set('q', s.q);
    if (s.types.length) params.set('tipo', s.types.join(','));
    if (s.sizes.length) params.set('tamanho', s.sizes.join(','));
    if (s.sort !== 'relevancia') params.set('ordem', s.sort);
    const qs = params.toString();
    history.replaceState(null, '', `#/colecao/${s.category}${qs ? '?' + qs.replace(/%2C/g, ',') : ''}`);
  }

  function availableTypes(category) {
    const cats = category === 'todos' ? catalog.categories : [catalog.getCategory(category)];
    return cats.flatMap((c) =>
      c.types.map((t) => ({ ...t, count: catalog.products.filter((p) => p.category === c.id && p.type === t.id).length }))
    ).filter((t) => t.count > 0);
  }

  function availableSizes(category) {
    const sizes = new Set();
    catalog.byCategory(category).forEach((p) => {
      if (p.variants && p.variants.name === 'Tamanho') p.variants.options.forEach((o) => sizes.add(o));
    });
    return Array.from(sizes);
  }

  function filterProducts() {
    const s = catalogState;
    const q = normalize(s.q);
    let list = catalog.byCategory(s.category).filter((p) => {
      if (s.types.length && !s.types.includes(p.type)) return false;
      if (s.sizes.length && !(p.variants && p.variants.name === 'Tamanho' && p.variants.options.some((o) => s.sizes.includes(o)))) return false;
      if (q) {
        const haystack = normalize([p.name, catalog.typeName(p.category, p.type), catalog.getCategory(p.category).name].join(' '));
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const byPrice = (dir) => (a, b) => {
      const pa = catalog.hasPrice(a), pb = catalog.hasPrice(b);
      if (pa !== pb) return pa ? -1 : 1; // sem preço sempre ao final
      return pa ? (a.price - b.price) * dir : 0;
    };
    if (s.sort === 'nome') list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    if (s.sort === 'preco-asc') list.sort(byPrice(1));
    if (s.sort === 'preco-desc') list.sort(byPrice(-1));
    return list;
  }

  function filtersHTML() {
    const s = catalogState;
    const types = availableTypes(s.category);
    const sizes = availableSizes(s.category);
    const hasActive = s.types.length || s.sizes.length || s.q;
    return `
      ${
        types.length > 1
          ? `<div class="filter-group" role="group" aria-labelledby="fg-type-${s.category}">
              <h3 id="fg-type-${s.category}">Tipo</h3>
              <div class="filter-options">
                ${types
                  .map(
                    (t) => `<label class="filter-check"><input type="checkbox" data-filter-type value="${t.id}" ${s.types.includes(t.id) ? 'checked' : ''}> ${esc(t.name)}</label>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
      ${
        sizes.length
          ? `<div class="filter-group" role="group" aria-labelledby="fg-size-${s.category}">
              <h3 id="fg-size-${s.category}">Tamanho</h3>
              <div class="filter-sizes">
                ${sizes.map((z) => `<button class="chip" type="button" data-filter-size="${esc(z)}" aria-pressed="${s.sizes.includes(z)}">${esc(z)}</button>`).join('')}
              </div>
            </div>`
          : ''
      }
      ${hasActive ? '<button class="filter-clear" type="button" data-filter-clear>Limpar filtros</button>' : ''}`;
  }

  function renderCatalog(category, params) {
    const cat = catalog.getCategory(category);
    if (category !== 'todos' && !cat) return renderNotFound();
    readCatalogState(category, params);

    const title = cat ? cat.name : 'Todas as peças';
    const lead = cat ? cat.intro : 'Vestidos feitos à mão, bijuterias e acessórios escolhidos com o mesmo olhar.';
    setMeta(title, `${title} da ACSA. ${lead}`);
    setActiveNav(cat ? cat.id : '');

    const tabs = [{ id: 'todos', name: 'Tudo' }, ...catalog.categories]
      .map(
        (c) => `<a class="tab" href="#/colecao/${c.id}" ${c.id === category ? 'aria-current="page"' : ''}>${esc(c.name)}</a>`
      )
      .join('');

    appView.innerHTML = `
      <section class="page catalog container" aria-labelledby="catalog-title">
        ${breadcrumb([{ label: 'Início', href: '#/' }, { label: title }])}
        <header class="catalog__head">
          <div>
            <h1 class="page-title" id="catalog-title">${esc(title)}</h1>
            <p class="page-lead">${esc(lead)}</p>
          </div>
        </header>
        <nav class="tabs catalog__tabs" aria-label="Categorias">${tabs}</nav>
        <div class="catalog__layout">
          <aside class="catalog__filters" aria-label="Filtros" data-filters-desktop></aside>
          <div>
            <div class="catalog__toolbar">
              <p class="catalog__count" data-catalog-count aria-live="polite"></p>
              <div class="catalog__tools">
                <div class="catalog__search">
                  ${icon('search', 18)}
                  <label class="sr-only" for="catalog-q">Pesquisar por nome</label>
                  <input class="input" id="catalog-q" type="search" placeholder="Pesquisar por nome" value="${esc(catalogState.q)}" data-catalog-q>
                </div>
                <label class="sr-only" for="catalog-sort">Ordenar produtos</label>
                <select class="select catalog__sort" id="catalog-sort" data-catalog-sort>
                  ${SORTS.map((o) => `<option value="${o.id}" ${o.id === catalogState.sort ? 'selected' : ''}>${o.label}</option>`).join('')}
                </select>
                <button class="btn btn--outline filters-btn" type="button" data-open="filters">${icon('filter')} Filtros</button>
              </div>
            </div>
            <ul class="product-grid product-grid--3" data-catalog-grid></ul>
          </div>
        </div>
        ${config.demoMode ? '<p class="notice" style="margin-top:56px"><span><strong>Catálogo de exemplo.</strong> Peças, valores e tamanhos serão substituídos pelas informações reais.</span></p>' : ''}
      </section>`;

    updateCatalog();
  }

  function updateCatalog({ keepFilters = false } = {}) {
    const list = filterProducts();
    const grid = $('[data-catalog-grid]');
    if (!grid) return;

    if (list.length) renderGrid(grid, list);
    else
      grid.innerHTML = `
        <li class="empty" style="grid-column:1/-1">
          <h2>Nada por aqui, ainda</h2>
          <p>Ajuste a pesquisa ou os filtros para ver outras peças.</p>
          <button class="btn btn--outline" type="button" data-filter-clear>Limpar filtros</button>
        </li>`;

    $('[data-catalog-count]').textContent = plural(list.length, 'peça', 'peças');
    const html = filtersHTML();
    if (!keepFilters) $('[data-filters-desktop]').innerHTML = html;
    $('[data-filters-mobile]').innerHTML =
      html + `<div class="filters-sheet__apply"><button class="btn btn--primary btn--block" type="button" data-close>Ver ${plural(list.length, 'peça', 'peças')}</button></div>`;
    writeCatalogState();
  }

  function initCatalogEvents() {
    let searchTimer;
    document.addEventListener('input', (e) => {
      if (!e.target.matches('[data-catalog-q]')) return;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        catalogState.q = e.target.value.trim();
        updateCatalog();
      }, 180);
    });

    document.addEventListener('change', (e) => {
      if (e.target.matches('[data-catalog-sort]')) {
        catalogState.sort = e.target.value;
        updateCatalog();
      }
      if (e.target.matches('[data-filter-type]')) {
        const v = e.target.value;
        catalogState.types = e.target.checked ? [...catalogState.types, v] : catalogState.types.filter((t) => t !== v);
        const fromDesktop = Boolean(e.target.closest('[data-filters-desktop]'));
        updateCatalog();
        restoreFocus(`[data-filter-type][value="${v}"]`, fromDesktop);
      }
    });

    document.addEventListener('click', (e) => {
      const size = e.target.closest('[data-filter-size]');
      if (size) {
        const v = size.dataset.filterSize;
        catalogState.sizes = catalogState.sizes.includes(v) ? catalogState.sizes.filter((z) => z !== v) : [...catalogState.sizes, v];
        const fromDesktop = Boolean(size.closest('[data-filters-desktop]'));
        updateCatalog();
        restoreFocus(`[data-filter-size="${CSS.escape(v)}"]`, fromDesktop);
      }
      if (e.target.closest('[data-filter-clear]')) {
        Object.assign(catalogState, { q: '', types: [], sizes: [] });
        const q = $('[data-catalog-q]');
        if (q) q.value = '';
        updateCatalog();
      }
    });
  }

  function restoreFocus(selector, desktop) {
    const scope = desktop ? $('[data-filters-desktop]') : $('[data-filters-mobile]');
    const el = scope && $(selector, scope);
    if (el) el.focus();
  }

  /* =============================================================
     11. Página de produto
     ============================================================= */
  function renderProduct(slug) {
    const p = catalog.getProduct(slug);
    if (!p) return renderNotFound();
    const cat = catalog.getCategory(p.category);
    setMeta(p.name, `${p.name} — ${p.description}`);
    setActiveNav(cat.id);

    const related = catalog.byCategory(p.category).filter((x) => x.slug !== p.slug).slice(0, 4);
    const askLink = whatsappLink(`Olá! Tenho interesse no produto ${p.name} e gostaria de mais informações.`);
    const details = p.details && p.details.length ? `<ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : '<p>Informações em breve.</p>';

    appView.innerHTML = `
      <section class="page container">
        ${breadcrumb([{ label: 'Início', href: '#/' }, { label: cat.name, href: `#/colecao/${cat.id}` }, { label: p.name }])}
        <article class="product">
          <div class="gallery" data-gallery>
            <div class="gallery__thumbs" role="group" aria-label="Fotos do produto">
              ${p.images
                .map(
                  (img, i) => `<button class="gallery__thumb" type="button" data-thumb="${i}" aria-label="Ver foto ${i + 1} de ${p.images.length}" ${i === 0 ? 'aria-current="true"' : ''}>
                    <img src="${esc(img.src)}" alt="" width="900" height="1125" loading="lazy"></button>`
                )
                .join('')}
            </div>
            <div>
              <div class="gallery__main" data-gallery-main tabindex="0" aria-label="Galeria de fotos, use as setas para navegar">
                ${p.images
                  .map(
                    (img, i) => `<figure class="gallery__slide"><img src="${esc(img.src)}" alt="${esc(img.alt)}" width="900" height="1125" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"></figure>`
                  )
                  .join('')}
              </div>
              <div class="gallery__dots" aria-hidden="true">${p.images.map((_, i) => `<span class="${i ? '' : 'is-active'}"></span>`).join('')}</div>
            </div>
          </div>

          <div class="product__info">
            ${productInfoBlock(p, 'h1')}
            ${purchaseForm(p)}
            ${askLink ? `<a class="product__ask" href="${askLink}" target="_blank" rel="noopener">${icon('whatsapp')} Tirar uma dúvida pelo WhatsApp</a>` : ''}
            <div class="accordion">
              <details open>
                <summary>Detalhes da peça ${icon('plus', 16)}</summary>
                <div class="accordion__content">${details}</div>
              </details>
              ${
                p.category === 'vestidos'
                  ? `<details><summary>Do ateliê ${icon('plus', 16)}</summary>
                      <div class="accordion__content"><p>Cada vestido é confeccionado à mão no ateliê, do risco ao último ponto. Pequenas variações são a marca de uma peça que não saiu de uma linha de produção.</p></div>
                    </details>`
                  : ''
              }
              <details>
                <summary>Trocas e devoluções ${icon('plus', 16)}</summary>
                <div class="accordion__content"><p>Consulte a <a href="#/pagina/trocas">política de trocas e devoluções</a>.</p></div>
              </details>
            </div>
          </div>
        </article>

        ${
          related.length
            ? `<section class="related" aria-labelledby="related-title">
                <h2 class="section-title" id="related-title">Você também pode gostar</h2>
                <ul class="product-grid product-grid--4">${related.map(productCard).join('')}</ul>
              </section>`
            : ''
        }
      </section>`;

    initGallery($('[data-gallery]'));
    initZoom($('[data-gallery]'));
  }

  function initGallery(root) {
    const main = $('[data-gallery-main]', root);
    const thumbs = $$('[data-thumb]', root);
    const dots = $$('.gallery__dots span', root);
    const slides = $$('.gallery__slide', main);
    const goTo = (i) => main.scrollTo({ left: main.clientWidth * i, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    const setCurrent = (i) => {
      thumbs.forEach((t, n) => (n === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
      dots.forEach((d, n) => d.classList.toggle('is-active', n === i));
    };

    thumbs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.thumb))));
    main.addEventListener('keydown', (e) => {
      const current = Math.round(main.scrollLeft / main.clientWidth);
      if (e.key === 'ArrowRight') goTo(Math.min(slides.length - 1, current + 1));
      if (e.key === 'ArrowLeft') goTo(Math.max(0, current - 1));
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setCurrent(slides.indexOf(en.target))),
      { root: main, threshold: 0.6 }
    );
    slides.forEach((s) => io.observe(s));
  }

  /* Páginas de texto e 404 */
  function renderPage(id) {
    const page = config.policies[id];
    if (!page) return renderNotFound();
    setMeta(page.title);
    setActiveNav('');
    const paragraphs = page.content
      ? page.content.split(/\n{2,}/).map((t) => `<p>${esc(t)}</p>`).join('')
      : `<p>Esta política está em elaboração e será publicada em breve.</p>
         <p>Enquanto isso, fale diretamente com a ACSA pelos canais de atendimento informados no rodapé.</p>`;
    appView.innerHTML = `
      <section class="page container">
        ${breadcrumb([{ label: 'Início', href: '#/' }, { label: page.title }])}
        <article class="text-page">
          <h1 class="page-title">${esc(page.title)}</h1>
          ${paragraphs}
          <a class="btn btn--outline" href="#/">Voltar ao início</a>
        </article>
      </section>`;
  }

  function renderNotFound() {
    setMeta('Página não encontrada');
    setActiveNav('');
    appView.innerHTML = `
      <section class="page container">
        <article class="text-page">
          <h1 class="page-title">Página <em>não encontrada.</em></h1>
          <p>O endereço pode ter mudado ou a peça não está mais disponível.</p>
          <a class="btn btn--primary" href="#/colecao/todos">Ver catálogo</a>
        </article>
      </section>`;
  }

  /* =============================================================
     12. Home, pesquisa, newsletter e animações
     ============================================================= */
  function renderHome() {
    // Prateleiras (carrosséis) no ritmo de vitrine
    const shelves = {
      vestidos: catalog.byCategory('vestidos'),
      complementos: [...catalog.byCategory('bijuterias'), ...catalog.byCategory('acessorios')],
    };
    $$('[data-shelf]').forEach((track) => renderGrid(track, shelves[track.dataset.shelf] || []));

    // Atalhos de complementos com ícones
    const chips = $('[data-complement-chips]');
    if (chips) {
      const ICONS = { brincos: 'earring', colares: 'necklace', pulseiras: 'bracelet', aneis: 'ring', conjuntos: 'sparkle' };
      chips.innerHTML =
        catalog.getCategory('bijuterias').types
          .map((t) => `<li><a class="chip-link" href="#/colecao/bijuterias?tipo=${t.id}">${icon(ICONS[t.id] || 'sparkle', 32)}${esc(t.name)}</a></li>`)
          .join('') + `<li><a class="chip-link" href="#/colecao/acessorios">${icon('handbag', 32)}Bolsas</a></li>`;
    }

    // Complementos: lista com ícones delicados; a foto ao lado acompanha o item ativo
    const stage = $('[data-complement-stage]');
    const list = $('[data-complement-list]');
    if (stage && list) {
      const ICONS = { brincos: 'earring', colares: 'necklace', pulseiras: 'bracelet', aneis: 'ring', conjuntos: 'sparkle', bolsas: 'handbag' };
      const items = [
        ...catalog.getCategory('bijuterias').types.map((t) => ({ ...t, kind: 'Bijuteria', href: `#/colecao/bijuterias?tipo=${t.id}` })),
        { id: 'bolsas', name: 'Bolsas', kind: 'Acessório', href: '#/colecao/acessorios' },
      ];
      list.innerHTML = items
        .map((t) => {
          const img = $(`img[data-type="${t.id}"]`, stage);
          return `
          <li>
            <a class="complement-link ${t.id === 'pulseiras' ? 'is-active' : ''}" href="${t.href}" data-complement-type="${t.id}">
              <span class="complement-link__icon">${icon(ICONS[t.id] || 'sparkle', 24)}</span>
              ${img ? `<img class="complement-link__thumb" src="${img.getAttribute('src')}" alt="" width="56" height="56" loading="lazy">` : ''}
              <span class="complement-link__name">${esc(t.name)}</span>
              <span class="complement-link__kind">${esc(t.kind)}</span>
              ${icon('arrow', 20)}
            </a>
          </li>`;
        })
        .join('');

      const activate = (link) => {
        const type = link.dataset.complementType;
        $$('.complement-link', list).forEach((l) => l.classList.toggle('is-active', l === link));
        $$('img', stage).forEach((img) => img.classList.toggle('is-active', img.dataset.type === type));
      };
      $$('.complement-link', list).forEach((link) => {
        link.addEventListener('mouseenter', () => activate(link));
        link.addEventListener('focus', () => activate(link));
      });
    }
  }

  /* Prateleiras: setas que rolam a vitrine (rolagem nativa com snap) */
  function initCarousels() {
    $$('[data-carousel]').forEach((root) => {
      const track = $('[data-carousel-track]', root);
      const prev = $('[data-carousel-prev]', root);
      const next = $('[data-carousel-next]', root);
      if (!track || !prev || !next) return;
      const update = () => {
        prev.disabled = track.scrollLeft <= 4;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      };
      const step = (dir) => track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      prev.addEventListener('click', () => step(-1));
      next.addEventListener('click', () => step(1));
      track.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      // recalcula quando a vitrine muda de tamanho (fontes, imagens, troca de view)
      if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
      update();
    });
  }

  /* Lookbook: livro que vira as páginas (desktop) e páginas deslizantes (celular) */
  function initLookbook() {
    const root = $('[data-book]');
    const data = config.lookbook;
    if (!root || !data || !data.chapters || !data.chapters.length) return;
    const stage = $('[data-book-stage]', root);
    const leftEl = $('[data-book-left]', root);
    const rightEl = $('[data-book-right]', root);
    const prevBtn = $('[data-book-prev]', root);
    const nextBtn = $('[data-book-next]', root);
    const dots = $('[data-book-dots]', root);
    const status = $('[data-book-status]', root);
    const chapters = data.chapters;
    const last = chapters.length; // índice da página dupla final
    const sig = $('#sig-feito') ? `<svg class="handwrite" viewBox="${$('#sig-feito').getAttribute('viewBox')}" aria-hidden="true"><use href="#sig-feito"/></svg>` : '';
    let idx = -1; // -1 = livro fechado (capa)
    let busy = false;

    const cover = () => `
      <div class="bp-cover">
        <span class="bp-cover__brand">ACSA</span>
        <span class="bp-cover__title">${esc(data.title)}</span>
        ${sig}
        <span class="bp-cover__hint">Abrir o livro ${icon('arrow', 16)}</span>
      </div>`;
    const photo = (c) => `<div class="bp-photo"><img src="${esc(c.image)}" alt="${esc(c.alt)}" loading="lazy" decoding="async"></div>`;
    const text = (c) => `
      <div class="bp-text">
        <p class="eyebrow">Capítulo</p>
        <h3 class="bp-title">${esc(c.title)}</h3>
        <p class="bp-sub">${esc(c.subtitle)}</p>
        <span class="bp-ornament" aria-hidden="true"></span>
        <p class="bp-body">${esc(c.text)}</p>
        <a class="link-arrow" href="${esc(c.link)}">${esc(c.linkLabel)} ${icon('arrow')}</a>
      </div>`;
    const endLeft = () => `<div class="bp-end">${sig}<p>Fim deste capítulo.</p></div>`;
    const endRight = () => `
      <div class="bp-text">
        <p class="eyebrow">Continua</p>
        <h3 class="bp-title">O catálogo continua</h3>
        <p class="bp-sub">cada vestido, uma história</p>
        <span class="bp-ornament" aria-hidden="true"></span>
        <p class="bp-body">Veja todos os modelos, escolha o seu e envie a solicitação de pedido direto para o ateliê.</p>
        <a class="link-arrow" href="#/colecao/vestidos">Ver todos os vestidos ${icon('arrow')}</a>
      </div>`;
    const leftOf = (i) => (i < 0 ? '<div class="bp-blank"></div>' : i === last ? endLeft() : photo(chapters[i]));
    const rightOf = (i) => (i < 0 ? cover() : i === last ? endRight() : text(chapters[i]));
    const label = (i) => (i < 0 ? 'Capa do lookbook' : i === last ? 'Página final' : `Capítulo: ${chapters[i].title}`);

    dots.innerHTML = Array.from({ length: last + 2 }, () => '<span></span>').join('');
    const render = () => {
      leftEl.innerHTML = leftOf(idx);
      rightEl.innerHTML = rightOf(idx);
      stage.classList.toggle('is-closed', idx < 0);
      prevBtn.disabled = idx < 0;
      nextBtn.disabled = idx >= last;
      $$('span', dots).forEach((d, n) => d.classList.toggle('is-active', n === idx + 1));
      status.textContent = label(idx);
    };

    const go = (dir, animate = true) => {
      const target = idx + dir;
      if (busy || target < -1 || target > last) return;
      if (!animate || reducedMotion.matches || typeof stage.animate !== 'function') {
        idx = target;
        render();
        return;
      }
      busy = true;
      const leaf = document.createElement('div');
      leaf.className = `book__leaf book__leaf--${dir > 0 ? 'next' : 'prev'}`;
      leaf.innerHTML = dir > 0
        ? `<div class="book__leaf-face book__leaf-face--front">${rightOf(idx)}</div><div class="book__leaf-face book__leaf-face--back">${leftOf(target)}</div>`
        : `<div class="book__leaf-face book__leaf-face--front">${leftOf(idx)}</div><div class="book__leaf-face book__leaf-face--back">${rightOf(target)}</div>`;
      // por baixo da folha fica só o papel: nenhum texto aparece atrás do texto que está virando
      if (dir > 0) rightEl.innerHTML = '<div class="bp-blank"></div>';
      else leftEl.innerHTML = '<div class="bp-blank"></div>';
      stage.appendChild(leaf);
      stage.classList.toggle('is-closed', target < 0);
      // folha virando: movimento na tela → ease-in-out
      const anim = leaf.animate(
        [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${dir > 0 ? -180 : 180}deg)` }],
        { duration: 800, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        idx = target;
        render();
        // a página revelada aparece suavemente depois que a folha pousa
        const fresh = dir > 0 ? rightEl : leftEl;
        fresh.classList.remove('is-fresh');
        void fresh.offsetWidth;
        fresh.classList.add('is-fresh');
        leaf.remove();
        busy = false;
      };
    };

    prevBtn.addEventListener('click', () => go(-1));
    nextBtn.addEventListener('click', () => go(1));
    rightEl.addEventListener('click', (e) => { if (!e.target.closest('a')) go(1); });
    leftEl.addEventListener('click', (e) => { if (!e.target.closest('a') && idx >= 0) go(-1); });
    // teclado: troca imediata, sem animação
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1, false); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1, false); }
    });
    // arrastar para virar (mouse ou caneta)
    let startX = null;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
    });
    render();

    // Versão celular: capa + capítulos + final, deslizando lado a lado
    const mobile = $('[data-book-mobile]', root);
    if (mobile) {
      mobile.innerHTML =
        `<li>${cover().replace('Abrir o livro', 'Deslize para folhear')}</li>` +
        chapters.map((c) => `<li><div class="bp-m-photo"><img src="${esc(c.image)}" alt="${esc(c.alt)}" loading="lazy" decoding="async"></div>${text(c)}</li>`).join('') +
        `<li>${endRight()}</li>`;
    }
  }

  /* Faixa superior: cada frase é "costurada" por uma agulha (CSS); depois a próxima entra */
  function initAnnounce() {
    const line = $('.announce__line');
    const text = $('[data-announce-text]');
    if (!line || !text) return;
    const PHRASES = [
      { long: 'Vestidos costurados à mão no ateliê ACSA', short: 'Vestidos costurados à mão' },
      { long: 'Pedidos e dúvidas direto com o ateliê pelo WhatsApp', short: 'Pedidos direto pelo WhatsApp' },
      { long: 'Bijuterias e acessórios para completar o seu vestido', short: 'Bijuterias e acessórios' },
    ];
    const narrow = window.matchMedia('(max-width: 600px)');
    const HOLD = 5200;
    const LEAVE = 280;
    let index = 0;
    let timer;
    let paused = false;

    const show = (i) => {
      const phrase = PHRASES[i];
      text.textContent = narrow.matches ? phrase.short : phrase.long;
      line.classList.remove('is-sewing', 'is-leaving');
      void line.offsetWidth; // reinicia a costura
      line.classList.add('is-sewing');
    };
    const schedule = () => {
      clearTimeout(timer);
      if (paused || document.hidden) return;
      timer = setTimeout(() => {
        line.classList.add('is-leaving');
        timer = setTimeout(() => {
          index = (index + 1) % PHRASES.length;
          show(index);
          schedule();
        }, LEAVE);
      }, HOLD);
    };

    show(0);
    schedule();
    const bar = $('[data-announce]');
    bar.addEventListener('pointerenter', () => {
      paused = true;
      clearTimeout(timer);
      line.classList.remove('is-leaving');
    });
    bar.addEventListener('pointerleave', () => {
      paused = false;
      schedule();
    });
    document.addEventListener('visibilitychange', schedule);
    narrow.addEventListener('change', () => show(index));
  }

  function initSearch() {
    const dlg = $('#search');
    const input = $('#search-input');
    const results = $('[data-search-results]');

    const render = () => {
      const q = normalize(input.value);
      if (!q) {
        results.innerHTML = '<p class="search-hint">Digite o nome de uma peça, como “vestido” ou “colar”.</p>';
        return;
      }
      const found = catalog.products.filter((p) =>
        normalize([p.name, catalog.typeName(p.category, p.type), catalog.getCategory(p.category).name].join(' ')).includes(q)
      );
      results.innerHTML = found.length
        ? `<div class="search-results">${found
            .slice(0, 8)
            .map(
              (p) => `<a class="search-result" href="#/produto/${p.slug}" data-close>
                <img src="${esc(p.images[0].src)}" alt="" width="64" height="80" loading="lazy">
                <span><strong>${esc(p.name)}</strong><span>${esc(categoryLabel(p))}</span></span></a>`
            )
            .join('')}</div>
            <a class="link-arrow search-all" href="#/colecao/todos?q=${encodeURIComponent(input.value.trim())}" data-close>Ver ${plural(found.length, 'resultado', 'resultados')} no catálogo ${icon('arrow')}</a>`
        : `<p class="search-hint">Nenhuma peça encontrada para “${esc(input.value.trim())}”.</p>`;
    };

    input.addEventListener('input', render);
    $('[data-search-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      layers.close(dlg);
      window.location.hash = `#/colecao/todos${q ? '?q=' + encodeURIComponent(q) : ''}`;
    });
    dlg.addEventListener('layer:open', () => {
      input.value = '';
      render();
      input.focus();
    });
  }

  function initNewsletter() {
    const form = $('[data-newsletter]');
    const input = $('input[type="email"]', form);
    const msg = $('.form-msg', form);
    const button = $('button[type="submit"]', form);
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const say = (text, type) => {
      msg.textContent = text;
      msg.className = `form-msg ${type ? 'is-' + type : ''}`;
    };

    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true' && EMAIL.test(input.value.trim())) {
        input.removeAttribute('aria-invalid');
        say('');
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!EMAIL.test(email)) {
        input.setAttribute('aria-invalid', 'true');
        say(email ? 'Confira o e-mail informado.' : 'Informe seu e-mail.', 'error');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');

      const endpoint = config.newsletter.endpoint;
      if (!endpoint) {
        say('O cadastro de novidades ainda não está ativo. Em breve você poderá se inscrever por aqui.', '');
        return;
      }

      button.disabled = true;
      say('Enviando…');
      try {
        const body = new FormData();
        body.append('email', email);
        const res = await fetch(endpoint, { method: 'POST', body, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        say('Inscrição confirmada. Obrigada por acompanhar a ACSA!', 'success');
      } catch (err) {
        say('Não foi possível concluir a inscrição agora. Tente novamente em instantes.', 'error');
      } finally {
        button.disabled = false;
      }
    });
  }

  /* Títulos: divide em linhas para a revelação por máscara; depois devolve o HTML original */
  const SPLIT_SELECTOR = '#view-home .section-title, #view-home .intro__quote';

  function splitTitle(el) {
    if (el.dataset.original === undefined) el.dataset.original = el.innerHTML;
    el.innerHTML = el.dataset.original;
    const tokens = [];
    el.childNodes.forEach((node) => {
      const isEm = node.nodeType === 1 && node.tagName === 'EM';
      const text = node.textContent;
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) tokens.push({ space: true });
        else tokens.push({ text: part, em: isEm });
      });
    });
    el.innerHTML = tokens
      .map((t) => (t.space ? ' ' : `<${t.em ? 'em' : 'span'} class="t-word">${esc(t.text)}</${t.em ? 'em' : 'span'}>`))
      .join('');
    const lines = [];
    let lastTop = null;
    $$('.t-word', el).forEach((w) => {
      const top = Math.round(w.offsetTop);
      if (lastTop === null || Math.abs(top - lastTop) > 4) {
        lines.push([]);
        lastTop = top;
      }
      lines[lines.length - 1].push(w.outerHTML);
    });
    el.innerHTML = lines
      .map((words, i) => `<span class="t-line" style="--li:${i}"><span class="t-line__inner">${words.join(' ')}</span></span>`)
      .join('');
    el.classList.add('is-split');
  }

  function splitTitles() {
    if (reducedMotion.matches) return;
    $$(SPLIT_SELECTOR).forEach((el) => {
      const revealed = el.closest('.is-visible');
      if (!revealed) splitTitle(el);
    });
  }

  function settleTitles(container) {
    const titles = container.matches && container.matches(SPLIT_SELECTOR) ? [container] : $$(SPLIT_SELECTOR, container);
    titles.forEach((el) => {
      if (!el.classList.contains('is-split')) return;
      const lines = $$('.t-line', el).length;
      setTimeout(() => {
        el.innerHTML = el.dataset.original;
        el.classList.remove('is-split');
      }, 650 + lines * 80 + 400);
    });
  }

  function initTitles() {
    const run = () => splitTitles();
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run);
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(run, 200);
    });
  }

  /* Lupa na foto da peça (somente mouse) */
  function initZoom(root) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.gallery__slide', root).forEach((slide) => {
      const img = $('img', slide);
      slide.addEventListener('pointerenter', () => slide.classList.add('is-zoomed'));
      slide.addEventListener('pointerleave', () => slide.classList.remove('is-zoomed'));
      slide.addEventListener('pointermove', (e) => {
        const r = slide.getBoundingClientRect();
        img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      });
    });
  }

  /* Entrada suave das seções */
  let revealObserver = null;
  function observeReveals(root) {
    const items = $$('[data-reveal]:not(.is-visible), [data-reveal-img]:not(.is-visible), [data-reveal-seq]:not(.is-visible), [data-seam]:not(.is-visible)', root);
    if (!('IntersectionObserver' in window) || reducedMotion.matches) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-visible');
              revealObserver.unobserve(en.target);
              settleTitles(en.target);
            }
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
      );
    }
    items.forEach((el) => revealObserver.observe(el));
  }

  /* =============================================================
     Inicialização
     ============================================================= */
  function init() {
    bindConfig();
    initLayers();
    initHeader();
    initCardActions();
    initPurchaseForms();
    initCart();
    initAnchors();
    initCatalogEvents();
    initSearch();
    initNewsletter();
    initAnnounce();
    renderHome();
    initCarousels();
    initLookbook();
    initTitles();
    requestAnimationFrame(() => requestAnimationFrame(() => $('.hero__signature')?.classList.add('is-visible')));
    window.addEventListener('hashchange', route);
    route();
  }

  init();
})(window.ACSA);
